/* Moteur de règles : pur et déterministe (aucun accès à l'écran ni au réseau).
   État = newGame(config) puis apply(état, événement). Même graine + mêmes événements = même partie sur tous les téléphones.
   Directions : 0 nord, 1 est, 2 sud, 3 ouest. */

export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const opp = d => (d + 2) % 4;
const K = (x, y) => x + ',' + y;

/* Rang = numéro de la fiche : à égalité de distance, l'horreur vise le rang le plus bas. */
export const CAVERS = {
  plongeur:  { rank: 1, hp: 3 },
  eclaireur: { rank: 2, hp: 3 },
  geologue:  { rank: 3, hp: 3 },
  ingenieur: { rank: 4, hp: 3 },
  grimpeur:  { rank: 5, hp: 3 },
  medecin:   { rank: 6, hp: 3 },
  garde:     { rank: 7, hp: 5 },
  leader:    { rank: 8, hp: 3 },
};
export const DECK = { 4: { normal: 22, avance: 20, expert: 18 }, 5: { normal: 19, avance: 17, expert: 15 }, 6: { normal: 17, avance: 15, expert: 13 } };

/* Le livret donne le nombre de tuiles par type, pas leur forme : les formes ci-dessous sont un choix de cette version.
   X = 4 ouvertures, T = 3, I = couloir droit, L = coude, U = cul-de-sac. */
const SH = { X: [1, 1, 1, 1], T: [1, 1, 0, 1], I: [1, 0, 1, 0], L: [1, 1, 0, 0], U: [0, 0, 1, 0] };
const TILES = [
  ['plain', 'XXXTTTTTTIIILLLL'],
  ['flood', 'XTTTIILL'],
  ['gas', 'XTTTILLL'],
  ['cave', 'XXTTTTTIILLL'],
  ['horror', 'TTTLLIUU'],
  ['squeeze', 'III'],
  ['ledge', 'III'],
  ['slide', 'III'],
  ['rough', 'XTL'],
];
/* Le livret ne détaille pas la répartition des 30 cartes : choix de cette version. */
const HAZ = ['tremor', 'flood', 'gas', 'cavein', 'horror'];
function hazardCards(diff) {
  const n = diff === 'normal' ? [5, 5, 5, 5, 5] : diff === 'avance' ? [4, 4, 4, 4, 4] : [3, 3, 3, 3, 4];
  const out = [];
  HAZ.forEach((h, i) => { for (let k = 0; k < n[i]; k++) out.push(h); });
  if (diff !== 'normal') HAZ.forEach(h => out.push(h + '2'));
  return out;
}

