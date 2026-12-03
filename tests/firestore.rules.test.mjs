import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, collection, getDocs, query, where, deleteDoc } from 'firebase/firestore'
let env
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-tamil-chord-atlas', firestore: { rules: readFileSync('firestore.rules', 'utf8') } })
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore()
    await setDoc(doc(db, 'publishedSongs', 'public'), { title: 'Original song', status: 'published' })
    await setDoc(doc(db, 'publishedSongs', 'restricted'), { title: 'Restricted', status: 'restricted' })
    await setDoc(doc(db, 'songDrafts', 'draft'), { title: 'Draft' })
    await setDoc(doc(db, 'publishedSongs', 'public', 'private', 'notes'), { text: 'Private' })
  })
})
after(async () => { await env.cleanup() })
for (const [name, context] of [['public', () => env.unauthenticatedContext()], ['non-admin', () => env.authenticatedContext('visitor')], ['admin-claim', () => env.authenticatedContext('admin', { admin: true })]]) {
  test(`${name} reads only published records and cannot write`, async () => {
    const db = context().firestore()
    await assertSucceeds(getDoc(doc(db, 'publishedSongs', 'public')))
    await assertFails(getDoc(doc(db, 'publishedSongs', 'restricted')))
    await assertFails(getDoc(doc(db, 'songDrafts', 'draft')))
    await assertFails(getDoc(doc(db, 'publishedSongs', 'public', 'private', 'notes')))
    await assertFails(getDocs(collection(db, 'publishedSongs')))
    const result = await assertSucceeds(getDocs(query(collection(db, 'publishedSongs'), where('status', '==', 'published'))))
    if (result.docs.length !== 1 || result.docs[0].id !== 'public') throw new Error('unexpected public query results')
    await assertFails(setDoc(doc(db, 'publishedSongs', 'new'), { title: 'test', status: 'published' }))
    await assertFails(deleteDoc(doc(db, 'publishedSongs', 'public')))
  })
}
