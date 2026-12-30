import { newGame, apply, legal, cur, sortEvents, CAVERS, DX, DY, opp, tileOf } from './engine.js';
import { WHO, TILE, CARD, ACT, WHY, HURT, MEDAL, DIFF, NAME, portrait, live } from './data.js';
import { svg, die, TINT, TYPE_ICON } from './icons.js';
import { ART } from './art.js';
import { thumb } from './shape.js';
import * as S from './scene.js';
import * as N from './net.js';
import * as A from './audio.js';

export const APPV = 28;
const $ = q => document.querySelector(q), app = $('#app'), over = $('#over'), tgs = $('#targets');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const wait = ms => new Promise(r => { hurry = r; setTimeout(r, ms); }); let hurry = null;
const pips = (n, cls = '') => n ? `<span class="ap">${`<i class="${cls}"></i>`.repeat(n)}</span>` : '';
const ids = Object.keys(WHO);

let room = null, code = '', scr = 'home', G = null, V = null, gid = null, cfg = null, done = [], Q = [], playing = false, mode = null, pl = null, log = [], takeover = false, busyOpen = false;
let me = localStorage.gr_name || '';

/* ---- outils d'écran ---- */
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }
function open(html, close = true) { over.innerHTML = html + (close ? `<button class="ico glass x" data-a="close" aria-label="Fermer">${svg('close')}</button>` : ''); over.dataset.lock = close ? '' : '1'; over.classList.add('on'); lenses(); }
function close() { over.classList.remove('on'); over.innerHTML = ''; }
/* réfraction au bord du verre : seulement là où le navigateur sait l'appliquer au fond (Chrome) */
const LENS = !!navigator.userAgentData?.brands?.some(b => /Chrom/.test(b.brand)); let lid = 0;
function lens(el) {
  const w = el.offsetWidth, h = el.offsetHeight, k = w + 'x' + h; if (!w || el._l === k || w * h > 2e5) return; el._l = k;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 20, h / 2, w / 2), B = 15;
  for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p += 4) { const qx = Math.abs(x - w / 2 + .5) - w / 2 + r, qy = Math.abs(y - h / 2 + .5) - h / 2 + r, ox = Math.max(qx, 0), oy = Math.max(qy, 0), l = Math.hypot(ox, oy), d = r - l - Math.min(Math.max(qx, qy), 0); let nx = 0, ny = 0; if (d < B) { const f = Math.pow(1 - Math.max(d, 0) / B, 2); if (l > .01) { nx = ox / l; ny = oy / l; } else if (qx > qy) nx = 1; else ny = 1; nx *= Math.sign(x - w / 2) * f; ny *= Math.sign(y - h / 2) * f; } D[p] = 128 - nx * 127; D[p + 1] = 128 - ny * 127; D[p + 2] = 128; D[p + 3] = 255; }
  g.putImageData(im, 0, 0); const id = el._lid || (el._lid = 'ln' + ++lid); document.getElementById(id)?.remove();
  const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter'); f.id = id; for (const [a, v] of [['filterUnits', 'userSpaceOnUse'], ['color-interpolation-filters', 'sRGB'], ['x', 0], ['y', 0], ['width', w], ['height', h]]) f.setAttribute(a, v);
  f.innerHTML = `<feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="46" xChannelSelector="R" yChannelSelector="G"/>`; $('#lenses').append(f);
  el.style.backdropFilter = `url(#${id}) blur(5px) saturate(165%) brightness(.92)`;
}
function lenses() { if (LENS) document.querySelectorAll('.lens').forEach(lens); const ids = new Set([...document.querySelectorAll('.lens')].map(e => e._lid)); [...$('#lenses').children].forEach(f => ids.has(f.id) || f.remove()); }

/* ---- composants ---- */
const hearts = (hp, max) => `<div class="hp" role="img" aria-label="${hp} points de vie sur ${max}">${Array.from({ length: max }, (_, i) => svg('heart').replace('<svg', `<svg class="${i < hp ? '' : 'no'}"`)).join('')}</div>`;
function sheet(id, c, foot = '') { const w = WHO[id], k = CAVERS[id]; return `<div class="sheet glass" style="--c:${w.c}"><div class="por">${live(id, !!c)}<span class="rk">${k.rank}</span></div><div class="inf"><h2>${w.n}</h2>${hearts(c ? c.hp : k.hp, k.hp)}<div class="ab"><i>${svg(w.ic)}</i><div><b>${w.act[0]} ${pips(w.act[1])}</b><p>${w.act[2]}</p></div></div><div class="ab"><i>${svg('shield')}</i><div><b>${w.pas[0]}</b><p>${w.pas[1]}</p></div></div>${foot}</div></div>`; }
const DEMO = { start: 'X', exit: 'X', plain: 'T', flood: 'T', gas: 'L', cave: 'T', horror: 'U', squeeze: 'I', ledge: 'I', slide: 'I', rough: 'X' }, BASE = { X: [1, 1, 1, 1], T: [1, 1, 0, 1], I: [1, 0, 1, 0], L: [1, 1, 0, 0], U: [0, 0, 1, 0] };
const badge = (type, dice) => type === 'plain' || type === 'start' ? '' : `<span class="bdg" style="color:${TINT[TYPE_ICON[type]]}">${svg(TYPE_ICON[type], 2)}${(dice || []).map(die).join('')}</span>`;
const tileCard = (t, r = 0, px = 132, cls = '', at = '') => `<div class="tile ${cls}" ${at}><img alt="" src="${thumb(t, r, px)}">${badge(t.type, t.dice)}</div>`;
const demo = type => ({ n: 200 + Object.keys(TILE).indexOf(type), type, sh: DEMO[type], base: BASE[DEMO[type]], dice: type === 'cave' ? [3, 4] : null });

