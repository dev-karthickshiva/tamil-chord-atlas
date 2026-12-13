import { chordPattern } from './songSheet.js'

const pitches = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const majorNames = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
const minorNames = ['Cm', 'C#m', 'Dm', 'Ebm', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Am', 'Bbm', 'Bm']
const majorScale = [0, 2, 4, 5, 7, 9, 11]
const minorScale = [0, 2, 3, 5, 7, 8, 10]

function parseChord(symbol) {
  const match = /^([A-G])([#b♯♭]?)([^/]*)(?:\/[A-G][#b♯♭]?)?$/.exec(symbol)
  if (!match) return null
  const [, note, accidental, suffix] = match
  // Accept common chord qualities and extensions, but ignore unrecognised labels.
  if (!/^(?:(?:maj|min|m|dim|aug|sus|add|M|°|ø|\+|-)?[0-9]*(?:sus[24]|add[0-9]+)?(?:\([#b♯♭+−\-0-9]+\))?)$/.test(suffix)) return null
  const pitch = (pitches[note] + (/[#♯]/.test(accidental) ? 1 : /[b♭]/.test(accidental) ? -1 : 0) + 12) % 12
  const quality = /^(?:dim|°|ø)/.test(suffix) ? 'dim' : /^(?:min|m(?!aj)|-)/.test(suffix) ? 'minor' : /^(?:sus|aug|\+)/.test(suffix) ? 'other' : 'major'
  return { pitch, quality }
}

// Chord compatibility, tonic emphasis and cadences are clues, not proof of a key.
export function detectKey(content) {
  const chords = [...content.matchAll(new RegExp(chordPattern, 'gu'))]
    .map(match => parseChord(match[0].slice(1, -1))).filter(Boolean)
  if (!chords.length) return ''
  let best = { score: -Infinity, name: '' }
  for (let tonic = 0; tonic < 12; tonic++) {
    for (const minor of [false, true]) {
      const scale = minor ? minorScale : majorScale
      const qualities = minor
        ? ['minor', 'dim', 'major', 'minor', 'minor', 'major', 'major']
        : ['major', 'minor', 'minor', 'major', 'major', 'minor', 'dim']
      let score = 0
      for (let index = 0; index < chords.length; index++) {
        const chord = chords[index]
        const interval = (chord.pitch - tonic + 12) % 12
        const degree = scale.indexOf(interval)
        const harmonicDominant = minor && interval === 7 && chord.quality === 'major'
        score += degree < 0 ? -2 : chord.quality === qualities[degree] ? 2 : chord.quality === 'other' ? 0.5 : -0.5
        if (harmonicDominant) score += 2.5
        if (interval === 0 && chord.quality === (minor ? 'minor' : 'major')) {
          score += 2
          if (index === 0) score += 1
          if (index === chords.length - 1) score += 2
          if (index > 0 && (chords[index - 1].pitch - tonic + 12) % 12 === 7 && chords[index - 1].quality === 'major') score += 2
        }
      }
      if (score > best.score) best = { score, name: (minor ? minorNames : majorNames)[tonic] }
    }
  }
  return best.name
}
