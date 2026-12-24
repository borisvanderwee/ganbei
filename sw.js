// Offline app. Online: the page comes fresh from the network (2.5 s limit), so updates show at once.
// Offline or slow: the cached copy. Bump C to ship a new version.
const C = 'ganbei-v9';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k != C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const cached = r => caches.match(r, { ignoreSearch: true });
self.addEventListener('fetch', e => {
  if (e.request.mode != 'navigate') return e.respondWith(cached(e.request).then(r => r || fetch(e.request)));
  const net = fetch(e.request.url, { cache: 'no-store' }).then(r => {
    if (!r.ok) throw 0;
    const copy = r.clone(); caches.open(C).then(c => c.put('index.html', copy)); return r;
  });
  const slow = new Promise((_, no) => setTimeout(no, 2500));
  e.respondWith(Promise.race([net, slow]).catch(() => cached('index.html')).then(r => r || net));
});
