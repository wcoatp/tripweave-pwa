// The build injects REVISION, ASSETS and INTEGRITY. Use the registration scope so
// two trips on the same host never evict one another's offline guides.
const scope = self.registration.scope
const prefix = 'tripweave:' + scope + '|'
const current = prefix + REVISION
const urls = new Set(ASSETS.map(path => new URL(path, scope).href))
const home = new URL('index.html', scope).href

self.addEventListener('install', event => {
  // Keep addAll atomic and reject mixed-version bytes during rollout.
  const requests = ASSETS.map(name => new Request(new URL(name, scope), {
    cache: 'reload', mode: 'same-origin', redirect: 'error', integrity: INTEGRITY[name]
  }))
  event.waitUntil(caches.open(current).then(cache => cache.addAll(requests)))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== current) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || request.headers.has('range')) return
  const url = new URL(request.url)
  url.hash = ''
  // Shared home links may have tracking parameters. Do not collapse arbitrary
  // API queries or handle cross-origin requests, even when offline.
  if (request.mode === 'navigate') url.search = ''
  const key = url.href === scope ? home : url.href
  if (!urls.has(key)) return
  // A user-requested repair must bypass the exact stale entry it is fixing.
  if (request.headers.get('X-TripWeave-Repair') === REVISION) return
  event.respondWith((async () => {
    const response = await caches.match(key, { cacheName: current })
    return response || fetch(request)
  })())
})

// A registration alone does not prove a guide is still available on disk.
self.addEventListener('message', event => {
  if (event.data === 'tripweave:audit' && event.ports[0]) {
    event.ports[0].postMessage({ revision: REVISION, integrity: INTEGRITY })
    return
  }
  if (event.data !== 'tripweave:verify' || !event.ports[0]) return
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(current)
      const stored = new Set((await cache.keys()).map(request => request.url))
      event.ports[0].postMessage([...urls].every(url => stored.has(url)))
    } catch { event.ports[0].postMessage(false) }
  })())
})
