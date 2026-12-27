/* MBA Platform: offline cache. Bump VERSION when publishing a new issue. */
var VERSION = 'mbap-v18';
var CORE = ['./', './index.html', './feasibility.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (/goatcounter\.com|zgo\.at/.test(req.url)) return; // never cache analytics
  if (req.mode === 'navigate') {
    // Each course page is cached under its own address, so going offline never swaps one course for another.
    var page = /feasibility\.html/.test(req.url) ? './feasibility.html' : './index.html';
    e.respondWith(fetch(req.url, { cache: 'no-cache' }).then(function (res) {
      var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(page, copy); }); return res;
    }).catch(function () { return caches.match(page); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
  }));
});
