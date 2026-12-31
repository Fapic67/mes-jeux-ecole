/* Le jeu a déménagé dans le dépôt « jeux » : ce service worker vide l'ancien cache, se retire et envoie vers la nouvelle adresse. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('grotte-')) await caches.delete(k);
  await self.clients.claim(); const all = await self.clients.matchAll({ type: 'window' }); await self.registration.unregister();
  for (const c of all) { const u = new URL(c.url); if (u.pathname.includes('/grotte/')) c.navigate(new URL('../../jeux/until-dark/' + u.search, self.location).href).catch(() => {}); }
})()));