/* ---- accueil ---- */
const logo = () => { const [a, b] = NAME.split(' '); return `<h1 aria-label="${NAME}">${a}<b>${[...b].map(l => `<i>${l}</i>`).join('')}</b></h1>`; };
/* écran-titre : deux images superposées, lampe éteinte et lampe allumée ; la lampe meurt avec la dernière lettre */
function title() {
  scr = 'title'; document.body.className = 'inmenu'; tgs.innerHTML = '';
  app.innerHTML = `<section class="home title"><div class="tbg"><img src="art/titre-nuit.webp" alt=""><img class="on" src="art/titre-lampe.webp" alt=""></div><div>${logo()}<button class="btn go" data-a="enter">Start</button></div></section>`;
}
function home() {
  scr = 'home'; document.body.className = 'inmenu'; tgs.innerHTML = ''; S.insets(0, 0); S.wander(true); showcase();
  const last = localStorage.gr_room;
  app.innerHTML = `<section class="home"><div>${logo()}<p class="tag">Quelque part sous la roche, une sortie. Trouvez-la avant que les lampes s’éteignent.</p></div>
  <div class="card glass lens"><label class="field">${svg('user')}<input id="nm" maxlength="14" placeholder="Ton prénom" value="${esc(me)}" autocomplete="off"></label>
  ${last ? `<button class="btn main" data-a="resume">Reprendre la partie</button><button class="btn" data-a="create">Créer une partie</button>` : `<button class="btn main" data-a="create">Créer une partie</button>`}
  <label class="field code"><input id="cd" maxlength="7" placeholder="Code" autocomplete="off" autocapitalize="characters"><button class="btn" data-a="join">Rejoindre</button></label>
  <div class="row"><button class="btn sp" data-a="solo">Seul</button><button class="ico btn" data-a="book" aria-label="Règles">${svg('book')}</button><button class="ico btn" data-a="snd" aria-label="Son">${svg(A.on ? 'sound' : 'mute')}</button></div></div></section>`;
  const q = new URLSearchParams(location.search).get('p'); if (q) $('#cd').value = N.cleanCode(q);
  lenses();
}
function showcase() {
  const s = newGame({ seed: 41, cavers: ['leader', 'plongeur', 'grimpeur', 'garde'] }); let k = 0;
  for (let i = 0; i < 400 && k < 26; i++) { const L = legal(s), e = L.find(l => l.a === 'place') ? L.filter(l => l.a === 'place')[i % L.filter(l => l.a === 'place').length] : L.filter(l => l.a === 'explore')[i % 2] || L.filter(l => l.a === 'explore')[0] || (i % 3 ? L.filter(l => l.a === 'move')[i % 3] : null) || L.find(l => l.a === 'end') || L[0]; if (e.a === 'place') k++; apply(s, e); s.cavers.forEach(c => { c.hp = c.max; }); if (s.phase !== 'play') break; }
  s.gas = true; S.clear(); S.sync(s, 0); const c = s.cavers[0]; S.fit(s); S.nudge(.3, .3, 11);
}
const named = () => { me = ($('#nm')?.value || '').trim(); if (!me) { $('#nm').focus(); toast('Écris ton prénom d’abord'); return false; } localStorage.gr_name = me; return true; };
async function enter(c, opt = {}) {
  if (busyOpen) return; busyOpen = true; A.start(); landscape(); if (c !== 'LOCAL') toast('Connexion…');
  try {
    const base = { v: 1, name: me || 'Moi' }; if (opt.host) Object.assign(base, { host: true, diff: 'normal', cfg: null, picks: {}, ev: null }); if (opt.resume) base.resume = true;
    code = c; gid = null; cfg = null; room = await N.open(c, base, changed, e => { console.warn(e); toast('Connexion perdue, nouvel essai…'); });
    if (c === 'LOCAL' && !room.docs.moi.host) await room.put({ host: true, diff: 'normal', picks: {} });
    localStorage.gr_room = c; if (c !== 'LOCAL') history.replaceState(null, '', '?p=' + c); $('#toast').classList.remove('on'); changed(room);
  } catch (e) { console.warn(e); toast(e.message === 'vide' ? 'Aucune partie avec ce code' : 'Connexion impossible. Vérifie ton réseau.'); if (e.message === 'vide') delete localStorage.gr_room; room = null; }
  busyOpen = false;
}
async function leave(wipe) { const r = room; room = null; G = V = null; gid = null; Q = []; if (wipe) { delete localStorage.gr_room; history.replaceState(null, '', location.pathname); } r && r.leave(false); close(); home(); }
async function landscape() { if (window.Capacitor) return; if (matchMedia('(pointer:coarse)').matches) try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch {} }

