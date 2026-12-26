/* Hors-ligne : changer VERSION à chaque mise à jour. */
const VERSION='haiku-v100';
const MOTS='hkmots-2'; // cache du dictionnaire : changer seulement si mots/ change
const FILES=['./','index.html','manifest.webmanifest','icon.svg','icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','bg/zen.jpg','bg/elements.jpg','bg/saisons.jpg','bg/jardin.jpg','bg/ocean.jpg','bg/cosmos.jpg','bg/zen2.jpg','bg/sentiments.jpg','bg/voyage.jpg','bg/musique.jpg','bg/saisons2.jpg','bg/elements2.jpg','bg/jardin2.jpg','bg/sentiments2.jpg','bg/ocean2.jpg','bg/saveurs.jpg','bg/saveurs2.jpg','bg/arts.jpg','bg/arts2.jpg','bg/musique2.jpg','bg/cosmos2.jpg','bg/voyage2.jpg','bg/sagesse.jpg','bg/sagesse2.jpg'];
// ?v= : contourne aussi le cache du serveur (sinon une image remplacée pouvait rester l'ancienne)
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(FILES.map(f=>fetch(f+(f.includes('?')?'&':'?')+'v='+VERSION,{cache:'reload'}).then(res=>{if(!res.ok)throw new Error(f);return c.put(f,res)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k!==VERSION&&k.startsWith('haiku-'))||(k!==MOTS&&k.startsWith('hkmots-'))).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  // polices Google : en cache dès la première visite
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(caches.open(VERSION).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));return}
  if(u.origin!==location.origin)return;
  // page : réseau d'abord (mises à jour), cache si hors-ligne ; le reste : cache d'abord
  if(r.mode==='navigate'){e.respondWith(fetch(r.url,{cache:'no-cache'}).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put('index.html',cp));return res}).catch(()=>caches.open(VERSION).then(c=>c.match('index.html'))));return}
  // dictionnaire (mots/) : gardé en cache après le premier chargement
  if(u.pathname.indexOf('/mots/')>=0){e.respondWith(caches.open(MOTS).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  // images des autres styles (bg/epure/, bg/reverie/) : gardées en cache dès qu'elles sont vues
  if(/\/bg\/[a-z]+\/[^/]+\.jpg$/.test(u.pathname)){e.respondWith(caches.open(VERSION).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  e.respondWith(caches.open(VERSION).then(c=>c.match(r,{ignoreSearch:true})).then(m=>m||fetch(r)))});
