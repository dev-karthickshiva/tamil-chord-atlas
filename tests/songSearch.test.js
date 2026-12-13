import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rankSongMatches } from '../src/songSearch.js'

test('ranks matches by category, field and original order before pagination', () => {
  const songs = [
    { title: 'A song', film: 'Tune' }, { title: 'Tune extra' },
    { title: 'The tune' }, { title: 'Tune' }, { title: 'TUNE' },
    ...Array.from({ length: 11 }, (_, i) => ({ title: `Other ${i}`, composer: 'Tune' }))
  ]
  const result = rankSongMatches(songs, ' tune ')
  assert.deepEqual(result.slice(0, 4), [songs[1], songs[3], songs[4], songs[0]])
  assert.ok(result.indexOf(songs[1]) < result.indexOf(songs[2]))
  assert.equal(result.length, 16)
  assert.equal(rankSongMatches(songs, '  '), songs)
  assert.deepEqual(rankSongMatches(songs, 'missing'), [])
})
