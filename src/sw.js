import { clientsClaim } from 'workbox-core'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'
import { ExpirationPlugin } from 'workbox-expiration'
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { registerRoute } from 'workbox-routing'
import { NetworkFirst } from 'workbox-strategies'

clientsClaim()
cleanupOutdatedCaches()
precacheAndRoute(self.__WB_MANIFEST)

const appShellUrl = new URL('index.html', self.registration.scope).pathname
registerRoute(
  ({ request, url }) => request.mode === 'navigate' && url.origin === self.location.origin,
  createHandlerBoundToURL(appShellUrl),
)

registerRoute(
  ({ request }) => request.destination === 'audio',
  async ({ request }) => {
    const cache = await caches.open('nouria-audio-downloads-v1')
    return (await cache.match(request, { ignoreVary: true })) || fetch(request)
  },
)

const quranCacheOptions = {
  networkTimeoutSeconds: 4,
  plugins: [
    new CacheableResponsePlugin({ statuses: [0, 200] }),
    new ExpirationPlugin({ maxEntries: 250, maxAgeSeconds: 30 * 24 * 60 * 60 }),
  ],
}

registerRoute(
  ({ url }) => [
    'api.alquran.cloud',
    'api.qurancdn.com',
    'www.mp3quran.net',
    'api.mp3quran.net',
  ].includes(url.hostname),
  new NetworkFirst({
    ...quranCacheOptions,
    cacheName: 'nouria-quran-api-v1',
  }),
)

registerRoute(
  ({ url }) => url.hostname === 'api.aladhan.com',
  new NetworkFirst({
    ...quranCacheOptions,
    cacheName: 'nouria-aladhan-api-v1',
  }),
)

self.addEventListener('install', () => self.skipWaiting())
