const SHELL_CACHE = 'atlas-shell-__VERSION__'
const CATALOG_CACHE = 'atlas-public-catalog-v1'
const PRECACHE = __PRECACHE__

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL_CACHE).then(cache => cache.addAll(PRECACHE)))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('atlas-shell-') && key !== SHELL_CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()))
})
self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})
self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.open(SHELL_CACHE).then(cache => cache.match('/offline-shell.html'))))
  } else if (url.pathname === '/catalog-index.json') {
    event.respondWith((async () => {
      const cache = await caches.open(CATALOG_CACHE)
      try {
        const response = await fetch(request, { cache: 'no-cache' })
        if (!response.ok) throw new Error('Catalog unavailable')
        try { await cache.put('/catalog-index.json', response.clone()) } catch { /* Reading should work even if storage is full. */ }
        return response
      } catch {
        const saved = await cache.match('/catalog-index.json')
        if (!saved) return new Response('Catalog unavailable', { status: 503 })
        const headers = new Headers(saved.headers)
        headers.set('X-Atlas-Cached', 'true')
        return new Response(saved.body, { status: saved.status, headers })
      }
    })())
  } else if (PRECACHE.includes(url.pathname)) {
    event.respondWith(caches.open(SHELL_CACHE).then(cache => cache.match(request)).then(response => response || fetch(request)))
  }
})
