import { initializeApp } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import { onRequest } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { verifySongRequestToken } from './turnstile.js'
import { createHash, createHmac } from 'node:crypto'

initializeApp()
const db = getFirestore('catalog')
const turnstileSecret = defineSecret('TURNSTILE_SECRET')
const rateSecret = defineSecret('REQUEST_RATE_SECRET')
const normalize = value => value.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase()
const digest = value => createHash('sha256').update(value).digest('hex')

export const songRequest = onRequest({ region: 'us-central1', secrets: [turnstileSecret, rateSecret], maxInstances: 3, timeoutSeconds: 30 }, async (req, res) => {
  res.set('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  const { title, film, email, token } = req.body || {}
  if (typeof title !== 'string' || !title.trim() || title.length > 150 ||
      typeof film !== 'string' || film.length > 150 || typeof email !== 'string' || email.length > 254 ||
      (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
      typeof token !== 'string' || !token || token.length > 2048 ||
      /https?:\/\/|www\./i.test(title + ' ' + film)) {
    return res.status(400).json({ error: 'Please check your request details.' })
  }
  try {
    if (!await verifySongRequestToken(token, turnstileSecret.value())) {
      return res.status(403).json({ error: 'Verification failed. Please try again.' })
    }
    const songs = await db.collection('songs').select('title', 'film').get()
    const matches = songs.docs.filter(song => normalize(song.data().title || '') === normalize(title))
      .map(song => ({ id: song.id, title: song.data().title, film: song.data().film || '' }))
    if (matches.length) return res.status(200).json({ matches })
    // Use a keyed digest, not a stored IP address. The global ceiling also limits
    // distributed submissions; never trust client-supplied identity headers.
    const ip = req.ip
    if (!ip) return res.status(503).json({ error: 'Requests are temporarily unavailable.' })
    const day = new Date().toISOString().slice(0, 10)
    const ipKey = createHmac('sha256', rateSecret.value()).update(day + ':' + ip).digest('hex')
    const quota = db.collection('requestLimits').doc(day + '-' + ipKey)
    const global = db.collection('requestLimits').doc(day + '-global')
    const used = db.collection('requestTokens').doc(digest(token))
    const request = db.collection('songRequests').doc()
    await db.runTransaction(async transaction => {
      const [ipCount, globalCount, redeemed] = await Promise.all([transaction.get(quota), transaction.get(global), transaction.get(used)])
      if (redeemed.exists || (ipCount.data()?.count || 0) >= 3 || (globalCount.data()?.count || 0) >= 100) {
        throw new Error('limit')
      }
      transaction.set(quota, { count: FieldValue.increment(1), day }, { merge: true })
      transaction.set(global, { count: FieldValue.increment(1), day }, { merge: true })
      transaction.create(used, { day })
      transaction.create(request, { title: title.trim(), film: film.trim(), email: email.trim(), createdAt: FieldValue.serverTimestamp() })
    })
    return res.status(201).json({ ok: true })
  } catch (error) {
    if (error.message === 'limit') return res.status(429).json({ error: 'Request limit reached. Please try again later.' })
    console.error('Request submission failed', error)
    return res.status(503).json({ error: 'Unable to submit your request right now. Please try again later.' })
  }
})