/* ---- hasard ---- */
function rnd(s) {
  s.rng = (s.rng + 0x6D2B79F5) | 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const d6 = s => 1 + Math.floor(rnd(s) * 6);
function shuffle(s, a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---- mise en place ---- */
export function newGame({ seed, diff = 'normal', cavers, extra = 0 }) {
  const s = {
    rng: seed | 0, diff, phase: 'play', round: 1, first: 0, turn: 0, seq: 0,
    tiles: {}, blasts: {}, horrors: [], hid: 0, gas: false, out: false, result: null,
    stack: [], held: null, deck: [], card: null, ropes: 6, blastLeft: 3, redraws: 3,
    pend: null, lead: null, ap: 2, free: 0, exerted: false, led: false, hidThis: false,
    cavers: cavers.map((id, i) => ({ id, i, hp: CAVERS[id].hp, max: CAVERS[id].hp, x: 0, y: 0, lv: 'b', hidden: false, streak: 0, dive: false, dead: false })),
  };
  let n = 0;
  const pile = [];
  for (const [type, shapes] of TILES) [...shapes].forEach((sh, k) => {
    const t = { n: ++n, type, sh, base: SH[sh] };
    if (type === 'cave') t.dice = [1 + (k % 3) * 2, 2 + (k % 3) * 2];
    pile.push(t);
  });
  shuffle(s, pile);
  const last = shuffle(s, pile.splice(-5).concat({ n: 65, type: 'exit', sh: 'X', base: SH.X }));
  s.stack = pile.concat(last); // on pioche au début du tableau
  s.tiles['0,0'] = { n: 0, type: 'start', x: 0, y: 0, o: [1, 1, 1, 1], r: 0 };
  s.deck = shuffle(s, hazardCards(diff)).slice(0, DECK[cavers.length][diff] + extra);
  s.total = s.deck.length;
  if (cavers.includes('geologue')) s.held = s.stack.shift();
  return s;
}

/* ---- géographie ---- */
const at = (s, x, y) => s.tiles[K(x, y)];
export const tileOf = (s, c) => at(s, c.x, c.y);
export function edge(x, y, d) { // clé commune aux deux tuiles d'un même côté
  if (d === 0) return K(x, y - 1) + '|v'; if (d === 2) return K(x, y) + '|v';
  if (d === 3) return K(x - 1, y) + '|h'; return K(x, y) + '|h';
}
const isOpen = (s, t, d) => !!(t.o[d] || s.blasts[edge(t.x, t.y, d)]);
export function linked(s, t, d) { // tuile voisine reliée, sinon null
  const u = at(s, t.x + DX[d], t.y + DY[d]);
  if (!u) return null;
  return s.blasts[edge(t.x, t.y, d)] || (t.o[d] && u.o[opp(d)]) ? u : null;
}
function canLeave(t, c, d) { // corniche et chute sans corde
  if (t.rope) return true;
  if (t.type === 'ledge') return !((d === t.a && c.lv !== 'f') || (d === opp(t.a) && c.lv !== 'b'));
  if (t.type === 'slide') return !(d === opp(t.a) && c.lv !== 'b');
  return true;
}
const frontier = s => Object.values(s.tiles).some(t => [0, 1, 2, 3].some(d => isOpen(s, t, d) && !at(s, t.x + DX[d], t.y + DY[d])));
export function distances(s, from) { // pas d'horreur : seuls les murs arrêtent
  const D = { [K(from.x, from.y)]: 0 }, q = [at(s, from.x, from.y)];
  while (q.length) {
    const t = q.shift();
    for (let d = 0; d < 4; d++) { const u = linked(s, t, d); if (u && !(K(u.x, u.y) in D)) { D[K(u.x, u.y)] = D[K(t.x, t.y)] + 1; q.push(u); } }
  }
  return D;
}

/* ---- qui joue ---- */
export const cur = s => s.cavers[s.lead ? s.lead.who : s.turn];
const has = (s, id) => s.cavers.find(c => c.id === id);
const awake = c => !c.dead && c.hp > 0;

/* ---- effets visibles (animations et journal) ---- */
let FX = null;
const fx = (s, t, o = {}) => { if (FX) FX.push({ t, ...o, s: structuredClone(s) }); };

function check(s, c, why) {
  const v = d6(s), bonus = c.id === 'leader' && c.hp > 0 ? 1 : 0, ok = v + bonus >= 4;
  fx(s, 'dice', { v, bonus, ok, who: c.i, why });
  return ok;
}
function hurt(s, c, n, why) {
  if (!awake(c) || c.dive) return;
  if (tileOf(s, c).type === 'exit') return;
  if (why !== 'horror' && why !== 'exert' && why !== 'rough') {
    if (c.id !== 'garde' && s.cavers.some(g => g.id === 'garde' && awake(g) && g.x === c.x && g.y === c.y)) { fx(s, 'guard', { who: c.i }); return; }
  }
  if (why === 'flood' && c.id === 'plongeur') return;
  if (why === 'cavein' && c.id === 'ingenieur') n = 1;
  if (why === 'horror') { if (c.id === 'eclaireur') return; n = c.hp; }
  c.hp = Math.max(0, c.hp - n);
  if (!c.hp) c.hidden = false;
  fx(s, 'hurt', { who: c.i, n, why });
}
function enter(s, c, u, d) {
  c.x = u.x; c.y = u.y;
  c.lv = u.a === undefined ? 'b' : (opp(d) === u.a ? 'f' : 'b');
  fx(s, 'move', { who: c.i });
  if (u.type === 'rough' && !check(s, c, 'rough')) hurt(s, c, 1, 'rough');
  if (u.type === 'gas' && s.gas) hurt(s, c, 2, 'gas');
  if (s.horrors.some(h => h.x === c.x && h.y === c.y)) hurt(s, c, 99, 'horror');
}

/* ---- pose des tuiles ---- */
const rot = (b, r) => [0, 1, 2, 3].map(d => b[(d - r + 4) % 4]);
export function rotations(s, tile, x, y, d) { // orientations permises quand on arrive par la direction d
  const out = [];
  for (let r = 0; r < 4; r++) {
    const o = rot(tile.base, r);
    if (!o[opp(d)] && !s.blasts[edge(x, y, opp(d))]) continue;
    if ((tile.type === 'ledge' || tile.type === 'slide') && r !== d) continue; // la flèche s'éloigne de l'explorateur
    if (tile.sh === 'X' && r) continue;
    if (tile.sh === 'I' && out.length && out.some(q => (q - r) % 2 === 0)) continue;
    if (tile.type !== 'exit') {
      s.tiles[K(x, y)] = { ...tile, x, y, o };
      const ok = frontier(s) || Object.values(s.tiles).some(t => t.type === 'exit');
      delete s.tiles[K(x, y)];
      if (!ok) continue;
    }
    out.push(r);
  }
  return out;
}
function setPend(s, p) {
  const c = s.cavers[p.who], x = c.x + DX[p.d], y = c.y + DY[p.d];
  p.x = x; p.y = y;
  const geo = c.id === 'geologue';
  for (;;) {
    const opts = [];
    if (geo && s.held) opts.push(s.held);
    let drawn = p.tile || s.stack.shift() || (!geo && s.held ? s.held : null);
    if (drawn === s.held && !geo) s.held = null;
    p.tile = drawn;
    if (drawn) opts.push(drawn);
    p.opts = opts.map(t => ({ tile: t, rots: rotations(s, t, x, y, p.d) }));
    if (p.opts.some(o => o.rots.length)) break;
    if (!drawn) return false;
    p.tile = null; // tuile qui fermerait la grotte : défaussée
    fx(s, 'discard', { tile: drawn });
    if (!s.stack.length && !s.held) return false;
  }
  s.pend = p;
  return true;
}

/* ---- actions possibles pour l'explorateur actif ---- */
export function legal(s) {
  if (s.phase !== 'play') return [];
  const c = cur(s), L = [], led = !!s.lead;
  if (s.pend) {
    s.pend.opts.forEach((o, i) => o.rots.forEach(r => L.push({ a: 'place', i, r })));
    if (c.id === 'eclaireur' && s.redraws > 0 && !s.pend.re && s.stack.length && s.pend.tile.type !== 'exit') L.push({ a: 'redraw' });
    return L;
  }
  if (c.dive) {
    for (const t of Object.values(s.tiles)) if (t.type === 'flood') L.push({ a: 'surface', x: t.x, y: t.y, cost: 2 });
    return L;
  }
  const t = tileOf(s, c), ap = s.ap;
  const add = (a, cost, o) => { if (ap >= cost) L.push({ a, cost, ...o }); };
  for (let d = 0; d < 4; d++) {
    if (!canLeave(t, c, d)) continue;
    const x = t.x + DX[d], y = t.y + DY[d], u = at(s, x, y);
    if (!u) {
      if (isOpen(s, t, d) && (s.stack.length || s.held)) { add('reveal', 1, { d, x, y }); add('explore', 1, { d, x, y }); }
      continue;
    }
    if (!linked(s, t, d)) continue;
    const o = { d, x, y };
    if (u.rubble && c.id !== 'grimpeur') continue;
    if (u.flooded && c.id !== 'plongeur') { add('swim', 2, o); continue; }
    if (u.type === 'squeeze' && c.id !== 'grimpeur') { add('squeeze', 2, o); continue; }
    if (s.free > 0) L.push({ a: 'move', cost: 0, ...o }); else add('move', 1, o);
  }
  const canMove = [0, 1, 2, 3].some(d => { const u = canLeave(t, c, d) && linked(s, t, d); return u && (c.id === 'grimpeur' || (!u.rubble && u.type !== 'squeeze')) && (c.id === 'plongeur' || !u.flooded); });
  if (canMove && !s.free) { add('run', 2); if (c.id === 'medecin') add('sprint', 1); }
  for (const o of s.cavers) if (!o.dead && !o.dive && o.x === c.x && o.y === c.y && o.hp < o.max) {
    if (c.id === 'medecin' && o !== c) add('heal', 1, { who: o.i }); else add('heal', 2, { who: o.i });
  }
  const dig = c.id === 'geologue' ? 1 : 2;
  if (t.rubble) add('dig', dig, { x: t.x, y: t.y });
  for (let d = 0; d < 4; d++) {
    const u = c.id === 'geologue' ? at(s, t.x + DX[d], t.y + DY[d]) : linked(s, t, d);
    if (u && u.rubble) add('dig', dig, { x: u.x, y: u.y });
  }
  if ((t.type === 'ledge' || t.type === 'slide') && !t.rope && s.ropes > 0) add('rope', c.id === 'grimpeur' ? 1 : 2);
  if (!c.hidden && t.type !== 'exit') add('hide', 2);
  if (c.id === 'garde') for (let d = 0; d < 4; d++) { const h = s.horrors.find(h => h.x === t.x + DX[d] && h.y === t.y + DY[d]); if (h) add('repel', 1, { x: h.x, y: h.y }); }
  if (c.id === 'plongeur' && t.type === 'flood') add('dive', 2);
  if (c.id === 'ingenieur' && s.blastLeft > 0) for (let d = 0; d < 4; d++) {
    const x = t.x + DX[d], y = t.y + DY[d], u = at(s, x, y);
    if (s.blasts[edge(t.x, t.y, d)]) continue;
    if (u ? !linked(s, t, d) : !t.o[d]) add('blast', 2, { d, x, y });
  }
  if (c.id === 'leader' && !led && !s.led) for (const o of s.cavers) if (o !== c && awake(o) && !o.dive) add('lead', 1, { who: o.i });
  if (!led && !s.exerted) L.push({ a: 'exert', cost: 0 });
  L.push({ a: 'end', cost: 0 });
  return L;
}
const same = (a, b) => ['a', 'd', 'x', 'y', 'who', 'i', 'r'].every(k => a[k] === undefined || b[k] === undefined ? a[k] === b[k] || k === 'x' || k === 'y' : a[k] === b[k]);

/* ---- appliquer un événement ; renvoie false s'il n'est pas permis ---- */
export function apply(s, e, sink) {
  const m = legal(s).find(l => same(l, e));
  if (!m) return false;
  FX = sink || null;
  s.seq++;
  const c = cur(s), t = c.dive ? null : tileOf(s, c);
  if (!['move', 'place', 'redraw', 'exert', 'end'].includes(m.a)) s.free = 0;
  if (m.a === 'move' && m.cost === 0) s.free--;
  s.ap -= m.cost || 0;
  switch (m.a) {
    case 'reveal': case 'explore':
      if (!setPend(s, { who: c.i, d: m.d, go: m.a === 'explore' })) s.ap += 1;
      else fx(s, 'draw', { who: c.i });
      break;
    case 'redraw':
      s.redraws--; { const p = s.pend; fx(s, 'discard', { tile: p.tile }); s.pend = null; setPend(s, { who: p.who, d: p.d, go: p.go, re: true }); fx(s, 'draw', { who: c.i }); }
      break;
    case 'place': {
      const p = s.pend, o = p.opts[m.i], tile = o.tile;
      if (c.id === 'geologue') { if (s.held && tile.n === s.held.n) s.held = p.tile || null; }
      s.pend = null;
      const n = { n: tile.n, type: tile.type, sh: tile.sh, x: p.x, y: p.y, r: m.r, o: rot(tile.base, m.r) };
      if (tile.dice) n.dice = tile.dice;
      if (tile.type === 'ledge' || tile.type === 'slide') n.a = p.d;
      s.tiles[K(p.x, p.y)] = n;
      fx(s, 'tile', { x: p.x, y: p.y, who: c.i });
      if (p.go) enter(s, c, n, p.d);
      break;
    }
    case 'move': case 'swim': case 'squeeze': enter(s, c, at(s, m.x, m.y), m.d); break;
    case 'run': s.free = 3; break;
    case 'sprint': s.free = 2; break;
    case 'heal': { const o = s.cavers[m.who]; o.hp++; fx(s, 'heal', { who: o.i, by: c.i }); break; }
    case 'dig': at(s, m.x, m.y).rubble = false; fx(s, 'dig', { x: m.x, y: m.y, who: c.i }); break;
    case 'rope': if (c.id === 'grimpeur' || check(s, c, 'rope')) { t.rope = true; s.ropes--; fx(s, 'rope', { x: t.x, y: t.y, who: c.i }); } break;
    case 'hide': s.hidThis = true; if (c.streak >= 2) { c.hidden = true; } else c.hidden = check(s, c, 'hide'); if (c.hidden) fx(s, 'hide', { who: c.i }); break;
    case 'repel': s.horrors = s.horrors.filter(h => h !== s.horrors.find(h => h.x === m.x && h.y === m.y)); fx(s, 'repel', { x: m.x, y: m.y, who: c.i }); break;
    case 'dive': c.dive = true; s.ap = 0; fx(s, 'dive', { who: c.i }); break;
    case 'surface': c.dive = false; s.ap = 0; c.x = m.x; c.y = m.y; c.lv = 'b'; fx(s, 'surface', { who: c.i }); if (s.horrors.some(h => h.x === c.x && h.y === c.y)) hurt(s, c, 99, 'horror'); break;
    case 'blast': s.blastLeft--; s.blasts[edge(t.x, t.y, m.d)] = true; fx(s, 'blast', { x: t.x, y: t.y, d: m.d, who: c.i }); cavein(s); break;
    case 'lead': s.led = true; s.lead = { by: c.i, who: m.who, ap: s.ap, free: s.free }; s.ap = 1; s.free = 0; fx(s, 'lead', { who: m.who, by: c.i }); FX = null; return true;
    case 'exert': s.exerted = true; s.ap++; break;
    case 'end': if (s.lead) backToLeader(s); else endTurn(s); FX = null; return true;
  }
  if (over(s)) { FX = null; return true; }
  if (s.lead) { const w = s.cavers[s.lead.who]; if (!awake(w) || (s.ap <= 0 && !s.free && !s.pend)) backToLeader(s); }
  const a = s.cavers[s.turn];
  if (!s.lead && (!awake(a) || m.a === 'surface' || m.a === 'dive')) endTurn(s);
  FX = null;
  return true;
}
function backToLeader(s) { s.ap = s.lead.ap; s.free = 0; s.pend = null; s.lead = null; if (!awake(s.cavers[s.turn])) endTurn(s); }

function endTurn(s) {
  const c = s.cavers[s.turn];
  if (s.exerted && awake(c) && !check(s, c, 'exert')) hurt(s, c, 1, 'exert');
  c.streak = s.hidThis ? c.streak + 1 : 0;
  if (over(s)) return;
  const n = s.cavers.length;
  for (;;) {
    s.turn = (s.turn + 1) % n;
    if (s.turn === s.first) { endRound(s); if (s.phase !== 'play') return; if (!awake(s.cavers[s.turn])) continue; break; }
    if (awake(s.cavers[s.turn])) break;
  }
  startTurn(s);
}
function startTurn(s) { s.ap = 2; s.free = 0; s.exerted = false; s.led = false; s.hidThis = false; s.lead = null; s.pend = null; fx(s, 'turn', { who: s.turn }); }

/* ---- fin de manche : horreurs, danger, lampe ---- */
function endRound(s) {
  if (s.horrors.length) { fx(s, 'horrors'); moveHorrors(s); if (over(s)) return; }
  hazard(s);
  if (over(s)) return;
  for (const c of s.cavers) c.hidden = false;
  s.round++;
  s.first = (s.first + 1) % s.cavers.length;
  s.turn = s.first;
}
function victim(s, from) { // explorateur visé le plus proche, à 7 pas au plus
  const D = distances(s, from); let best = null;
  for (const c of s.cavers) {
    if (!awake(c) || c.hidden || c.dive || c.id === 'eclaireur' || tileOf(s, c).type === 'exit') continue;
    const d = D[K(c.x, c.y)];
    if (d === undefined || d > 7) continue;
    if (!best || d < best.d || (d === best.d && CAVERS[c.id].rank < CAVERS[best.c.id].rank)) best = { c, d };
  }
  return best;
}
function strike(s, h) { for (const c of s.cavers) if (awake(c) && !c.dive && c.x === h.x && c.y === h.y) hurt(s, c, 99, 'horror'); }
function moveHorrors(s) {
  for (const h of [...s.horrors]) {
    const v = victim(s, h);
    if (!v) { s.horrors = s.horrors.filter(x => x.id !== h.id); fx(s, 'horrorGone', { x: h.x, y: h.y }); continue; }
    if (v.d > 0) {
      const D = distances(s, v.c), t = at(s, h.x, h.y);
      for (let d = 0; d < 4; d++) { const u = linked(s, t, d); if (u && D[K(u.x, u.y)] === v.d - 1) { h.x = u.x; h.y = u.y; break; } }
      fx(s, 'horrorMove', { id: h.id, x: h.x, y: h.y });
    }
    strike(s, h);
  }
}
function spawn(s) {
  if (s.horrors.length >= 3) return;
  let best = null;
  for (const t of Object.values(s.tiles)) {
    if (t.type !== 'horror' || s.horrors.some(h => h.x === t.x && h.y === t.y)) continue;
    const v = victim(s, t); if (v && (!best || v.d < best.d)) best = { t, d: v.d };
  }
  if (!best) return;
  const h = { id: ++s.hid, x: best.t.x, y: best.t.y };
  s.horrors.push(h); fx(s, 'horrorNew', { id: h.id, x: h.x, y: h.y }); strike(s, h);
}
function cavein(s) {
  const v = d6(s), hit = [];
  for (const t of Object.values(s.tiles)) if (t.type === 'cave' && !t.rubble && t.dice.includes(v)) { t.rubble = true; hit.push(t); }
  fx(s, 'cavein', { v, hit: hit.map(t => ({ x: t.x, y: t.y })) });
  for (const c of s.cavers) if (awake(c) && !c.dive && hit.includes(tileOf(s, c))) hurt(s, c, 3, 'cavein');
}
function hazard(s) {
  s.gas = false;
  if (!s.deck.length) {
    if (!s.out) { s.out = true; s.card = 'out'; fx(s, 'card', { k: 'out' }); }
    for (const c of s.cavers) if (!c.dead && (c.dive || tileOf(s, c).type !== 'exit')) if (!check(s, c, 'out')) { c.dead = true; c.dive = false; c.hp = 0; fx(s, 'dead', { who: c.i }); }
    return;
  }
  const k = s.deck.shift(), x2 = k.endsWith('2'), b = x2 ? k.slice(0, -1) : k, n = x2 ? 2 : 1;
  s.card = k;
  fx(s, 'card', { k });
  if (b === 'horror') { for (let i = 0; i < n; i++) moveHorrors(s); for (let i = 0; i < n; i++) spawn(s); return; }
  for (let i = 0; i < n; i++) {
    if (b === 'tremor') { for (const c of s.cavers) if (awake(c) && !c.dive && tileOf(s, c).type !== 'exit' && !check(s, c, 'tremor')) hurt(s, c, 1, 'tremor'); }
    if (b === 'flood') { for (const t of Object.values(s.tiles)) if (t.type === 'flood') t.flooded = true; fx(s, 'flood'); for (const c of s.cavers) if (!c.dive && tileOf(s, c).type === 'flood') hurt(s, c, 1, 'flood'); }
    if (b === 'gas') { s.gas = true; fx(s, 'gas'); for (const c of s.cavers) if (!c.dive && tileOf(s, c).type === 'gas') hurt(s, c, 2, 'gas'); }
    if (b === 'cavein') cavein(s);
  }
}
/* Fin : tous les survivants dehors, ou plus personne de conscient. */
function over(s) {
  if (s.phase === 'end') return true;
  const live = s.cavers.filter(c => !c.dead), out = c => !c.dive && tileOf(s, c).type === 'exit';
  if (live.length && !live.every(out) && live.some(awake)) return false;
  const left = s.cavers.filter(c => c.dead || !out(c)).length;
  s.phase = 'end'; s.pend = null; s.lead = null;
  s.result = { left, medal: left === 0 ? 'or' : left === 1 ? 'argent' : left === 2 ? 'bronze' : 'defaite' };
  fx(s, 'end', { result: s.result });
  return true;
}

/* Rejoue une liste d'événements [{n, uid, own, e}] venue de plusieurs téléphones : ordre stable, coups non permis ignorés. */
export function sortEvents(list) { return list.sort((a, b) => a.n - b.n || (b.own ? 1 : 0) - (a.own ? 1 : 0) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0)); }
