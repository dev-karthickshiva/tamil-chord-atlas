import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FEATURED_SONG_KEY, FEATURED_SONG_TTL, selectFeaturedSong } from '../src/featuredSong.js'

const songs = [{ id: 'a' }, { id: 'b' }]
const memory = () => {
  const values = new Map()
  return { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) }
}

test('random selection persists until its three-hour expiry', () => {
  const storage = memory()
  assert.equal(selectFeaturedSong(songs, storage, 100, () => 0.9).song.id, 'b')
  assert.equal(selectFeaturedSong(songs, storage, 100 + FEATURED_SONG_TTL - 1, () => 0).song.id, 'b')
  assert.equal(selectFeaturedSong(songs, storage, 100 + FEATURED_SONG_TTL, () => 0).song.id, 'a')
})

test('invalid, missing or inaccessible storage and removed songs are handled', () => {
  const storage = memory()
  storage.setItem(FEATURED_SONG_KEY, '{')
  assert.equal(selectFeaturedSong(songs, storage, 100, () => 0).song.id, 'a')
  assert.equal(selectFeaturedSong([songs[1]], storage, 101, () => 0).song.id, 'b')
  assert.equal(selectFeaturedSong([], storage), null)
  assert.equal(selectFeaturedSong(songs, { getItem() { throw Error() }, setItem() { throw Error() } }, 100, () => 0).song.id, 'a')
})