/* ---- salon ---- */
const host = () => Object.entries(room.docs).filter(([, d]) => d.host).sort((a, b) => a[0] < b[0] ? -1 : 1)[0] || [];
function picks() { const o = {}; for (const [u, d] of Object.entries(room.docs)) for (const [id, t] of Object.entries(d.picks || {})) if (t && (!o[id] || t < o[id].t || (t === o[id].t && u < o[id].u))) o[id] = { u, t }; return o; }
function changed(r) {
  if (!room && r) room = r; if (r !== room) return; const [, h] = host(); if (!h) return;
  if (h.cfg && h.cfg.gid) { if (h.cfg.gid !== gid) start(h.cfg); else merge(); } else if (scr !== 'lobby' || !over.classList.contains('on')) lobby();
}
/* joueurs à gauche, cartes des personnages à faire défiler à droite. L'écran est construit une fois puis mis à jour, pour garder la carte affichée. */
/* pile de cartes sur une seule diagonale : le doigt entraîne la pile, un ressort amorti la pose. Tout passe par des transformations (aucun défilement natif) pour rester fluide. */
let at = 0, vit = 0, aim = 0, grab = null, raf = 0, last = 0, moved = 0; const DIAG = .38; // décalage en x pour 1 en y
const still = () => !grab && Math.abs(at - aim) < .002 && Math.abs(vit) < .02;
function lay() {
  const C = document.querySelectorAll('.pcard'), near = Math.round(aim), ready = !grab && Math.abs(at - aim) < .08; if (!C.length) return; const h = C[0].offsetHeight - 16;
  C.forEach((c, i) => {
    const t = i - at, k = Math.min(2.4, Math.max(0, -t)), n = Math.max(0, t), y = n * h - k * 10, see = t > -3.2 && t < 3.2; // les voisines sont préparées à l'avance
    if (see) { c.style.transform = `translate3d(${(y * DIAG).toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(1 - k * .012).toFixed(4)})`; c.lastElementChild.style.opacity = Math.min(.72, Math.min(1, n) * .45 + Math.min(1, k) * .42 + Math.max(0, k - 1) * .16).toFixed(3); }
    if (c._see !== see) c.style.visibility = (c._see = see) ? '' : 'hidden';
    const on = i === near && ready; if (c.classList.contains('on') !== on && (on || ready)) { c.classList.toggle('on', on); if (on) { document.querySelectorAll('.pcard.z').forEach(o => o !== c && o.classList.remove('z')); c.classList.add('z'); } }
  });
}
function step(now) {
  const deck = $('.deck'); raf = 0; if (!deck) return; let dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now;
  if (grab) { const p = at; at += (grab.to - at) * (1 - Math.exp(-dt * 38)); vit += ((at - p) / dt - vit) * .35; }
  else for (; dt > 0; dt -= .004) { const q = Math.min(dt, .004), w = 13; vit += (w * w * (aim - at) - 2 * w * .92 * vit) * q; at += vit * q; }
  if (still()) { at = aim; vit = 0; } lay(); deck.classList.toggle('mv', !still()); if (!still()) raf = requestAnimationFrame(step);
}
const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
const toCard = i => { aim = Math.max(0, Math.min(ids.length - 1, i)); go(); };
function hold(deck) {
  const end = e => { if (!grab || e.pointerId !== grab.id) return; const g = grab; grab = null; if (g.on) { moved = performance.now(); const r = Math.round(g.to + Math.max(-1, Math.min(1, vit * .16))); toCard(e.type === 'pointercancel' ? Math.round(at) : r); } else go(); };
  deck.addEventListener('pointerdown', e => { if (!grab) grab = { id: e.pointerId, x: e.clientX, y: e.clientY, from: at, to: at, on: false, u: deck.clientHeight * .55 }; });
  deck.addEventListener('pointermove', e => {
    if (!grab || e.pointerId !== grab.id) return; const d = (grab.y - e.clientY + (grab.x - e.clientX) * DIAG) / (1 + DIAG * DIAG);
    if (!grab.on) { if (Math.abs(d) < 7) return; grab.on = true; grab.from += d / grab.u; grab.x = e.clientX; grab.y = e.clientY; grab.from = at; deck.setPointerCapture(e.pointerId); go(); return; }
    let to = grab.from + d / grab.u; const m = ids.length - 1; if (to < 0) to *= .3; if (to > m) to = m + (to - m) * .3; grab.to = to; go();
  });
  deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
  deck.addEventListener('click', e => { if (performance.now() - moved < 90) { e.stopPropagation(); e.preventDefault(); } }, true);
  let w = 0; deck.addEventListener('wheel', e => { e.preventDefault(); if (performance.now() - w < 170 || Math.abs(e.deltaY) < 4) return; w = performance.now(); toCard(aim + Math.sign(e.deltaY)); }, { passive: false });
}
function lobby() {
  const fresh = scr !== 'lobby' || !document.querySelector('.deck'); scr = 'lobby'; document.body.className = 'inmenu'; tgs.innerHTML = '';
  const [hu, h] = host(), mine = hu === room.uid, P = picks(), n = Object.keys(P).length, me = room.uid;
  if (fresh) {
    app.innerHTML = `<section class="lobby"><div class="col"><header><button class="ico glass" data-a="leave" aria-label="Retour">${svg('back')}</button>${room.local ? '<h2>L’équipe</h2>' : `<div class="rcode glass">${code}<button class="btn" data-a="share" aria-label="Inviter">${svg('share')}<span>Inviter</span></button></div>`}</header>
    <div class="players"></div><div class="seg"></div><button class="btn main" data-a="start"></button></div>
    <div class="deck">${ids.map(id => `<article class="pcard" data-card="${id}" data-a="see" data-id="${id}">${sheet(id, null, `<button class="btn" data-a="pick" data-id="${id}"></button>`)}<i class="shade"></i></article>`).join('')}</div></section>`;
    const deck = $('.deck'); deck.querySelectorAll('img').forEach(i => i.decode && i.decode().catch(() => {})); hold(deck); grab = null; vit = 0; at = aim; lay();
  }
  $('.players').innerHTML = Object.entries(room.docs).sort((a, b) => (b[0] === me) - (a[0] === me) || (a[0] < b[0] ? -1 : 1)).map(([u, d]) => { const l = ids.filter(id => P[id] && P[id].u === u); return `<div class="player glass ${room.online(u) ? '' : 'off'}"><h3>${esc(d.name)}</h3><div class="mine">${l.map(id => `<button data-a="see" data-id="${id}" style="--c:${WHO[id].c}">${portrait(id)}<span>${WHO[id].n}</span></button>`).join('')}</div></div>`; }).join('');
  for (const c of document.querySelectorAll('.pcard')) { const id = c.dataset.card, p = P[id], own = p && p.u === me, b = c.querySelector('[data-a=pick]'); c.classList.toggle('own', !!own); c.classList.toggle('oth', !!p && !own); b.disabled = !!p && !own; b.classList.toggle('main', !p); b.textContent = own ? 'Retirer' : p ? 'Pris par ' + (room.docs[p.u]?.name || '…') : 'Sélectionner'; }
  const seg = $('.seg'); seg.inert = !mine; seg.innerHTML = Object.entries(DIFF).map(([k, v]) => `<button data-a="diff" data-id="${k}" class="${h.diff === k ? 'on' : ''}">${v}</button>`).join('');
  const go = $('[data-a=start]'); go.disabled = !(mine && n >= 4 && n <= 6); go.textContent = n < 4 ? `Encore ${4 - n} spéléo${n < 3 ? 's' : ''}` : n > 6 ? 'Six spéléos au plus' : mine ? `Descendre à ${n}` : 'En attente de ' + h.name;
}
function launch() {
  const P = picks(), list = Object.keys(P); for (let i = list.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[list[i], list[j]] = [list[j], list[i]]; }
  const owners = {}; list.forEach(id => owners[id] = P[id].u);
  room.put({ cfg: { gid: Date.now().toString(36), seed: crypto.getRandomValues(new Int32Array(1))[0], diff: host()[1].diff, cavers: list, owners } }); changed(room);
}

