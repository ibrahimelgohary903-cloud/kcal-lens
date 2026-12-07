/* Kcal Lens web: keep the app shell on the phone so it opens without a network.
   Anything that talks to Supabase or the Gemini proxy goes straight to the network, never the cache.
   config.js is network-first: it carries the proxy URL, so a config change must never be stuck behind an old cache. */
var CACHE = 'kcal-lens-v10';
var SHELL = ['./', 'index.html', 'app.css', 'cairo.css', 'manifest.webmanifest',
  'i18n.js', 'web.js', 'data.js', 'accent.js', 'picker.js', 'foods.js', 'egcsv.js', 'drinks.js',
  'store.js', 'voice.js', 'app.js', 'config.js', 'units.js', 'kitchen.js', 'doctor.js', 'review.js',
  'settings.js', 'ui.js', 'sync.js', 'doctor.html', 'bloom.html', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'notif2.js', 'refresh3.js', 'updatecheck.js'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () { }); }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.slice(-10) === '/config.js') {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () { });
        return r;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () { });
        return r;
      }).catch(function () { return caches.match('index.html'); });
    })
  );
});
