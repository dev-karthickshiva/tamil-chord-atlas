const endpoint = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const hostname = 'tamilchordatlas.in'
const action = 'song_request'

export async function verifySongRequestToken(token, secret, { fetcher = globalThis.fetch } = {}) {
  if (typeof token !== 'string' || !token || token.length > 2048 || typeof secret !== 'string' || !secret) return false
  const response = await fetcher(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ secret, response: token }),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) return false
  const result = await response.json()
  return result?.success === true && result.hostname === hostname && result.action === action
}
