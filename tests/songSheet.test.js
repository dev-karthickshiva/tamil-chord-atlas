import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeSheet, parseSheet } from '../src/songSheet.js'
const details = { title: ' Song ', tamilTitle: 'தமிழ்', film: '', composer: '', key: '' }
test('normalizes sheets while preserving Tamil, spacing and verses', () => {
  const sheet = makeSheet(details, '[Am]தமிழ்\r\n\r\n[C]Music  ')
  assert.equal(sheet.title, 'Song')
  assert.equal(sheet.content, '[Am]தமிழ்\n\n[C]Music')
  const lines = parseSheet(sheet.content)
  assert.deepEqual(lines[0][1], { text: 'Am', chord: true })
  assert.equal(lines[0][2].text, 'தமிழ்')
  assert.equal(lines[1][0].text, '')
})
test('requires title, chords and lyrics and enforces bounds', () => {
  for (const content of ['', 'lyrics', '[Am]', '[Am]\n[C]']) {
    assert.throws(() => makeSheet(details, content))
  }
  assert.throws(() => makeSheet({ ...details, title: ' ' }, '[C]lyrics'))
  assert.throws(() => makeSheet({ ...details, key: 'x'.repeat(21) }, '[C]lyrics'))
  assert.throws(() => makeSheet(details, '[C]' + 'x'.repeat(40000)))
})

test('transposes roots and slash bass notes while preserving chord qualities', async () => {
  const { transposeChord } = await import('../src/songSheet.js')
  assert.equal(transposeChord('Cmaj7/G', 2), 'Dmaj7/A')
  assert.equal(transposeChord('Bbmin7/F', -2), 'Abmin7/Eb')
  assert.equal(transposeChord('F♯m/C♯', 1), 'Gm/D')
  assert.equal(transposeChord('B7', 1), 'C7')
  assert.equal(transposeChord('C', -1), 'B')
  assert.equal(transposeChord('D♭sus4/A♭', 0), 'D♭sus4/A♭')
})
