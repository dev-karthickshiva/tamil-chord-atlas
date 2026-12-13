const KEY = 'atlas-public-songs-v1'
const LIMIT = 50
const FIELDS = ['id', 'version', 'title', 'film', 'composer', 'key', 'format', 'content', 'footnote']

function read(storage) {
  try {
    const data = JSON.parse(storage.getItem(KEY) || '[]')
    return Array.isArray(data) ? data.filter(item => item && typeof item.id === 'string') : []
  } catch { return [] }
}
export function getCachedSong(id, storage = localStorage) {
  return read(storage).find(song => song.id === id) || null
}
export function cacheSong(song, storage = localStorage) {
  try {
    const publicSong = Object.fromEntries(FIELDS.filter(field => song[field] !== undefined).map(field => [field, song[field]]))
    const songs = [publicSong, ...read(storage).filter(item => item.id !== song.id)].slice(0, LIMIT)
    storage.setItem(KEY, JSON.stringify(songs))
  } catch { /* Storage may be blocked or full; online reading still works. */ }
}
export function removeCachedSong(id, storage = localStorage) {
  try { storage.setItem(KEY, JSON.stringify(read(storage).filter(item => item.id !== id))) } catch { /* Storage is optional. */ }
}
