export const FEATURED_SONG_KEY = 'featuredSong'
export const FEATURED_SONG_TTL = 3 * 60 * 60 * 1000

export function selectFeaturedSong(songs, storage, now = Date.now(), random = Math.random) {
  if (!songs.length) return null
  let saved
  try { saved = JSON.parse(storage?.getItem(FEATURED_SONG_KEY)) } catch { /* Storage may be unavailable or invalid. */ }
  const existing = songs.find(song => song.id === saved?.id)
  if (existing && Number.isFinite(saved.expiresAt) && saved.expiresAt > now && saved.expiresAt <= now + FEATURED_SONG_TTL) {
    return { song: existing, expiresAt: saved.expiresAt }
  }
  const song = songs[Math.floor(random() * songs.length)]
  const expiresAt = now + FEATURED_SONG_TTL
  try { storage?.setItem(FEATURED_SONG_KEY, JSON.stringify({ id: song.id, expiresAt })) } catch { /* Continue without persistence. */ }
  return { song, expiresAt }
}
