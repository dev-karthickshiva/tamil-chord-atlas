import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { collection, deleteField, doc, getDocs, setDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp, query, where, getDoc, orderBy, onSnapshot } from 'firebase/firestore'
let environment
before(async () => {
  environment = await initializeTestEnvironment({ projectId: 'demo-tamil-chord-atlas', firestore: {
    rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080,
  } })
})
after(async () => environment?.cleanup())
const sheet = () => ({ version: 1, title: 'தமிழ்', film: '', composer: '', key: 'Am',
  format: 'inline-chords', content: '[Am]தமிழ்\n\n[C]Music', submittedBy: 'member', submittedAt: serverTimestamp() })
const draft = () => ({ title: '', film: '', composer: '', key: '', footnote: '',
  content: 'An unfinished line', keyOverridden: true, revision: randomUUID() })

test('drafts allow incomplete sheets, and only the account owner can get or change one', async () => {
  const owner = environment.authenticatedContext('draft-owner').firestore('catalog')
  const other = environment.authenticatedContext('draft-other').firestore('catalog')
  const anonymous = environment.unauthenticatedContext().firestore('catalog')
  const ref = doc(owner, 'songDrafts', 'draft-owner')
  const original = draft()
  await assertFails(setDoc(doc(other, ref.path), original))
  await assertSucceeds(setDoc(ref, original))
  assert.deepEqual((await assertSucceeds(getDoc(ref))).data(), original)
  for (const db of [other, anonymous]) {
    const privateRef = doc(db, ref.path)
    await assertFails(getDoc(privateRef))
    await assertFails(updateDoc(privateRef, { title: 'Changed', revision: randomUUID() }))
    await assertFails(deleteDoc(privateRef))
  }
  for (const db of [owner, other, anonymous]) await assertFails(getDocs(collection(db, 'songDrafts')))
  assert.equal((await assertSucceeds(getDoc(doc(anonymous, 'songs', ref.id)))).exists(), false)
  await assertSucceeds(updateDoc(ref, { title: 'My draft', revision: randomUUID() }))
  await assertSucceeds(deleteDoc(ref))
  assert.equal((await assertSucceeds(getDoc(ref))).exists(), false)
})

test('draft writes enforce field limits, types, and a new revision when content changes', async () => {
  const db = environment.authenticatedContext('draft-validation').firestore('catalog')
  const ref = doc(db, 'songDrafts', 'draft-validation')
  const original = draft()
  const invalid = [
    { title: 'x'.repeat(151) }, { content: 'x'.repeat(40001) }, { footnote: 'x'.repeat(2001) },
    { film: 12 }, { keyOverridden: '' }, { revision: 'invalid' }, { submittedBy: 'draft-other' },
  ]
  for (const change of invalid) await assertFails(setDoc(ref, { ...original, ...change }))
  const { title, ...missingTitle } = original
  await assertFails(setDoc(ref, missingTitle))
  await assertSucceeds(setDoc(ref, original))
  for (const change of invalid) await assertFails(setDoc(ref, { ...draft(), ...change }))
  await assertFails(updateDoc(ref, { title: deleteField(), revision: randomUUID() }))
  await assertFails(updateDoc(ref, { title: 'Changed with the same revision' }))
  await assertSucceeds(setDoc(ref, original))
})
test('public catalog reads and authenticated creates; owner can edit after save', async () => {
  const db = environment.authenticatedContext('member').firestore('catalog')
  const ref = doc(db, 'songs', 'valid')
  await assertSucceeds(setDoc(ref, sheet()))
  const publicDb = environment.unauthenticatedContext().firestore('catalog')
  await assertSucceeds(getDocs(query(collection(publicDb, 'songs'), orderBy('submittedAt', 'desc'))))
  await assertFails(setDoc(doc(publicDb, 'songs', 'anonymous'), sheet()))
  await assertSucceeds(updateDoc(ref, { title: 'Changed' }))
})
test('rejects identity spoofing, invalid fields and forged timestamps', async () => {
  const db = environment.authenticatedContext('member').firestore('catalog')
  const cases = [ { submittedBy: 'other' }, { submittedAt: Timestamp.fromMillis(0) }, { title: ' ' },
    { content: '[Am]\n[C]' }, { content: 'lyrics' }, { content: '[C]' + 'x'.repeat(40000) },
    { key: 'a'.repeat(21) }, { version: 2 }, { format: 'html' }, { tamilTitle: 'தமிழ்' }, { email: 'private@example.com' }, { film: 42 } ]
  for (const [index, change] of cases.entries()) {
    await assertFails(setDoc(doc(db, 'songs', 'invalid-' + index), { ...sheet(), ...change }))
  }
  const missing = sheet(); delete missing.composer
  await assertFails(setDoc(doc(db, 'songs', 'missing'), missing))
})

