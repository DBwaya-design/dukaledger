const CACHE_NAME = "duka-ledger-v5";
const ASSETS = ["./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./xlsx.mini.min.js"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first for the app page itself, so updates show up as soon as you're online.
// Cache-first for static assets (icons, manifest) that rarely change.
// Falls back to cache when offline.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const isAppShell = req.mode === "navigate" || req.url.endsWith("/index.html") || req.url.endsWith("/");

  if (isAppShell) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
    );
  } else {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req))
    );
  }
});
