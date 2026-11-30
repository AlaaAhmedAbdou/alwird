const CACHE = "alwird-v5";
const CORE_ASSETS = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
const LIBRARY_IMAGES = ["images/library-1.jpg", "images/library-2.webp", "images/library-3.webp", "images/library-4.webp", "images/library-5.webp"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE_ASSETS);
    await Promise.allSettled(LIBRARY_IMAGES.map(path => cache.add(path)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const previousVersions = names.filter(name => /^alwird-v\d+$/.test(name) && name !== CACHE);
    await Promise.all(previousVersions.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if(req.mode === "navigate"){
    e.respondWith(fetch(req).then(r => {
      if(r.ok){ const cp = r.clone(); caches.open(CACHE).then(c => c.put("index.html", cp)); }
      return r;
    }).catch(() => caches.match("index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(h => h || fetch(req).then(r => {
    if(r.ok){ const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  })));
});
