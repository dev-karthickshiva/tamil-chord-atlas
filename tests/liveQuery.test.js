// Explicitly opt-in: reads the live catalog; never creates or edits documents.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initializeApp, deleteApp } from 'firebase/app'
import { getFirestore, collection, query, where, orderBy, limit, getDocsFromServer } from 'firebase/firestore'

test('live My songs query has a serving index and returns only its owner, newest first', { timeout: 30000 }, async () => {
  const app = initializeApp({ projectId: 'tamil-chord-atlas' }, 'live-query-check')
  try {
    const db = getFirestore(app, 'catalog')
    const songs = collection(db, 'songs')
    const sample = await getDocsFromServer(query(songs, limit(1)))
    const uid = sample.docs[0]?.data().submittedBy || 'deployment-check-no-user'
    const result = await getDocsFromServer(query(songs, where('submittedBy', '==', uid), orderBy('submittedAt', 'desc')))
    assert.equal(result.metadata.fromCache, false)
    const records = result.docs.map(document => document.data())
    assert.ok(records.every(song => song.submittedBy === uid))
    assert.ok(records.every((song, index) => !index || records[index - 1].submittedAt.toMillis() >= song.submittedAt.toMillis()))
  } finally { await deleteApp(app) }
})
