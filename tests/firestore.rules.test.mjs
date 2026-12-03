import { readFileSync } from 'node:fs'
import { after, before, test } from 'node:test'
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore'
let env
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-tamil-chord-atlas', firestore: { rules: readFileSync('firestore.rules', 'utf8') } }) })
after(async () => { await env.cleanup() })
for (const [name, context] of [['public', () => env.unauthenticatedContext()], ['non-admin', () => env.authenticatedContext('visitor')], ['admin-claim', () => env.authenticatedContext('admin', { admin: true })]]) {
  test(`${name} cannot read or modify bootstrap data`, async () => {
    const db = context().firestore()
    await assertFails(getDoc(doc(db, 'songDrafts', 'sample')))
    await assertFails(getDocs(collection(db, 'publishedSongs')))
    await assertFails(setDoc(doc(db, 'publishedSongs', 'sample'), { title: 'test' }))
  })
}
