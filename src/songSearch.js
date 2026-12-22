export function rankSongMatches(songs, query) {
  const term = query.trim().toLocaleLowerCase()
  if (!term) return songs
  return songs.map((song, index) => {
    let best = Infinity
    ;[song.title, song.film, song.composer, song.key].forEach((value, field) => {
      const text = (value || '').toLocaleLowerCase()
      const position = text.indexOf(term)
      if (position < 0) return
      const category = position === 0 ? 0 : 1
      best = Math.min(best, category * 4 + field)
    })
    return { song, index, best }
  }).filter(result => Number.isFinite(result.best))
    .sort((a, b) => a.best - b.best || a.index - b.index)
    .map(result => result.song)
}

// Preserve punctuation and script: titles that merely resemble one another
// should be presented as suggestions, not treated as the same song.
export function exactTitleMatches(songs, title) {
  const normalize = value => (value || '').normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase()
  const term = normalize(title)
  return term ? songs.filter(song => normalize(song.title) === term) : []
}
