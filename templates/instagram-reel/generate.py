#!/usr/bin/env python3
"""Generate a silent single-page Tamil Chord Atlas Instagram reel on macOS."""
import argparse
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=pathlib.Path, help='UTF-8 JSON song data')
    parser.add_argument('output', type=pathlib.Path, help='output MP4 path')
    parser.add_argument('--duration', type=float, default=63.2, help='duration in seconds (minimum 60)')
    parser.add_argument('--force', action='store_true', help='replace an existing output file')
    args = parser.parse_args()
    if args.duration < 60 or args.duration > 600:
        parser.error('duration must be between 60 and 600 seconds')
    if args.output.suffix.lower() != '.mp4':
        parser.error('output must have an .mp4 extension')
    if args.output.exists() and not args.force:
        parser.error('output already exists; choose another filename or pass --force')
    for program in ('swift', 'ffmpeg'):
        if not shutil.which(program):
            parser.error(f'{program} is required')
    try:
        data = json.loads(args.input.read_text(encoding='utf-8'))
        if not isinstance(data.get('title'), str) or not data['title'].strip():
            raise ValueError('title must be a nonempty string')
        if not isinstance(data.get('subtitle'), str):
            raise ValueError('subtitle must be a string')
        if not isinstance(data.get('lines'), list) or not 1 <= len(data['lines']) <= 16:
            raise ValueError('lines must be a list containing 1–16 lines')
        if not all(isinstance(x, str) and x.strip() and '\n' not in x for x in data['lines']):
            raise ValueError('each lyric line must be a nonempty single-line string')
        if 'website' in data and (not isinstance(data['website'], str) or not data['website'].strip()):
            raise ValueError('website must be a nonempty string')
    except (OSError, ValueError, TypeError, AttributeError) as exc:
        parser.error(str(exc))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    # Keep intermediates out of the repository and never delete existing user files.
    with tempfile.TemporaryDirectory(prefix='tca-reel-') as tmp:
        still = pathlib.Path(tmp) / 'page.png'
        movie = pathlib.Path(tmp) / 'reel.mp4'
        subprocess.run(['swift', str(HERE / 'render.swift'), str(args.input.resolve()),
                        str(HERE / 'assets/background.png'), str(still)], check=True)
        # The original reel uses a slow 2.5% centered zoom, with all text visible.
        fps = 15
        frames = round(args.duration * fps)
        zoom = ("zoompan=z='min(zoom+0.00013,1.025)':"
                "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
                f'd={frames}:s=1080x1920:fps={fps},format=yuv420p')
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(still),
                        '-vf', zoom, '-an', '-c:v', 'h264_videotoolbox', '-b:v', '4500k',
                        '-movflags', '+faststart', str(movie)], check=True)
        shutil.move(str(movie), str(args.output))
    print(f'Created {args.output} ({frames / fps:.2f}s, 1080x1920, silent)')


if __name__ == '__main__':
    try:
        main()
    except subprocess.CalledProcessError as exc:
        print(f'Generation failed: {exc}', file=sys.stderr)
        sys.exit(exc.returncode or 1)
