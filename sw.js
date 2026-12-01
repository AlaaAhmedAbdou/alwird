const CACHE = "alwird-v20";
const HOME = new URL("index.html", self.registration.scope).href;
const CORE_ASSETS = ["manifest.webmanifest", "fonts/Amiri-Regular.ttf", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
const BACKGROUND_ASSETS = [
  "quran-simple.txt",
  "images/library-1.jpg", "images/library-2.webp", "images/library-3.webp", "images/library-4.webp", "images/library-5.webp",
  "images/about-hadra.jpg", "images/hadra-art.jpg", "images/sheikh-dua.jpg", "images/sheikh-blue.jpg", "images/sheikh-portrait.jpg", "images/sheikh-mosque.jpg"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch(HOME, {cache:"reload"});
    if(!isAppPage(page)) throw new Error("Offline page unavailable");
    await cache.addAll(CORE_ASSETS);
    await cache.put(HOME, page);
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
self.addEventListener("message", event => {
  if(event.data?.type !== "CACHE_BACKGROUND_ASSETS") return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(BACKGROUND_ASSETS.map(path => cache.add(path)));
  })());
});

function isAppPage(response){
  return response.status === 200 && !response.redirected &&
    /^text\/html(?:\s*;|$)/i.test(response.headers.get("content-type") || "");
}

async function openHome(request){
  let response;
  try {
    response = await fetch(request, {cache:"no-cache"});
  } catch(error){
    const saved = await (await caches.open(CACHE)).match(HOME);
    if(saved) return saved;
    throw error;
  }
  if(response.status >= 500){
    const saved = await (await caches.open(CACHE)).match(HOME);
    return saved || response;
  }
  if(isAppPage(response)){
    try { await (await caches.open(CACHE)).put(HOME, response.clone()); }
    catch { /* A storage failure should still allow the online page to open. */ }
  }
  return response;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if(req.mode === "navigate"){
    const path = new URL(req.url).pathname;
    if(path === new URL(self.registration.scope).pathname || path === new URL(HOME).pathname){
      e.respondWith(openHome(req));
    }
    return;
  }
  e.respondWith(caches.match(req).then(h => h || fetch(req).then(r => {
    if(r.ok){ const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  })));
});
