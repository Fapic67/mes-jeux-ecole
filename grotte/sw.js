/* Hors-ligne. Même numéro N ici, dans ui.js (APPV) et dans version.json à chaque mise à jour. */
const VERSION = 'grotte-v2';
const FILES = ['./', 'index.html', 'style.css', 'ui.js', 'engine.js', 'scene.js', 'shape.js', 'icons.js', 'data.js', 'art.js', 'audio.js', 'net.js', 'vendor/firebase.js', 'art/art.json', 'art/full-plongeur.webp', 'art/portrait-plongeur.webp', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'fonts/grenze-gotisch-latin-400-normal.woff2', 'fonts/grenze-gotisch-latin-600-normal.woff2', 'fonts/hanken-grotesk-latin-wght-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => fetch(f + '?v=' + VERSION, { cache: 'reload' }).then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('grotte-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
});
