import schema from './song-sheet.schema.json' with { type: 'json' }

export const chordPattern = schema.properties.content.pattern
export function makeSheet(details, content) {
  const sheet = { version: 1, ...Object.fromEntries(
    ['title', 'film', 'composer', 'key', 'footnote'].map(name => [name, (details[name] || '').trim()]),
  ), format: 'inline-chords', content: content.replace(/\r\n?/g, '\n').trimEnd() }
  for (const [name, value] of Object.entries(sheet)) {
    const rule = schema.properties[name]
    if (typeof value === 'string' && [...value].length > rule.maxLength) {
      throw new Error(`${name} is too long (maximum ${rule.maxLength} characters).`)
    }
  }
  if (!sheet.title) throw new Error('Enter a song title.')
  if (!new RegExp(chordPattern, 'u').test(sheet.content) ||
      !sheet.content.replace(new RegExp(chordPattern, 'gu'), '').trim()) {
    throw new Error('Add lyrics and at least one inline chord, such as [Am].')
  }
  return sheet
}
export function parseSheet(content) {
  return content.split('\n').map(line => line.split(new RegExp('(' + chordPattern + ')', 'u'))
    .map((text, index) => ({ text: index % 2 ? text.slice(1, -1) : text, chord: index % 2 === 1 })))
}

const sharpNotes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const flatNotes = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const pitchClasses = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

export function transposeChord(chord, semitones) {
  if (!semitones) return chord
  const transposeNote = (_, note, accidental = '') => {
    const adjustment = accidental === '#' || accidental === '♯' ? 1 : accidental ? -1 : 0
    const pitch = ((pitchClasses[note] + adjustment + semitones) % 12 + 12) % 12
    const notes = /[b♭]/.test(chord) ? flatNotes : sharpNotes
    const result = notes[pitch]
    return accidental === '♯' || accidental === '♭' ? result.replace('#', '♯').replace('b', '♭') : result
  }
  return chord.replace(/^([A-G])([#b♯♭]?)/, transposeNote)
    .replace(/\/([A-G])([#b♯♭]?)(?=$|[^a-zA-Z#b♯♭])/, (match, note, accidental) => '/' + transposeNote(match, note, accidental))
}