/* ---- partie : événements ---- */
function start(c) {
  cfg = c; gid = c.gid; done = []; Q = []; playing = false; mode = pl = null; takeover = false; log = []; scr = 'game'; document.body.className = ''; close();
  G = newGame(c); V = G; S.clear(); S.wander(false); S.insets(70, Math.min(276, innerWidth * .34)); S.sync(G, G.turn); S.focus(0, 0, 11); app.innerHTML = '<div class="hud"></div>'; const had = events().length; merge(had > 0); if (!had) { A.sfx.turn(); say(`${WHO[cur(G).id].n} ouvre la marche`); } hud(); S.focus(cur(G).x, cur(G).y, 10.3);
}
function events() { const L = []; for (const [uid, d] of Object.entries(room.docs)) if (d.ev && d.ev.gid === gid) for (const j of d.ev.l) { const o = JSON.parse(j); L.push({ n: o.n, uid, own: !o.tk, e: o.e, k: uid + j }); } return sortEvents(L); }
function merge(silent) {
  const L = events(); let i = 0; while (i < done.length && L[i] && L[i].k === done[i]) i++;
  if (i < done.length) { G = newGame(cfg); done = []; Q = []; silent = true; i = 0; } // un événement s'est glissé avant : on rejoue tout
  if (i === L.length) { if (scr === 'game' && !playing) hud(); return; }
  for (; i < L.length; i++) { const fx = []; apply(G, L[i].e, silent ? null : fx); done.push(L[i].k); Q.push(...fx); }
  if (silent) { V = G; S.sync(G, active()); if (G.phase === 'end') finish(); hud(); } else play();
}
const active = () => G.phase === 'play' ? cur(G).i : -1;
const owner = c => cfg.owners[c.id], mineNow = () => G.phase === 'play' && (owner(cur(G)) === room.uid || takeover), pname = c => room.docs[owner(c)]?.name || '';
function act(e) {
  if (playing || !mineNow()) return; const { a, d, x, y, who, i, r } = e, o = JSON.parse(JSON.stringify({ a, d, x, y, who, i, r })), ev = events(), n = ev.length ? ev[ev.length - 1].n + 1 : 1, c = cur(G);
  if (!legal(G).some(l => l.a === a)) return; A.sfx.tap(); A.buzz(8); mode = null; pl = null;
  const mineEv = room.docs[room.uid].ev, l = mineEv && mineEv.gid === gid ? mineEv.l.slice() : []; l.push(JSON.stringify(owner(c) === room.uid ? { n, e: o } : { n, tk: 1, e: o }));
  if (['repel', 'rope', 'heal', 'dig', 'blast', 'lead', 'hide'].includes(a)) S.pose(c.id);
  room.put({ ev: { gid, l } }); if (!room.local) merge();
}

