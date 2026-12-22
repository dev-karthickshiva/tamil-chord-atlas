import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { createHandler } from '../request-worker/index.js'

const origin = 'https://tamilchordatlas.in'
const url = 'https://worker.example/v1/song-requests'
function fixture(overrides = {}) {
  const sqlite = new DatabaseSync(':memory:')
  sqlite.exec(readFileSync(new URL('../request-worker/migrations/0001_song_requests.sql', import.meta.url), 'utf8'))
  const db = {
    prepare(sql) {
      const s = sqlite.prepare(sql)
      return {
        bind(...args) { return { async run() { return { meta: s.run(...args) } } } },
        async all() { return { results: s.all() } },
      }
    },
  }
  const env = { REQUEST_DB: db, TURNSTILE_SECRET: 'unit-test-key', REQUEST_RATE_SECRET: 'unit-test-rate-key' }
  const handler = createHandler({
    verifyTurnstile: async token => token !== 'invalid',
    authorize: async req => req.headers.get('Authorization') === 'Bearer admin-fixture',
    lookup: async title => title === 'In catalog' ? [{ id: '1', title }] : [],
    now: () => new Date('2026-12-20T12:00:00Z'),
    ...overrides,
  })
  function submit(token, overrides = {}, hdr = {}) {
    return handler(new Request(url, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.1', ...hdr }, body: JSON.stringify({ title: 'Test request', film: '', email: '', token, ...overrides }) }), env)
  }
  function list(auth = '') {
    return handler(new Request(url, { headers: { Origin: origin, Authorization: auth } }), env)
  }
  return { handler, env, sqlite, submit, list }
}

test('only accepts the production origin and rejects invalid payloads and verification', async () => {
  const f = fixture()
  assert.equal((await f.submit('ok', {}, { Origin: 'https://untrusted.example' })).status, 403)
  assert.equal((await f.submit('invalid')).status, 403)
  assert.equal((await f.submit('ok', { title: ' ' })).status, 400)
  assert.equal((await f.submit('ok', { title: 'x'.repeat(9000) })).status, 400)
  const preflight = await f.handler(new Request(url, { method: 'OPTIONS', headers: { Origin: origin } }), f.env)
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin)
  assert.equal(f.sqlite.prepare('SELECT count(*) AS n FROM song_requests').get().n, 0)
})

test('returns a catalog match without writing, rejects duplicate tokens and caps each IP', async () => {
  const f = fixture()
  const existing = await f.submit('existing', { title: 'In catalog' })
  assert.equal(existing.status, 200)
  assert.equal((await existing.json()).matches.length, 1)
  assert.equal(f.sqlite.prepare('SELECT count(*) AS n FROM song_requests').get().n, 0)
  assert.equal((await f.submit('a')).status, 201)
  assert.equal((await f.submit('a')).status, 429)
  assert.equal((await f.submit('b')).status, 201)
  assert.equal((await f.submit('c')).status, 201)
  assert.equal((await f.submit('d')).status, 429)
  const hash = f.sqlite.prepare('SELECT ip_key FROM song_requests LIMIT 1').get().ip_key
  assert.match(hash, /^[a-f0-9]{64}$/)
})

test('keeps submissions private and lists them only for an authorized admin', async () => {
  const f = fixture()
  await f.submit('a', { email: 'fixture@example.com' })
  assert.equal((await f.list()).status, 403)
  assert.equal((await f.list('Bearer wrong')).status, 403)
  const res = await f.list('Bearer admin-fixture')
  assert.equal(res.status, 200)
  assert.equal((await res.json()).requests[0].email, 'fixture@example.com')
})

test('fails closed if either secret is missing', async () => {
  const f = fixture()
  delete f.env.TURNSTILE_SECRET
  assert.equal((await f.submit('token')).status, 503)
})

test('fetches the catalog with a Workers-compatible redirect mode and rejects redirects', async t => {
  const f = fixture({ lookup: undefined })
  const fetch = t.mock.method(globalThis, 'fetch', async (_url, init) => {
    // Cloudflare Workers reject redirect:'error' unless an extra flag is enabled.
    if (init.redirect !== 'manual') throw new TypeError('Invalid redirect value')
    if (fetch.mock.callCount() === 0) return Response.redirect('https://untrusted.example/catalog.json')
    return Response.json([{id: '1', title: 'In catalog', film: ''}])
  })
  assert.equal((await f.submit('redirect')).status, 503)
  const r = await f.submit('existing', { title: 'In catalog' })
  assert.equal(r.status, 200)
  assert.equal((await r.json()).matches[0].id, '1')
  assert.equal((await f.submit('new')).status, 201)
  assert.equal(fetch.mock.callCount(), 2)
})
