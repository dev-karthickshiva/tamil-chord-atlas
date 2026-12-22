import { test } from 'node:test'
import assert from 'node:assert/strict'
import { exactTitleMatches, rankSongMatches } from '../src/songSearch.js'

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

test('exact title matches ignore case, spacing and Unicode composition without conflating different titles', () => {
  const songs = [{ title: 'Café Song' }, { title: 'Cafe Song' }, { title: 'Café Song (Reprise)' }, { title: 'தமிழ்' }]
  assert.deepEqual(exactTitleMatches(songs, '  CAFE\u0301   SONG '), [songs[0]])
  assert.deepEqual(exactTitleMatches(songs, 'தமிழ்'), [songs[3]])
  assert.deepEqual(exactTitleMatches(songs, '  '), [])
})
