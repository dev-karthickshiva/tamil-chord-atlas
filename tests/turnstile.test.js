import assert from 'node:assert/strict'
import test from 'node:test'
import { verifySongRequestToken } from '../functions/turnstile.js'

const valid = { success: true, hostname: 'tamilchordatlas.in', action: 'song_request' }
const verify = (payload, status = 200) => verifySongRequestToken('token', 'secret', {
  fetcher: async (url, options) => {
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify')
    assert.equal(options.method, 'POST')
    assert.deepEqual(JSON.parse(options.body), { secret: 'secret', response: 'token' })
    assert.ok(options.signal instanceof AbortSignal)
    return new Response(JSON.stringify(payload), { status })
  },
})

test('accepts only a valid response for the song request and site', async () => {
  assert.equal(await verify(valid), true)
  for (const invalid of [
    { ...valid, success: false, 'error-codes': ['timeout-or-duplicate'] },
    { ...valid, success: 'true' },
    { ...valid, hostname: 'example.org' },
    { ...valid, action: 'some_other_form' },
    { success: true },
    null,
  ]) assert.equal(await verify(invalid), false)
  assert.equal(await verify(valid, 503), false)
})

test('rejects invalid token formats without sending any request', async () => {
  const fetcher = () => assert.fail('Siteverify should not be called')
  for (const token of ['', null, 'x'.repeat(2049)]) {
    assert.equal(await verifySongRequestToken(token, 'secret', { fetcher }), false)
  }
  assert.equal(await verifySongRequestToken('token', '', { fetcher }), false)
})

test('a Siteverify outage never returns a verification success', async () => {
  await assert.rejects(verifySongRequestToken('token', 'secret', { fetcher: async () => { throw Error('offline') } }), /offline/)
})
