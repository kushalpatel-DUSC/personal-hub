/* Lets the app open without a signal. Every request tries the network first, so an update shows up on the next visit,
   and falls back to the copy kept on the device. Nothing the person enters passes through here: entries live in the browser's own storage, and sync requests are left alone. */
const CACHE = "hub-11";
const SHELL = ["./", "style.css", "look.js", "engine.js", "icons.js", "store.js", "guides.js", "meals-core.js", "meals.js", "life.js", "extras.js", "todo.js", "stretch.js", "screen.js", "app.js", "site.js", "sync.js", "games.json", "pickup.json", "manifest.webmanifest", "icon-192.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const q = e.request; const u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin || /\.ics$/.test(u.pathname)) return;   // only the app's own files: sync talks to GitHub directly, and a reminder file goes straight to the Calendar
  e.respondWith(fetch(q).then(r => {
    if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then(c => c.put(q, copy)).catch(() => {}); }
    return r;
  }).catch(() => caches.match(q, { ignoreSearch: true }).then(r => r || (q.mode === "navigate" ? caches.match("./") : Response.error()))));
});