/* ---- effets, un par un ---- */
const cn = (s, i) => WHO[s.cavers[i].id].n, fe = (s, i) => WHO[s.cavers[i].id].f ? 'e' : '';
function say(t) { log.push(t); log = log.slice(-3); }
function layer(h) { const d = document.createElement('div'); d.className = 'fxl'; d.innerHTML = h; d.onclick = () => hurry && hurry(); document.body.append(d); return d; }
async function play() {
  if (playing) return; playing = true; hud(); const g0 = gid;
  while (Q.length && gid === g0 && room) {
    const f = Q.shift(), fast = Q.length > 60; V = f.s; const c = f.who !== undefined ? f.s.cavers[f.who] : null; S.sync(V, V.phase === 'play' ? cur(V).i : -1);
    let ms = 0, el = null;
    switch (f.t) {
      case 'tile': S.setGhost(null); S.drop(f.x, f.y); S.focus(f.x, f.y); { const t = V.tiles[f.x + ',' + f.y]; say(t.type === 'exit' ? 'La sortie !' : `${cn(V, f.who)} découvre : ${TILE[t.type][0]}`); if (t.type === 'exit') { S.flash(f.x, f.y, 0xffe0a0); A.sfx.win(); } else A.sfx.stone(); } ms = 620; break;
      case 'move': A.sfx.step(); S.focus(c.x, c.y); ms = 330; break;
      case 'dice': A.sfx.dice(); say(`${cn(V, f.who)} · ${WHY[f.why]} : ${f.v}${f.bonus ? ' + 1' : ''}, ${f.ok ? 'réussi' : 'raté'}`); el = layer(`<div class="dice ${f.ok ? 'ok' : 'ko'}"><div class="d glass">${die(f.v)}</div><p>${cn(V, f.who)} · ${WHY[f.why]}${f.bonus ? ' (+1)' : ''}</p></div>`); setTimeout(() => f.ok ? A.sfx.good() : A.sfx.bad(), 560); ms = 1350; break;
      case 'card': { const x2 = f.k.endsWith('2'), k = x2 ? f.k.slice(0, -1) : f.k, d = CARD[k], u = ART.url('card-' + k); A.sfx.card(); A.buzz([30, 40, 60]); S.fit(V); say(`Danger : ${d[0]}${x2 ? ' ×2' : ''}`); el = layer(`<div class="hcard glass" style="--c:${TINT[d[1]] || '#ffd58a'}">${u ? `<img src="${u}" alt="">` : svg(d[1], 1.4)}<h2>${d[0]}${x2 ? ' <b>×2</b>' : ''}</h2><p>${d[2]}</p></div>`); if (k === 'tremor') { S.rumble(3); A.sfx.rumble(); } document.body.classList.toggle('dark', k === 'out' || V.out); ms = 2300; break; }
      case 'hurt': A.sfx.hurt(); A.buzz(90); S.focus(c.x, c.y); S.flash(c.x, c.y, 0xff3a2a); S.rumble(1.2); say(c.hp ? `${cn(V, f.who)} perd ${f.n} (${HURT[f.why]})` : `${cn(V, f.who)} tombe, inconscient${fe(V, f.who)}`); el = document.createElement('div'); el.className = 'hurtv'; document.body.append(el); ms = 850; break;
      case 'guard': say(`${cn(V, f.who)} est protégé${fe(V, f.who)} par le garde du corps`); ms = 500; break;
      case 'heal': A.sfx.good(); S.flash(c.x, c.y, 0x8fffc0); say(`${cn(V, f.by)} soigne ${f.by === f.who ? 'ses plaies' : cn(V, f.who)}`); ms = 600; break;
      case 'dig': A.sfx.stone(); say('Éboulis dégagé'); ms = 500; break; case 'rope': A.sfx.good(); say('Corde posée'); ms = 500; break;
      case 'hide': say(`${cn(V, f.who)} est bien caché${fe(V, f.who)}`); ms = 400; break; case 'repel': A.sfx.horror(); S.flash(f.x, f.y, 0xff6050); say('L’horreur est repoussée'); ms = 700; break;
      case 'dive': case 'surface': A.sfx.water(); say(f.t === 'dive' ? 'Le plongeur disparaît sous l’eau' : 'Le plongeur refait surface'); S.focus(c.x, c.y); ms = 600; break;
      case 'blast': A.sfx.boom(); A.buzz(200); S.rumble(4); S.flash(f.x + DX[f.d] / 2, f.y + DY[f.d] / 2, 0xffb060); say('Paroi ouverte à la dynamite'); ms = 900; break;
      case 'lead': say(`${cn(V, f.by)} donne un ordre à ${cn(V, f.who)}`); S.focus(c.x, c.y); ms = 450; break;
      case 'flood': A.sfx.water(); ms = 1100; break; case 'gas': A.sfx.gas(); ms = 1300; break;
      case 'cavein': A.sfx.rumble(); S.rumble(3); f.hit.forEach(h => S.flash(h.x, h.y, 0xd9b98a)); say(`Éboulement sur le ${f.v} : ${f.hit.length || 'aucune'} tuile${f.hit.length > 1 ? 's' : ''}`); el = layer(`<div class="dice"><div class="d glass">${die(f.v)}</div><p>${f.hit.length ? f.hit.length + (f.hit.length > 1 ? ' tuiles s’effondrent' : ' tuile s’effondre') : 'Rien ne s’effondre'}</p></div>`); ms = 1500; break;
      case 'horrors': S.fit(V); ms = 400; break; case 'horrorNew': A.sfx.horror(); S.focus(f.x, f.y); S.flash(f.x, f.y, 0xff2a1a); say('Une horreur sort de sa tanière'); ms = 1300; break;
      case 'horrorMove': S.focus(f.x, f.y); ms = 520; break; case 'horrorGone': say('Une horreur perd la trace'); ms = 300; break;
      case 'dead': A.sfx.horror(); A.buzz(300); say(`${cn(V, f.who)} disparaît dans le noir`); ms = 1000; break; case 'discard': say(`${TILE[f.tile.type][0]} défaussée`); ms = 300; break;
      case 'turn': takeover = false; S.focus(c.x, c.y, 10.3); if (owner(c) === room.uid) { A.sfx.turn(); A.buzz([20, 50, 20]); } ms = 380; break;
      case 'end': ms = 300; break;
    }
    hud(); if (ms) await wait(fast ? ms * .25 : ms); el && el.remove();
  }
  if (gid !== g0 || !room) { playing = false; return; }
  playing = false; V = G; S.sync(G, active()); hud(); if (G.phase === 'end') finish();
}
function finish() {
  const [t, d] = MEDAL[G.result.medal]; G.result.medal === 'defaite' ? A.sfx.lose() : A.sfx.win(); S.fit(G); S.wander(true); tgs.innerHTML = '';
  open(`<div class="modal glass end"><h2 class="${G.result.medal}">${t}</h2><p>${d}</p><div class="fam">${G.cavers.map(c => `<span class="${!c.dead && tileOf(G, c).type === 'exit' ? '' : 'lost'}" style="--c:${WHO[c.id].c}">${portrait(c.id)}</span>`).join('')}</div><div class="row">${host()[0] === room.uid ? '<button class="btn main" data-a="again">Nouvelle équipe</button>' : ''}<button class="btn" data-a="quit">Quitter</button></div></div>`, false);
}

