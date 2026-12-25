import { catalogQuery } from './catalogQuery.js'
import { collection, doc, getDoc, getDocFromServer, updateDoc, deleteDoc, deleteField, where, onSnapshot, orderBy, query, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore'
import { db, auth } from './firebase'
import { cacheSong, getCachedSong, removeCachedSong } from './publicSongCache'

function requireOnline() {
  if (!navigator.onLine) throw new Error('An internet connection is required.')
}

export function newSongReference() { return doc(collection(db, 'songs')) }
export async function saveSong(reference, sheet, draftRevision) {
  requireOnline()
  const user = auth.currentUser
  if (!user) throw new Error('Sign in to submit a song.')
  const song = { ...sheet, submittedBy: user.uid, submittedAt: serverTimestamp() }
  if (!draftRevision) {
    await setDoc(reference, song)
    return
  }
  const draftRef = doc(db, 'songDrafts', user.uid)
  await runTransaction(db, async transaction => {
    const draft = await transaction.get(draftRef)
    transaction.set(reference, song)
    // A newer save from another device belongs to the other editing session.
    if (draft.data()?.revision === draftRevision) transaction.delete(draftRef)
  })
}

export async function loadSongDraft(uid) {
  requireOnline()
  const snapshot = await getDocFromServer(doc(db, 'songDrafts', uid))
  return snapshot.data() ?? null
}

export async function saveSongDraft(uid, draft) {
  requireOnline()
  const revision = crypto.randomUUID()
  await setDoc(doc(db, 'songDrafts', uid), { ...draft, revision })
  return revision
}
export function subscribeSongs(onSongs, onError) {
  return onSnapshot(catalogQuery(db), { includeMetadataChanges: true }, snapshot => {
    // Pending writes are not published until acknowledged by the backend.
    if (snapshot.metadata.hasPendingWrites) return
    onSongs(snapshot.docs.map(document => ({ ...document.data(), id: document.id })), snapshot.metadata.fromCache)
  }, onError)
}

export function subscribeMySongs(uid, onSongs, onError) {
  return onSnapshot(query(collection(db, 'songs'), where('submittedBy', '==', uid), orderBy('submittedAt', 'desc')),
    { includeMetadataChanges: true }, snapshot => {
      if (snapshot.metadata.hasPendingWrites) return
      onSongs(snapshot.docs.map(document => ({ ...document.data(), id: document.id })))
    }, onError)
}
export async function loadSong(id) {
  const snapshot = await getDoc(doc(db, 'songs', id))
  return snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } : null
}
export async function loadPublicSong(id) {
  try {
    requireOnline()
    const snapshot = await getDocFromServer(doc(db, 'songs', id))
    if (!snapshot.exists()) { removeCachedSong(id); return { song: null, cached: false } }
    const song = { ...snapshot.data(), id: snapshot.id }
    cacheSong(song)
    return { song, cached: false }
  } catch (error) {
    if (error.code && !['unavailable', 'deadline-exceeded'].includes(error.code)) throw error
    const song = getCachedSong(id)
    if (!song) throw error
    return { song, cached: true }
  }
}
export async function updateSong(id, sheet) {
  requireOnline()
  if (!auth.currentUser) throw new Error('Sign in to edit a song.')
  // Only sheet fields are writable; submission identity and date stay intact.
  const fields = ['version', 'title', 'film', 'composer', 'key', 'format', 'content', 'footnote']
  await updateDoc(doc(db, 'songs', id), { ...Object.fromEntries(fields.map(name => [name, sheet[name]])), tamilTitle: deleteField() })
}

export async function deleteSong(id) {
  requireOnline()
  if (!auth.currentUser) throw new Error('Sign in to delete a song.')
  await deleteDoc(doc(db, 'songs', id))
}
