/* Stores the whole app for offline use. VERSION is set by tools/stamp.js from the files' content.
   Other apps can share this origin on GitHub Pages, so only caches with our own prefix are touched. */
const VERSION = "a6cf8ffc87b6";
const PREFIX = "oci-study-", CACHE = PREFIX + VERSION;
const FILES = ["./", "index.html", "css/app.css", "js/lessons.js", "js/data.js", "js/app.js", "manifest.webmanifest",
  "icons/icon.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" && await c.match("index.html")) || fetch(e.request)));
});
