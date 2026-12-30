/* Salon partagé. Chaque téléphone n'écrit que son document families/CAVE01<code>/devices/<uid> (mêmes règles Firebase que Ludea et Haïku).
   Le jeu = configuration de l'hôte + réunion des événements de tous les téléphones, rejouée par le moteur. */
const CFG = { apiKey: 'AIzaSyBIT5gqiABZW-uWwVX0GzvhXZN6Z-OSsuU', projectId: 'mes-jeux-ecole' };
const AB = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => [...crypto.getRandomValues(new Uint32Array(6))].map(n => AB[n % AB.length]).join('');
export const cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

let F, db, uid;
async function connect() {
  if (uid) return uid;
  F = await import('./vendor/firebase.js');
  const app = F.initializeApp(CFG); db = F.initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  uid = (await F.signInAnonymously(F.getAuth(app))).user.uid; return uid;
}
/* renvoie {uid, docs, put(partie), leave()} ; on(docs) à chaque changement */
export async function open(code, me, on, fail) {
  if (code === 'LOCAL') return local(me, on);
  await connect();
  const col = F.collection(db, 'families', 'CAVE01' + code, 'devices'), ref = F.doc(col, uid), room = { uid, docs: {}, seen: {} };
  const first = await F.getDocs(col); first.forEach(d => { room.docs[d.id] = d.data(); room.seen[d.id] = room.docs[d.id].on === false ? 0 : Date.now() - (Date.now() - room.docs[d.id].ts > 9e4 ? 9e5 : 0); });
  room.put = p => { room.docs[uid] = { ...room.docs[uid], ...p, ts: Date.now(), on: true }; return F.setDoc(ref, { ...p, ts: Date.now(), on: true }, { merge: true }).catch(fail); };
  if (!me.host && !Object.values(room.docs).some(d => d.host)) throw new Error('vide');
  room.put(me);
  const un = F.onSnapshot(col, q => { q.docChanges().forEach(c => { const id = c.doc.id, d = c.doc.data(); if (c.type === 'removed') { delete room.docs[id]; return; } if (d.on === false) room.seen[id] = 0; else if (!room.docs[id] || room.docs[id].ts !== d.ts) room.seen[id] = Date.now(); if (id !== uid || !room.docs[uid]) room.docs[id] = d; }); on(room); }, fail);
  const beat = setInterval(() => { if (!document.hidden) room.put({}); on(room); }, 25000), hid = () => { if (document.hidden) F.setDoc(ref, { on: false }, { merge: true }).catch(() => {}); else room.put({}); };
  document.addEventListener('visibilitychange', hid);
  room.online = id => id === uid || Date.now() - (room.seen[id] || 0) < 7e4;
  room.leave = async (wipe) => { clearInterval(beat); un(); document.removeEventListener('visibilitychange', hid); try { await (wipe ? F.deleteDoc(ref) : F.setDoc(ref, { on: false }, { merge: true })); } catch {} };
  on(room); return room;
}
function local(me, on) {
  let sv = {}; try { sv = JSON.parse(localStorage.gr_local || '{}'); } catch {}
  const room = { uid: 'moi', local: true, docs: { moi: { ...(me.resume ? sv : {}), ...me } }, online: () => true, leave: async w => { if (w) delete localStorage.gr_local; } };
  room.put = async p => { room.docs.moi = { ...room.docs.moi, ...p }; localStorage.gr_local = JSON.stringify(room.docs.moi); on(room); };
  on(room); return room;
}
