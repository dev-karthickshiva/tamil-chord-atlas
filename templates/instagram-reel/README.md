# Instagram reel template

Generate a **silent**, vertical Instagram reel with the full supplied excerpt on one page, chord symbols highlighted inline, the Tamil Chord Atlas branding, and a prominent `tamilchordatlas.in` address. The page gently zooms throughout the video. The default length is 63.2 seconds; the minimum is 60 seconds.

The included background matches the reels created in December 2026. This is a local asset generator; it does not publish, upload, or access the live catalog. The video contains no audio. Add a suitable track separately if needed.

## Requirements

- macOS, with Swift and AppKit available.
- FFmpeg with `h264_videotoolbox` encoding support (for example, Homebrew FFmpeg).
- Python 3. The generator uses only the Python standard library.

## Create a reel

1. Copy `example.json` to a new UTF-8 JSON file and replace its title, subtitle, and lyric lines with the content to display. Use up to 16 lines; keep each lyric line as one JSON string. Place each chord in square brackets immediately before the lyric syllable where it is played, e.g. `"[C] First phrase [G] next phrase"`. Tamil text is supported. If a source marks a repeated passage, include the repeat instruction or the repeated lines as needed.
2. Run, from the repository root:

   ```sh
   python3 templates/instagram-reel/generate.py path/to/song.json output/instagram-reels/song-name.mp4
   ```

3. Review the finished reel at phone size. Check the lyric spelling, every chord position, the artist or film credit, and that the website is visible. Dense or unusually long lines may need editing for legibility. The generator reports an error if a line cannot fit on the page.

Pass `--duration 75` to choose a different length between 60 and 600 seconds. The output is 1080 × 1920 H.264, 15 fps, with no audio. Existing outputs are protected; choose a new name or explicitly pass `--force` to replace one. The optional `website` JSON field defaults to `tamilchordatlas.in`.

For future sessions, supply the song title, artist or film, and the desired lyrics with inline chords; use this template to generate the reel. Only text supplied for the reel is included; no song recording is downloaded or added.
