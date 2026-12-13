import { initializeApp, deleteApp } from 'firebase/app'
import { getFirestore, getDocsFromServer } from 'firebase/firestore'
import { catalogQuery } from '../src/services/catalogQuery.js'

export async function fetchCatalog() {
  const app = initializeApp({ projectId: 'tamil-chord-atlas' }, `catalog-${crypto.randomUUID()}`)
  try {
    const result = await getDocsFromServer(catalogQuery(getFirestore(app, 'catalog')))
    return result.docs.map(doc => ({ ...doc.data(), id: doc.id }))
  } finally {
    await deleteApp(app)
  }
}

export function catalogIndex(songs) {
  return songs.map(({ id, title, film, composer, key }) => ({ id, title, film, composer, key }))
}
