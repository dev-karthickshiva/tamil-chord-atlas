import { createRemoteJWKSet, jwtVerify } from 'jose'
import { verifySongRequestToken } from '../functions/turnstile.js'

const origin = 'https://tamilchordatlas.in'
const project = 'tamil-chord-atlas'
const issuer = 'https://securetoken.google.com/' + project
const catalog = 'https://tamil-chord-atlas.web.app/catalog-index.json'
const jwks = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'))
const encode = value => new TextEncoder().encode(value)
const asHex = buffer => Array.from(new Uint8Array(buffer), x => x.toString(16).padStart(2, '0')).join('')
const supported = '/v1/song-requests'
const MAX_BODY_BYTES = 8192
let catalogCache

const INSERT = `
  INSERT INTO song_requests (id, title, film, email, created_at, day, ip_key, token_hash)
  SELECT ?, ?, ?, ?, ?, ?, ?, ?
  WHERE (SELECT count(*) FROM song_requests WHERE day = ? AND ip_key = ?) < 3
    AND (SELECT count(*) FROM song_requests WHERE day = ?) < 100
  ON CONFLICT(token_hash) DO NOTHING
`

function json(payload, status, allowed) {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff' })
  if (allowed) headers.set('Access-Control-Allow-Origin', origin)
  return Response.json(payload, { status, headers })
}

async function boundedJson(request) {
  if (!request.body || Number(request.headers.get('content-length')) > MAX_BODY_BYTES) throw new Error('invalid body')
  const reader = request.body.getReader()
  const chunks = []
  let bytes = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.length
      if (bytes > MAX_BODY_BYTES) { await reader.cancel(); throw new Error('body too large') }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  return JSON.parse(await new Blob(chunks).text())
}

function normalize(s) { return s.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase() }

async function findCatalogMatches(title) {
  if (!catalogCache || catalogCache.until < Date.now()) {
    // Workers require an opt-in flag for redirect:'error'; do not follow 3xx responses.
    const response = await fetch(catalog, { signal: AbortSignal.timeout(6500), redirect: 'manual', cf: { cacheEverything: true, cacheTtl: 60 } })
    if (!response.ok) throw new Error('catalog unavailable')
    const items = await response.json()
    if (!Array.isArray(items) || !items.length) throw new Error('invalid catalog')
    catalogCache = { until: Date.now() + 60000, items }
  }
  return catalogCache.items.filter(song => typeof song.title === 'string' && normalize(song.title) === normalize(title))
    .slice(0, 25).map(({ id, title, film }) => ({ id, title, film }))
}

async function verifyAdmin(request, env) {
  const token = request.headers.get('authorization')?.match(/^Bearer ([A-Za-z0-9_.-]{1,8192})$/)?.[1]
  if (!token || !env.ADMIN_EMAIL) return false
  try {
    const { payload } = await jwtVerify(token, jwks, {
      algorithms: ['RS256'], issuer, audience: project, requiredClaims: ['exp', 'iat', 'sub', 'auth_time'],
    })
    const now = Math.floor(Date.now() / 1000)
    return payload.sub.length > 0 && payload.sub.length <= 128 && Number.isFinite(payload.iat) && payload.iat <= now
      && Number.isFinite(payload.auth_time) && payload.auth_time <= now
      && payload.email_verified === true && payload.email === env.ADMIN_EMAIL
  } catch { return false }
}

export function createHandler({ verifyTurnstile = verifySongRequestToken, authorize = verifyAdmin, lookup = findCatalogMatches, now = () => new Date() } = {}) {
  return async (request, env) => {
    const allowed = request.headers.get('origin') === origin
    const reply = (value, status) => json(value, status, allowed)
    if (new URL(request.url).pathname !== supported) return reply({ error: 'Not found.' }, 404)
    if (!allowed) return reply({ error: 'Origin not allowed.' }, 403)
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '3600', Vary: 'Origin',
    } })
    try {
      if (request.method === 'GET') {
        if (!await authorize(request, env)) return reply({ error: 'Not authorized.' }, 403)
        const { results } = await env.REQUEST_DB.prepare('SELECT id, title, film, email, created_at AS createdAt FROM song_requests ORDER BY created_at DESC LIMIT 200').all()
        return reply({ requests: results }, 200)
      }
      if (request.method !== 'POST') return reply({ error: 'Method not allowed.' }, 405)
      if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return reply({ error: 'JSON required.' }, 415)
      let body
      try { body = await boundedJson(request) } catch { return reply({ error: 'Please check your request details.' }, 400) }
      const { title, film, email, token } = body || {}
      if (typeof title !== 'string' || !title.trim() || title.length > 150 ||
          typeof film !== 'string' || film.length > 150 || typeof email !== 'string' || email.length > 254 ||
          (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) ||
          typeof token !== 'string' || !token || token.length > 2048 ||
          /https?:\/\/|www\./i.test(title + ' ' + film)) return reply({ error: 'Please check your request details.' }, 400)
      if (!env.TURNSTILE_SECRET || !env.REQUEST_RATE_SECRET) return reply({ error: 'Requests are temporarily unavailable.' }, 503)
      if (!await verifyTurnstile(token, env.TURNSTILE_SECRET)) return reply({ error: 'Verification failed. Please try again.' }, 403)
      const matches = await lookup(title)
      if (matches.length) return reply({ matches }, 200)
      const ip = request.headers.get('CF-Connecting-IP')
      if (!ip) return reply({ error: 'Requests are temporarily unavailable.' }, 503)
      const stamp = now().toISOString()
      const day = stamp.slice(0, 10)
      const key = await crypto.subtle.importKey('raw', encode(env.REQUEST_RATE_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
      const ipKey = asHex(await crypto.subtle.sign('HMAC', key, encode(day + ':' + ip)))
      const tokenHash = asHex(await crypto.subtle.digest('SHA-256', encode(token)))
      const result = await env.REQUEST_DB.prepare(INSERT).bind(crypto.randomUUID(), title.trim(), film.trim(), email.trim(), stamp, day, ipKey, tokenHash, day, ipKey, day).run()
      return result.meta.changes === 1 ? reply({ ok: true }, 201) : reply({ error: 'Request limit reached. Please try again later.' }, 429)
    } catch { return reply({ error: 'Unable to process your request right now. Please try again later.' }, 503) }
  }
}

export default { fetch: createHandler() }