test('public realtime catalog receives a committed song and a fresh read retains it', async () => {
  const writer = environment.authenticatedContext('member').firestore('catalog')
  const reader = environment.unauthenticatedContext().firestore('catalog')
  let unsubscribe
  const received = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => { unsubscribe?.(); reject(new Error('Realtime song did not arrive')) }, 10000)
    unsubscribe = onSnapshot(query(collection(reader, 'songs'), orderBy('submittedAt', 'desc')), snapshot => {
      if (snapshot.docs.some(song => song.id === 'realtime')) {
        clearTimeout(timeout)
        resolve()
      }
    }, error => { clearTimeout(timeout); reject(error) })
  })
  try {
    await assertSucceeds(setDoc(doc(writer, 'songs', 'realtime'), sheet()))
    await received
    const persisted = await getDocs(collection(reader, 'songs'))
    if (!persisted.docs.some(song => song.id === 'realtime' && song.data().content === sheet().content)) {
      throw new Error('Committed sheet was not retained')
    }
  } finally { unsubscribe?.() }
})


test('only owners may update validated sheets, preserving identity and submission date', async () => {
  const owner = environment.authenticatedContext('editor').firestore('catalog')
  const other = environment.authenticatedContext('other-editor').firestore('catalog')
  const publicDb = environment.unauthenticatedContext().firestore('catalog')
  const ref = doc(owner, 'songs', 'editable')
  await assertSucceeds(setDoc(ref, { ...sheet(), submittedBy: 'editor' }))
  const original = (await getDoc(ref)).data()
  await assertSucceeds(updateDoc(ref, { title: 'Updated song', content: '[C]Updated lyrics', key: 'C' }))
  const saved = (await assertSucceeds(getDoc(doc(publicDb, 'songs', 'editable')))).data()
  assert.equal(saved.title, 'Updated song')
  assert.equal(saved.content, '[C]Updated lyrics')
  assert.ok(saved.submittedAt.isEqual(original.submittedAt))
  assert.equal(saved.submittedBy, 'editor')
  await assertFails(updateDoc(doc(other, 'songs', 'editable'), { title: 'Stolen edit' }))
  await assertFails(updateDoc(doc(publicDb, 'songs', 'editable'), { title: 'Anonymous edit' }))
  for (const change of [
    { submittedBy: 'other-editor' }, { submittedAt: Timestamp.fromMillis(0) },
    { submittedAt: serverTimestamp() }, { title: ' ' }, { content: 'No chords' },
    { title: 'x'.repeat(151) }, { composer: 42 }, { version: 2 }, { format: 'html' },
    { extra: true }, { content: '[C]' }, { key: 'x'.repeat(21) },
  ]) await assertFails(updateDoc(ref, change))
})

test('owner-filtered queries return only that users submissions in newest order', async () => {
  const owner = environment.authenticatedContext('list-owner').firestore('catalog')
  const other = environment.authenticatedContext('list-other').firestore('catalog')
  await assertSucceeds(setDoc(doc(owner, 'songs', 'owned-first'), { ...sheet(), submittedBy: 'list-owner' }))
  await assertSucceeds(setDoc(doc(other, 'songs', 'not-owned'), { ...sheet(), submittedBy: 'list-other' }))
  await assertSucceeds(setDoc(doc(owner, 'songs', 'owned-second'), { ...sheet(), submittedBy: 'list-owner' }))
  const results = await assertSucceeds(getDocs(query(collection(owner, 'songs'), where('submittedBy', '==', 'list-owner'), orderBy('submittedAt', 'desc'))))
  assert.deepEqual(results.docs.map(record => record.id), ['owned-second', 'owned-first'])
})

test('only the owner may delete a song', async () => {
  const owner = environment.authenticatedContext('delete-owner').firestore('catalog')
  const other = environment.authenticatedContext('delete-other').firestore('catalog')
  const publicDb = environment.unauthenticatedContext().firestore('catalog')
  const ref = doc(owner, 'songs', 'deletable')
  await assertSucceeds(setDoc(ref, { ...sheet(), submittedBy: 'delete-owner' }))
  await assertFails(deleteDoc(doc(other, 'songs', 'deletable')))
  await assertFails(deleteDoc(doc(publicDb, 'songs', 'deletable')))
  await assertSucceeds(deleteDoc(ref))
  assert.equal((await getDoc(doc(publicDb, 'songs', 'deletable'))).exists(), false)
})

test('request inbox is private and clients cannot write requests or rate limits', async () => {
  await environment.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore('catalog'), 'songRequests', 'private'), { title: 'Test', email: 'private@example.com', createdAt: serverTimestamp() })
  })
  const admin = environment.authenticatedContext('admin', { email: 'me@karthickshiva.dev', email_verified: true }).firestore('catalog')
  const unverified = environment.authenticatedContext('unverified', { email: 'me@karthickshiva.dev', email_verified: false }).firestore('catalog')
  const other = environment.authenticatedContext('other', { email: 'other@example.com', email_verified: true }).firestore('catalog')
  const anonymous = environment.unauthenticatedContext().firestore('catalog')
  await assertSucceeds(getDocs(query(collection(admin, 'songRequests'), orderBy('createdAt', 'desc'))))
  for (const db of [unverified, other, anonymous]) await assertFails(getDocs(collection(db, 'songRequests')))
  for (const db of [admin, other, anonymous]) {
    await assertFails(setDoc(doc(db, 'songRequests', 'forged'), { title: 'Spam' }))
    await assertFails(setDoc(doc(db, 'requestLimits', 'forged'), { count: 0 }))
  }
})