/* ---- interface de partie ---- */
const ring = c => { const n = c.max, g = n > 3 ? 5 : 8, L = 144.5, a = L / n - g; return `<svg class="ring" viewBox="0 0 50 50"><g fill="none" stroke-width="3.2" stroke-linecap="round">${Array.from({ length: n }, (_, i) => `<circle cx="25" cy="25" r="23" stroke="${i < c.hp ? WHO[c.id].c : 'rgba(150,180,200,.22)'}" stroke-dasharray="${a} ${L - a}" stroke-dashoffset="${-(L / n) * i - g / 2}"/>`).join('')}</g></svg>`; };
const DOCK = ['run', 'sprint', 'heal', 'rope', 'hide', 'dive', 'blast', 'lead', 'redraw'];
function hud() {
  const H = $('.hud'); if (!H || !V || scr !== 'game') return; const s = V, c = s.phase === 'play' ? cur(s) : null, left = s.deck.length, L = !playing && G.phase === 'play' ? legal(G) : [], mine = !playing && mineNow(), w = c && WHO[c.id];
  const card = s.card && !s.out ? CARD[s.card.replace(/2$/, '')] : null, stack = s.stack.length + (s.held ? 1 : 0);
  let dock = '';
  if (c && s.pend && mine && !playing) dock = placing();
  else if (c) {
    const by = {}; L.forEach(l => (by[l.a] ||= []).push(l)); const ap = `<span class="ap">${'<i></i>'.repeat(Math.max(0, s.ap))}${'<i class="u"></i>'.repeat(Math.max(0, 2 + (s.exerted ? 1 : 0) - s.ap - (s.lead ? 1 + (s.exerted ? 1 : 0) : 0)))}</span>`;
    dock = `<div class="dock glass lens" style="--c:${w.c}"><div class="who"><h3>${w.n}</h3><span class="sp"></span>${ap}</div>${mine ? `${s.free ? `<p class="sub">Encore ${s.free} pas</p>` : c.dive ? '<p class="sub">Choisis où remonter</p>' : ''}<div class="acts">${DOCK.filter(a => by[a]).map(a => `<button class="act ${mode === a ? 'on' : ''}" data-a="do" data-id="${a}">${svg(ACT[a][1])}${a === 'heal' && c.id === 'medecin' ? 'Soigner' : ACT[a][0]}${pips(Math.min(...by[a].map(l => l.cost)))}</button>`).join('')}${by.exert ? `<button class="act sp1" data-a="do" data-id="exert">${svg('exert')}Effort</button>` : ''}</div>${by.end ? `<button class="btn ${L.some(l => l.cost > 0 || l.a === 'move') ? '' : 'main'}" data-a="do" data-id="end">${s.lead ? 'Rendre la main' : 'Fin du tour'}</button>` : ''}` : `<p class="sub">${playing ? '…' : esc(pname(c)) + (room.online(owner(c)) ? ' réfléchit' : ' est absent')}</p>${!playing && !room.online(owner(c)) ? '<button class="btn" data-a="take">Jouer à sa place</button>' : ''}`}</div>`;
  }
  H.innerHTML = `<div class="rail">${s.cavers.map(k => { const st = k.dead ? 'skull' : k.dive ? 'dive' : !k.hp ? 'heal' : k.hidden ? 'hide' : k.i === s.first ? '1' : ''; return `<button class="chip ${c && c.i === k.i ? 'now' : ''} ${!k.hp ? 'ko' : ''} ${k.dead ? 'dead' : ''}" style="--c:${WHO[k.id].c}" data-a="who" data-id="${k.i}" aria-label="${WHO[k.id].n}, ${k.hp} sur ${k.max}">${ring(k)}${portrait(k.id)}${st ? `<u>${st === '1' ? '1' : svg(st, 2.2)}</u>` : ''}</button>`; }).join('')}</div>
  <div class="top glass lens"><span class="t ${left < 5 ? 'low' : ''}">${svg('lamp', 2)}${left}</span><div class="lampbar"><i style="width:${left / s.total * 100}%"></i></div><span>${svg('tiles', 2)}${stack}</span></div>
  ${card ? `<button class="hz glass" data-a="card" style="color:${TINT[card[1]]}">${svg(card[1], 2)}${card[0]}</button>` : ''}
  <div class="tr"><button class="ico glass" data-a="fit" aria-label="Voir toute la grotte">${svg('target')}</button><button class="ico glass" data-a="menu" aria-label="Menu">${svg('menu')}</button></div>
  <div class="log">${log.map(l => `<p>${esc(l)}</p>`).join('')}</div>${dock}`;
  targets(mine ? L : []); lenses();
}
function placing() {
  const p = G.pend, o = p.opts; if (!pl || pl.seq !== G.seq) { const i = o.findIndex(q => q.rots.length); pl = { seq: G.seq, i, k: 0 }; }
  const q = o[pl.i], t = q.tile, r = q.rots[pl.k % q.rots.length]; pl.r = r;
  S.setGhost({ ...t, x: p.x, y: p.y, o: [0, 1, 2, 3].map(d => t.base[(d - r + 4) % 4]), a: ['ledge', 'slide'].includes(t.type) ? p.d : undefined }); S.focus(p.x, p.y);
  return `<div class="place glass lens"><div class="tpick">${o.map((q, i) => tileCard(q.tile, i === pl.i ? r : q.rots[0] || 0, 132, i === pl.i ? 'sel' : '', q.rots.length ? `data-a="opt" data-id="${i}"` : 'style="opacity:.3"')).join('')}</div><div><h3 style="font-size:25px">${TILE[t.type][0]}</h3><p style="font-size:13px;color:#c0d3df;margin-top:4px;line-height:1.3">${TILE[t.type][2]}</p></div>
  <div class="row" style="width:100%">${legal(G).some(l => l.a === 'redraw') ? `<button class="btn" data-a="redraw" aria-label="Piocher une autre tuile" style="padding:0 13px">${svg('tiles')}${G.redraws}</button>` : ''}${q.rots.length > 1 ? `<button class="btn" data-a="rot" aria-label="Tourner" style="padding:0 15px">${svg('rotate')}</button>` : ''}<button class="btn main sp" data-a="put">${p.go ? 'Entrer' : 'Poser'}</button></div></div>`;
}
let TG = [];
function targets(L) {
  if (!G.pend || playing) S.setGhost(null); else if (!mineNow()) { const o = G.pend.opts.find(o => o.rots.length), t = o.tile, r = o.rots[0]; S.setGhost({ ...t, x: G.pend.x, y: G.pend.y, o: [0, 1, 2, 3].map(d => t.base[(d - r + 4) % 4]), a: ['ledge', 'slide'].includes(t.type) ? G.pend.d : undefined }); }
  const by = {}; for (const l of L) if (l.x !== undefined && l.a !== 'place' && (mode === 'blast' ? l.a === 'blast' : l.a !== 'blast')) (by[l.x + ',' + l.y] ||= []).push(l);
  TG = Object.entries(by).map(([k, a]) => { const [x, y] = k.split(',').map(Number); return { x, y, a }; });
  S.setSlots(TG.map(t => ({ x: t.x, y: t.y, tile: !!G.tiles[t.x + ',' + t.y] })));
  const key = JSON.stringify([TG, G.seq]); if (tgs.dataset.k !== key) { tgs.dataset.k = key; tgs.innerHTML = TG.map(t => `<div class="tgw">${t.a.map(l => `<button class="tg ${['blast', 'repel'].includes(l.a) ? 'warn' : ''}" data-a="go" data-e='${JSON.stringify(l)}' aria-label="${ACT[l.a][0]}">${svg(ACT[l.a][1], 2)}${pips(l.cost)}</button>`).join('')}</div>`).join(''); }
  frame();
}
function frame() { [...tgs.children].forEach((e, i) => { const t = TG[i]; if (!t) return; const o = cur(V), k = o && Math.abs(t.x - o.x) + Math.abs(t.y - o.y) === 1 ? .14 : 0, [x, y] = S.project(t.x + (t.x - (o ? o.x : 0)) * k, t.y + (t.y - (o ? o.y : 0)) * k), w = t.a.length * 51 - 5; e.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${Math.max(88, Math.min(innerHeight - 32, y)).toFixed(1)}px)`; }); }
function chooser(a) { const L = legal(G).filter(l => l.a === a); if (L.length === 1) return act(L[0]); open(`<div class="modal who2 glass">${L.map(l => `<button data-a="go" data-e='${JSON.stringify(l)}' style="--c:${WHO[G.cavers[l.who].id].c}">${portrait(G.cavers[l.who].id)}${cn(G, l.who)}</button>`).join('')}</div>`); }
function info(t) { const [n, , d] = TILE[t.type], x = [t.flooded && 'Inondée.', t.rubble && 'Bloquée par un éboulis.', t.rope && 'Une corde est en place.', t.type === 'gas' && V.gas && 'Le gaz est là, maintenant.'].filter(Boolean).join(' '); open(`<div class="modal glass tcard">${tileCard({ n: t.n + 300, type: t.type, sh: t.sh, base: t.o, dice: t.dice }, 0, 200)}<div><h2>${n}</h2><p>${d}</p>${x ? `<p style="color:var(--lamp);margin-top:8px;font-weight:620">${x}</p>` : ''}</div></div>`); }
let tab = 'tour';
function book() {
  const li = (...k) => `<div class="li">${k.map(([a, n]) => `<span>${svg(ACT[a][1])}${ACT[a][0]} ${pips(n)}</span>`).join('')}</div>`;
  const B = { tour: `<div class="steps"><div><h3>Le but</h3>Trouver la sortie, cachée dans les six dernières tuiles, et y amener tout le monde avant la dernière lampe. Aucun abandonné : or. Un : argent. Deux : bronze. Trois : c’est perdu.</div><div><h3>Ton tour</h3>Deux points d’action.${li(['reveal', 1], ['explore', 1], ['move', 1], ['run', 2], ['heal', 2], ['swim', 2], ['squeeze', 2], ['dig', 2], ['rope', 2], ['hide', 2])}</div><div><h3>Effort</h3>Un troisième point, puis un jet à la fin du tour. Raté : une blessure.</div><div><h3>Jet de dé</h3>4 ou plus : réussi. Il en faut un pour la corde et pour se cacher.</div><div><h3>Fin de manche</h3>Les horreurs avancent d’une tuile vers la proie la plus proche, puis une carte Danger tombe. Chaque carte est une lampe de moins.</div><div><h3>À terre</h3>Sans point de vie, tu es inconscient. Un autre doit venir te soigner.</div></div>`,
    tuiles: `<div class="tgrid">${Object.entries(TILE).map(([k, [n, q, d]]) => `<div class="ti">${tileCard(demo(k))}<div><h3>${n}<small>×${q}</small></h3><p>${d}</p></div></div>`).join('')}</div>`,
    dangers: `<div class="tgrid">${Object.values(CARD).map(([n, i, d]) => `<div class="ti"><i style="color:${TINT[i] || '#ffd58a'}">${svg(i)}</i><div><h3>${n}</h3><p>${d}</p></div></div>`).join('')}</div>`,
    icones: `<div class="tgrid">${[['rope', 'Corde', 'Rend une crevasse ou un toboggan franchissable, pour toujours. Six en tout.'], ['dynamite', 'Dynamite', 'Une paroi ouverte par l’ingénieur. Trois en tout.'], ['cave', 'Éboulis', 'Jeton plein : tuile bloquée. Il faut la dégager.'], ['water', 'Eau', 'Jeton plein : inondée. Il faut nager.'], ['gas', 'Gaz', 'Jeton plein : le gaz est actif jusqu’au prochain danger.'], ['lamp', 'Lampes', 'Manches restantes avant le noir complet.'], ['tiles', 'Pioche', 'Tuiles restantes, sortie comprise.']].map(([i, n, d]) => `<div class="ti"><i style="color:${TINT[i] || '#ffd58a'}">${svg(i)}</i><div><h3>${n}</h3><p>${d}</p></div></div>`).join('')}</div>` };
  open(`<div class="modal glass book"><div class="seg">${[['tour', 'Règles'], ['tuiles', 'Tuiles'], ['dangers', 'Dangers'], ['icones', 'Icônes']].map(([k, n]) => `<button data-a="tab" data-id="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="in">${B[tab]}</div></div>`);
}

/* ---- commandes ---- */
const DO = {
  enter() { const t = $('.title'); if (!t || t.classList.contains('bye')) return; A.sfx.tap(); t.classList.add('bye'); setTimeout(home, 420); },
  close, full: landscape, snd(b) { A.toggle(); b.innerHTML = svg(A.on ? 'sound' : 'mute'); }, snd2() { A.toggle(); DO.menu(); },
  create() { if (named()) enter(N.newCode(), { host: true }); }, join() { const c = N.cleanCode($('#cd').value); if (c.length !== 6) return toast('Le code a six caractères'); if (named()) enter(c); },
  solo() { me = $('#nm').value.trim() || me; enter('LOCAL', { host: true }); }, resume() { me = $('#nm').value.trim() || me; enter(localStorage.gr_room, { resume: true }); },
  book, tab(b) { tab = b.dataset.id; book(); }, leave() { leave(true); }, quit() { leave(true); }, pause() { leave(false); },
  async share() { const url = location.origin + location.pathname + '?p=' + code; try { await navigator.share({ title: NAME, text: `Rejoins l’expédition : ${code}`, url }); } catch { try { await navigator.clipboard.writeText(url); toast('Lien copié'); } catch { toast(url); } } },
  see(b) { if (b.classList.contains('on')) return; toCard(ids.indexOf(b.dataset.id)); A.sfx.tap(); },
  pick(b) { const sel = b.dataset.id; const P = { ...(room.docs[room.uid].picks || {}) }; P[sel] = P[sel] ? 0 : Date.now(); A.sfx.good(); room.put({ picks: P }); lobby(); },
  diff(b) { room.put({ diff: b.dataset.id }); lobby(); }, start: launch,
  again() { close(); room.put({ cfg: null, ev: null }); gid = null; G = V = null; S.wander(true); showcase(); lobby(); },
  who(b) { const c = V.cavers[b.dataset.id]; S.focus(c.x, c.y); open(`<div class="modal sheetm">${sheet(c.id, c)}</div>`); }, card() { const [n, i, d] = CARD[V.card.replace(/2$/, '')]; open(`<div class="modal glass tcard"><div style="color:${TINT[i]};font-size:58px">${svg(i, 1.4)}</div><div><h2>${n}</h2><p>${d}</p></div></div>`); },
  fit() { S.fit(V); }, take() { takeover = true; hud(); },
  menu() { open(`<div class="modal glass menu">${room.local ? '' : `<button class="btn" data-a="share">${svg('share')}Inviter · ${code}</button>`}<button class="btn" data-a="book">${svg('book')}Règles</button><button class="btn" data-a="snd2">${svg(A.on ? 'sound' : 'mute')}Son ${A.on ? 'activé' : 'coupé'}</button><button class="btn" data-a="pause">${svg('back')}Accueil</button></div>`); },
  do(b) { const a = b.dataset.id; if (a === 'blast') { mode = mode === 'blast' ? null : 'blast'; hud(); return; } if (a === 'heal' || a === 'lead') return chooser(a); act({ a }); },
  go(b) { close(); act(JSON.parse(b.dataset.e)); }, opt(b) { pl.i = +b.dataset.id; pl.k = 0; A.sfx.tap(); hud(); }, rot() { pl.k++; A.sfx.tap(); hud(); }, put() { act({ a: 'place', i: pl.i, r: pl.r }); }, redraw() { act({ a: 'redraw' }); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { const f = DO[b.dataset.a]; f && f(b); } else if (e.target === over && !over.dataset.lock) close(); });
document.addEventListener('pointerdown', () => A.start(), { once: true });
/* léger relief de la fiche animée : suit le doigt ou l'inclinaison du téléphone. La mesure est filtrée deux fois, puis suivie à chaque image. */
const REL = { to: [0, 0], mid: [0, 0], at: [0, 0], out: [9, 9], t: 0, run: 0 };
function relief(now) {
  const L = document.querySelectorAll('.live'); if (!L.length) { REL.run = 0; return; }
  const dt = Math.min(.05, (now - REL.t) / 1000), k = 1 - Math.exp(-dt / .22); REL.t = now; let go = false;
  for (const i of [0, 1]) { REL.mid[i] += (REL.to[i] - REL.mid[i]) * k; REL.at[i] += (REL.mid[i] - REL.at[i]) * k; if (Math.abs(REL.to[i] - REL.at[i]) > .002) go = true; }
  if (!document.querySelector('.deck.mv') && (Math.abs(REL.at[0] - REL.out[0]) > .003 || Math.abs(REL.at[1] - REL.out[1]) > .003)) { REL.out = [...REL.at]; for (const e of L) if (!e.closest('.pcard:not(.on)')) { e.style.setProperty('--px', REL.at[0].toFixed(4)); e.style.setProperty('--py', REL.at[1].toFixed(4)); } }
  if (go) requestAnimationFrame(relief); else REL.run = 0;
}
const tilt = (x, y) => { REL.to = [Math.tanh(x), Math.tanh(y)]; if (!REL.run) { REL.run = 1; REL.t = performance.now(); requestAnimationFrame(relief); } };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') tilt(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });
/* l'inclinaison est lue par la direction de la pesanteur, dans le sens de l'écran : beta et gamma sautent quand le téléphone est tenu couché */
let flat = null; const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
addEventListener('deviceorientation', e => {
  if (e.beta == null || !document.querySelector('.live')) { flat = null; return; }
  const r = Math.PI / 180, b = e.beta * r, g = e.gamma * r, o = (screen.orientation ? screen.orientation.angle : window.orientation || 0) * r;
  const X = Math.cos(b) * Math.sin(g), Y = -Math.sin(b), Z = Math.cos(b) * Math.cos(g), sx = X * Math.cos(o) - Y * Math.sin(o), sy = X * Math.sin(o) + Y * Math.cos(o);
  const now = [Math.asin(Math.max(-1, Math.min(1, sx))), Math.atan2(-sy, Z)]; flat ||= [...now];
  const d = now.map((v, i) => { const q = wrap(v - flat[i]); flat[i] += q * .006; return q; });
  tilt(d[0] / .42, d[1] / .42);   // environ 24 degrés pour la course utile
});
/* bouton retour de l'appli Android : vrai = le jeu s'en est occupé */
window.grBack = () => { if (over.classList.contains('on')) { if (!over.dataset.lock) close(); return true; } if (scr === 'title') return false; if (scr === 'home') { title(); return true; } scr === 'lobby' ? DO.leave() : DO.menu(); return true; };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !over.dataset.lock) close(); if (e.key === 'Enter' && e.target.id === 'cd') DO.join(); });
addEventListener('resize', () => { if (scr === 'game') { S.insets(70, Math.min(276, innerWidth * .34)); hud(); } else lenses(); });
function tapTile(x, y) { if (scr !== 'game' || !V || over.classList.contains('on')) return; const t = V.tiles[x + ',' + y]; if (t) info(t); }

S.init($('#gl'), { frame, tap: tapTile });
title(); ART.load().then(() => { if (Object.keys(ART.img).length && scr === 'home') home(); }); document.fonts.ready.then(lenses);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
fetch('version.json', { cache: 'no-store' }).then(r => r.json()).then(j => { if (j.v > APPV && Date.now() - (localStorage.gr_upd | 0) * 1000 > 3e5) { localStorage.gr_upd = Date.now() / 1000 | 0; navigator.serviceWorker?.getRegistration().then(r => r && r.update()).finally(() => setTimeout(() => location.reload(), 1200)); } }).catch(() => {});
window.__t = { get G() { return G; }, legal: () => legal(G), get busy() { return playing; }, act, S, get room() { return room; } };
