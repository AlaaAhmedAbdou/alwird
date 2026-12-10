const APP_RELEASE = "2026.12.10.45";
const CACHE_PREFIX = "alwird-v";
const CACHE = CACHE_PREFIX + "94";
const HOME = new URL("index.html", self.registration.scope).href;
const CORE_ASSETS = ["manifest.webmanifest", "app.js", "wird-texts.json", "fonts/Amiri-Regular.ttf", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
const RELEASE_ASSETS = new Set(["app.js", "wird-texts.json"]);
const releaseAssetURL = path => new URL(path + "?v=" + APP_RELEASE, self.registration.scope).href;
const BACKGROUND_ASSETS = [
  "quran-simple.txt",
  "modules/media-export.js?v=" + APP_RELEASE,
  "modules/quran-loader.js?v=" + APP_RELEASE,
  "modules/agenda-view.js?v=" + APP_RELEASE,
  "images/wird-tree-bg.webp",
  "images/library-1.webp", "images/library-1.jpg", "images/library-2.webp", "images/library-3.webp", "images/library-4.webp", "images/library-5.webp",
  "images/about-hadra.webp", "images/about-hadra.jpg", "images/hadra-art.jpg", "images/sheikh-dua.jpg", "images/sheikh-blue.webp", "images/sheikh-portrait.webp", "images/sheikh-mosque.jpg"
];

// The published file uses LF; a Windows checkout may use CRLF.
const QURAN_SHA256 = new Set([
  "c8c2ea9e004cf3f4b7afc5ba00de859556f4ed09bd9cf5d1bc79e877406ef678",
  "05d66ec8ffac406e67f57c1b953a6efcee6642c7d6aae3588364a6f12c8f8c82"
]);

async function previousCaches(){
  return (await caches.keys())
    .filter(name => /^alwird-v\d+$/.test(name) && name !== CACHE)
    .sort((a, b) => Number(b.slice(CACHE_PREFIX.length)) - Number(a.slice(CACHE_PREFIX.length)));
}

async function carryOfflineAssets(cache){
  const names = await previousCaches();
  for(const path of BACKGROUND_ASSETS){
    const url = new URL(path, self.registration.scope).href;
    try {
      if(await cache.match(url)) continue;
      for(const name of names){
        const previous = await caches.match(url, {cacheName:name});
        if(!previous?.ok) continue;
        if(path === "quran-simple.txt"){
          const digest = await crypto.subtle.digest("SHA-256", await previous.clone().arrayBuffer());
          const hex = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,"0")).join("");
          if(!QURAN_SHA256.has(hex)) continue;
        }
        await cache.put(url, previous);
        break;
      }
    } catch { /* An optional asset must not block the update. */ }
  }
}

async function fetchReleaseAsset(path, release = APP_RELEASE){
  const url = new URL(path + "?v=" + release, self.registration.scope).href;
  const response = await fetch(url, {cache:"reload"});
  if(!response.ok || response.redirected) throw new Error("Offline asset unavailable: " + path);
  const valid = path === "app.js"
    ? (await response.clone().text()).includes('const APP_RELEASE = "' + release + '";')
    : (await response.clone().json()).release === release;
  if(!valid) throw new Error("App release mismatch: " + path);
  return response;
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const page = await fetch(HOME, {cache:"reload"});
    if(!isAppPage(page) || !(await page.clone().text()).includes('<meta name="alwird-release" content="' + APP_RELEASE + '"')){
      throw new Error("Offline page unavailable or mismatched");
    }
    // Download and validate the matching script and text before publishing the shell.
    const appAssets = await Promise.all([...RELEASE_ASSETS].map(async path => [releaseAssetURL(path), await fetchReleaseAsset(path)]));
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE_ASSETS.filter(path => !RELEASE_ASSETS.has(path)));
    await Promise.all(appAssets.map(([url,response]) => cache.put(url, response)));
    await carryOfflineAssets(cache).catch(() => {});
    await cache.put(HOME, page);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    // Keep one previous release for an open tab that has not reloaded yet.
    const names = await previousCaches();
    const savedPages = await Promise.all(names.map(cacheName => caches.match(HOME, {cacheName})));
    const previous = names[savedPages.findIndex(page => page && isAppPage(page))];
    await Promise.all(names.filter(name => name !== previous).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
async function cacheBackgroundAssets(){
  const cache = await caches.open(CACHE);
  for(const path of BACKGROUND_ASSETS){
    const url = new URL(path, self.registration.scope).href;
    try {
      if(!await cache.match(url)) await cache.add(url);
    } catch { /* Keep the rest available even if one optional file fails. */ }
  }
}

let backgroundCaching;
self.addEventListener("message", event => {
  if(event.data?.type !== "CACHE_BACKGROUND_ASSETS") return;
  if(!backgroundCaching){
    backgroundCaching = cacheBackgroundAssets().catch(() => {}).finally(() => { backgroundCaching = null; });
  }
  event.waitUntil(backgroundCaching);
});

self.addEventListener("notificationclick", event => {
  const {data} = event.notification;
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const appPath = new URL(self.registration.scope).pathname;
    const homePath = new URL(HOME).pathname;
    const app = windows.find(client => {
      const url = new URL(client.url);
      return url.origin === location.origin && (url.pathname === appPath || url.pathname === homePath);
    });
    if(app){
      try{
        await app.focus();
        app.postMessage({type:"ALWIRD_OPEN_NOTIFICATIONS",id:data?.id,userId:data?.userId});
        return;
      }catch(e){}
    }
    await self.clients.openWindow(self.registration.scope);
  })());
});

function isAppPage(response){
  return response.status === 200 && !response.redirected &&
    /^text\/html(?:\s*;|$)/i.test(response.headers.get("content-type") || "");
}

async function openHome(request){
  const saved = await caches.match(HOME, {cacheName:CACHE}).catch(() => undefined);
  // The browser updates the worker in the background. Only its install can replace this shell.
  return saved || fetch(request, {cache:"no-cache"});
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
  const url = new URL(req.url);
  const releaseAsset = [...RELEASE_ASSETS].find(name => url.pathname === new URL(name, self.registration.scope).pathname);
  const version = url.searchParams.get("v");
  const currentAsset = !releaseAsset || version === APP_RELEASE;
  const load = caches.match(req, currentAsset ? {cacheName:CACHE} : undefined).catch(() => undefined).then(async saved => {
    if(saved) return {response:saved};
    const response = releaseAsset && version ? await fetchReleaseAsset(releaseAsset, version) : await fetch(req);
    if(!response.ok || !currentAsset) return {response};
    const copy = response.clone();
    const cacheWrite = caches.open(CACHE).then(cache => cache.put(req, copy));
    return {response, cacheWrite};
  });
  e.respondWith(load.then(({response}) => response));
  // Let the response reach the page while the worker finishes the cache write.
  e.waitUntil(load.then(({cacheWrite}) => cacheWrite).catch(() => {}));
});
