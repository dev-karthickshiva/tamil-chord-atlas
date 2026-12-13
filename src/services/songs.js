import { catalogQuery } from './catalogQuery.js'
import { collection, doc, getDoc, updateDoc, deleteDoc, deleteField, where, onSnapshot, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore'
import { db, auth } from './firebase'

export function newSongReference() { return doc(collection(db, 'songs')) }
export async function saveSong(reference, sheet) {
  const user = auth.currentUser
  if (!user) throw new Error('Sign in to submit a song.')
  await setDoc(reference, { ...sheet, submittedBy: user.uid, submittedAt: serverTimestamp() })
}
export function subscribeSongs(onSongs, onError) {
  return onSnapshot(catalogQuery(db), { includeMetadataChanges: true }, snapshot => {
    // Pending writes are not published until acknowledged by the backend.
    if (snapshot.metadata.hasPendingWrites) return
    onSongs(snapshot.docs.map(document => ({ ...document.data(), id: document.id })))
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
export async function updateSong(id, sheet) {
  if (!auth.currentUser) throw new Error('Sign in to edit a song.')
  // Only sheet fields are writable; submission identity and date stay intact.
  const fields = ['version', 'title', 'film', 'composer', 'key', 'format', 'content', 'footnote']
  await updateDoc(doc(db, 'songs', id), { ...Object.fromEntries(fields.map(name => [name, sheet[name]])), tamilTitle: deleteField() })
}

export async function deleteSong(id) {
  if (!auth.currentUser) throw new Error('Sign in to delete a song.')
  await deleteDoc(doc(db, 'songs', id))
}
