/* Lets Haven open without internet. Online, the newest page always comes first.
   Talk (/api/) is never stored. Change CACHE's number if this file's list changes. */
const CACHE = 'haven-1';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('haven-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const save = (key, res) => caches.open(CACHE).then(c => c.put(key, res));

self.addEventListener('fetch', e => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    e.respondWith(fetch(request, { signal: AbortSignal.timeout(5000) }).then(res => {
      if (res.ok) e.waitUntil(save('./', res.clone()));
      return res;
    }).catch(async () => (await caches.match('./')) || Response.error()));
    return;
  }

  const isFont = ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname);
  if (url.origin !== self.location.origin && !isFont) return;
  e.respondWith(caches.match(request).then(hit => hit || fetch(request).then(res => {
    if (isFont && (res.ok || res.type === 'opaque')) e.waitUntil(save(request, res.clone()));
    return res;
  })));
});
