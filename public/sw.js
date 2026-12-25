// Menyimpan file aplikasi agar bisa dibuka tanpa internet. Data Supabase TIDAK disimpan di sini.
const CACHE = 'leovia-v1'
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com']

async function cacheApp(response) {
  const cache = await caches.open(CACHE)
  const html = await response.clone().text()
  await cache.put('./', response)
  const files = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(u => u.startsWith(self.registration.scope.replace(self.location.origin, '')))
  await Promise.all([...files, './logo.svg'].map(async u => (await cache.match(u)) || cache.add(u).catch(() => {})))
}

self.addEventListener('install', e => e.waitUntil(fetch('./', { cache: 'reload' }).then(cacheApp).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('leovia-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
))

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url)
  if (req.method !== 'GET' || (url.origin !== location.origin && !FONTS.includes(url.origin))) return
  if (req.mode === 'navigate') {
    // Online: ambil versi terbaru. Offline: pakai salinan.
    e.respondWith(fetch(req).then(res => { if (res.ok) e.waitUntil(cacheApp(res.clone())); return res }).catch(() => caches.match('./')))
    return
  }
  e.respondWith(caches.match(req, { ignoreVary: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))) }
    return res
  })))
})