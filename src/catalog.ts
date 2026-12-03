import { initializeApp, getApps } from 'firebase/app'
import { collection, documentId, getDocs, getFirestore, limit, orderBy, query, startAfter, where, type QueryDocumentSnapshot, type DocumentData } from 'firebase/firestore'

export type Song = { id: string; title: string; aliases: string[]; film: string; composer: string; singers: string[]; vocalCategory: string }
export type Filters = { composer: string; singer: string; film: string; vocalCategory: string }
export const emptyFilters: Filters = { composer: '', singer: '', film: '', vocalCategory: '' }
export const normalize = (value: string) => value.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('en')
export function filterSongs(songs: Song[], term: string, filters: Filters): Song[] {
  const needle = normalize(term)
  return songs.filter(song => {
    const fields = [song.title, ...song.aliases, song.film, song.composer, ...song.singers]
    return (!needle || fields.some(value => normalize(value).startsWith(needle))) &&
      (!filters.composer || song.composer === filters.composer) && (!filters.film || song.film === filters.film) &&
      (!filters.singer || song.singers.includes(filters.singer)) && (!filters.vocalCategory || song.vocalCategory === filters.vocalCategory)
  }).sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id))
}
const string = (v: unknown) => typeof v === 'string' ? v : ''
const strings = (v: unknown) => Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : []
export async function loadCatalog(): Promise<Song[]> {
  const config = { apiKey: import.meta.env.VITE_FIREBASE_API_KEY, authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID, appId: import.meta.env.VITE_FIREBASE_APP_ID }
  if (!config.apiKey || !config.projectId || !config.appId) throw new Error('Firebase is not configured')
  const db = getFirestore(getApps()[0] ?? initializeApp(config))
  const songs: Song[] = []
  let cursor: QueryDocumentSnapshot<DocumentData> | undefined
  do {
    const constraints = [where('status', '==', 'published'), orderBy(documentId()), ...(cursor ? [startAfter(cursor)] : []), limit(100)]
    const snapshot = await getDocs(query(collection(db, 'publishedSongs'), ...constraints))
    for (const item of snapshot.docs) {
      const d = item.data()
      if (typeof d.title === 'string' && d.title.trim()) songs.push({ id: item.id, title: d.title, aliases: strings(d.aliases), film: string(d.film), composer: string(d.composer), singers: strings(d.singers), vocalCategory: string(d.vocalCategory) || 'unknown' })
    }
    cursor = snapshot.size === 100 ? snapshot.docs[snapshot.docs.length - 1] : undefined
  } while (cursor)
  return songs
}
