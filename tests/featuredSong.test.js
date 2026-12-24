import { test } from 'node:test'
import assert from 'node:assert/strict'
import { selectFeaturedSong } from '../src/featuredSong.js'

test('featured song follows the latest submission in the ordered catalog', () => {
  const older = { id: 'older' }
  const latest = { id: 'latest' }
  const newSubmission = { id: 'new' }

  assert.equal(selectFeaturedSong([latest, older]), latest)
  assert.equal(selectFeaturedSong([newSubmission, latest, older]), newSubmission)
  assert.equal(selectFeaturedSong([latest, older]), latest)
})

test('an empty catalog has no featured song', () => {
  assert.equal(selectFeaturedSong([]), null)
})
