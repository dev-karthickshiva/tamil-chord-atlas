export function selectFeaturedSong(songs) {
  // Both the catalog snapshot and live catalog are ordered by submission time, newest first.
  return songs[0] ?? null
}
