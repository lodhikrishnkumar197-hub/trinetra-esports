/* Trinetra Esports service worker: hamesha pehle internet se naya version lata hai,
   internet na ho to purani saved copy chalata hai. Isliye cache version badalna nahi padega. */
const V = 'tnr-live-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(new Request(r.url, { cache: 'no-cache', credentials: 'same-origin' }));
      if (res && res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)).catch(() => {}); }
      return res;
    } catch (err) {
      const m = await caches.match(r);
      if (m) return m;
      if (r.mode === 'navigate') { const i = await caches.match('index.html'); if (i) return i; }
      return Response.error();
    }
  })());
});
