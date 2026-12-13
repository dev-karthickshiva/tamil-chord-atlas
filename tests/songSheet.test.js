import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeSheet, parseSheet } from '../src/utils/songSheet.js'
const details = { title: ' Song ', film: '', composer: '', key: '' }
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
  const { transposeChord } = await import('../src/utils/songSheet.js')
  assert.equal(transposeChord('Cmaj7/G', 2), 'Dmaj7/A')
  assert.equal(transposeChord('Bbmin7/F', -2), 'Abmin7/Eb')
  assert.equal(transposeChord('F♯m/C♯', 1), 'Gm/D')
  assert.equal(transposeChord('B7', 1), 'C7')
  assert.equal(transposeChord('C', -1), 'B')
  assert.equal(transposeChord('D♭sus4/A♭', 0), 'D♭sus4/A♭')
})

test('bulk sheets validate JSON and require lyrics with chords', async () => {
  const { parseBulkSheet } = await import('../src/utils/bulkSheets.js')
  const sheet = { version: 1, title: 'Song', film: '', composer: '', key: '', format: 'inline-chords', content: '[Am]Lyrics' }
  assert.equal(parseBulkSheet(JSON.stringify(sheet)).title, 'Song')
  assert.throws(() => parseBulkSheet('{'))
  assert.throws(() => parseBulkSheet(JSON.stringify({ ...sheet, content: '[Am]' })))
  assert.throws(() => parseBulkSheet(JSON.stringify({ ...sheet, extra: true })))
})

test('estimates major and minor keys from chord progressions', async () => {
  const { detectKey } = await import('../src/utils/detectKey.js')
  assert.equal(detectKey('[C]one [F]two [G7]three [C]four'), 'C')
  assert.equal(detectKey('[Am]one [Dm]two [E7]three [Am]four'), 'Am')
  assert.equal(detectKey('[F♯m]one [C♯7]two [F♯m]three'), 'F#m')
  assert.equal(detectKey('[Bbmaj7/D]one [Eb]two [F7]three [Bb]four'), 'Bb')
  assert.equal(detectKey('[C]one [G]two [Am]three [F]four'), 'C')
  assert.equal(detectKey('[Am]one [F]two [C]three [G]four [Am]end'), 'Am')
  assert.equal(detectKey('[C]one [C]two [G]three [C]four'), 'C')
  assert.equal(detectKey('[Cunknown]words [H]words'), '')
  assert.equal(detectKey('[C]words'), detectKey('[C]words'))
})

test('bulk import detects missing keys and preserves supplied keys', async () => {
  const { parseBulkSheet, parseSongJson } = await import('../src/utils/bulkSheets.js')
  const sheet = { version: 1, title: 'Song', film: '', composer: '', format: 'inline-chords', content: '[Am]one [E7]two [Am]end' }
  assert.equal(parseSongJson(JSON.stringify(sheet)).key, '')
  assert.equal(parseBulkSheet(JSON.stringify(sheet)).key, 'Am')
  assert.equal(parseBulkSheet(JSON.stringify({ ...sheet, key: '  ' })).key, 'Am')
  assert.equal(parseBulkSheet(JSON.stringify({ ...sheet, key: 'C' })).key, 'C')
  assert.throws(() => parseBulkSheet(JSON.stringify({ ...sheet, key: null })))
  assert.throws(() => parseBulkSheet(JSON.stringify({ ...sheet, extra: true })))
})
