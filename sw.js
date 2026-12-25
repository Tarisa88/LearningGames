// Keeps a copy of every file on the phone, so the games open without internet.
// Pages open from that copy at once; a newer version is fetched in the background and used next time.
const CACHE = 'laerespil-v1';
const FILES = [
 "index.html",
 "bip.html",
 "klokkelegen.html",
 "odysseus.html",
 "phone.js",
 "manifest.webmanifest",
 "fonts/fonts.css",
 "fonts/andika-latin-400-normal.woff2",
 "fonts/andika-latin-700-normal.woff2",
 "fonts/andika-latin-ext-400-normal.woff2",
 "fonts/andika-latin-ext-700-normal.woff2",
 "fonts/bagel-fat-one-latin-400-normal.woff2",
 "fonts/bagel-fat-one-latin-ext-400-normal.woff2",
 "fonts/grandstander-latin-600-normal.woff2",
 "fonts/grandstander-latin-800-normal.woff2",
 "fonts/grandstander-latin-900-normal.woff2",
 "fonts/grandstander-latin-ext-600-normal.woff2",
 "fonts/grandstander-latin-ext-800-normal.woff2",
 "fonts/grandstander-latin-ext-900-normal.woff2",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/maskable-512.png"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('laerespil-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const key = url.href.split(/[?#]/)[0] === self.registration.scope ? 'index.html' : url.href.split(/[?#]/)[0];
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(key);
    const fresh = fetch(key, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    if (!hit) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return hit;
  }));
});
