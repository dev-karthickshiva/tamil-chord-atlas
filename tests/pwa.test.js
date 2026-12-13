import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { cacheSong, getCachedSong, removeCachedSong } from '../src/services/publicSongCache.js'

function storage() {
  const values = new Map()
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}
test('saved songs contain only public sheet fields and are bounded', () => {
  const store = storage()
  for (let i = 0; i < 51; i++) cacheSong({ id: String(i), title: `Song ${i}`, content: 'C', submittedBy: 'private' }, store)
  assert.equal(getCachedSong('0', store), null)
  assert.deepEqual(getCachedSong('50', store), { id: '50', title: 'Song 50', content: 'C' })
  cacheSong({ id: '50', title: 'Updated' }, store)
  assert.equal(getCachedSong('50', store).title, 'Updated')
  removeCachedSong('50', store)
  assert.equal(getCachedSong('50', store), null)
})
test('unavailable or corrupt storage does not break reading', () => {
  const store = { getItem() { throw Error('blocked') }, setItem() { throw Error('blocked') } }
  assert.equal(getCachedSong('x', store), null)
  assert.doesNotThrow(() => cacheSong({ id: 'x' }, store))
  assert.doesNotThrow(() => removeCachedSong('x', store))
})
test('manifest exposes installable icons and does not add public routes', () => {
  const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url)))
  assert.equal(manifest.start_url, '/')
  assert.equal(manifest.display, 'standalone')
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'))
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose.includes('maskable')))
})
