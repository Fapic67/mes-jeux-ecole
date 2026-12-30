/* node test/engine.test.mjs : règles précises puis parties simulées au hasard. */
import assert from 'node:assert/strict';
import { newGame, apply, legal, cur, CAVERS, DECK, linked, tileOf } from '../engine.js';
const T = (s, x, y, type, o, more = {}) => (s.tiles[x + ',' + y] = { n: 90, type, x, y, r: 0, o, ...more });
const mk = (cavers, more = {}) => newGame({ seed: 7, cavers, ...more });
const X = [1, 1, 1, 1];
const team = ['medecin', 'leader', 'grimpeur', 'plongeur'];

{ // composition
  const s = mk(team); assert.equal(s.stack.length, 65);
  assert(s.stack.slice(-6).some(t => t.type === 'exit'));
  const n = {}; s.stack.forEach(t => n[t.type] = (n[t.type] || 0) + 1);
  assert.deepEqual(n, { plain: 16, flood: 8, gas: 8, cave: 12, horror: 8, squeeze: 3, ledge: 3, slide: 3, rough: 3, exit: 1 });
  for (const k of [4, 5, 6]) for (const d of ['normal', 'avance', 'expert']) assert.equal(mk(Object.keys(CAVERS).slice(0, k), { diff: d }).deck.length, DECK[k][d]);
}
{ // coûts : inondation, rétrécissement, exceptions
  const s = mk(team); T(s, 1, 0, 'flood', X, { flooded: true }); T(s, -1, 0, 'squeeze', X); T(s, 0, 1, 'cave', X, { rubble: true, dice: [1, 2] });
  const acts = () => legal(s).filter(l => ['move', 'swim', 'squeeze', 'dig'].includes(l.a)).map(l => l.a + l.cost).sort();
  assert.deepEqual(acts(), ['dig2', 'squeeze2', 'swim2']);
  s.turn = 2; assert.deepEqual(acts(), ['dig2', 'move1', 'move1', 'swim2']); // grimpeur
  s.turn = 3; assert.deepEqual(acts(), ['dig2', 'move1', 'squeeze2']); // plongeur
}
{ // corniche : pas de traversée sans corde ; chute : pas de remontée
  const s = mk(team); T(s, 1, 0, 'ledge', [0, 1, 0, 1], { a: 1 }); T(s, 2, 0, 'plain', X);
  assert(apply(s, { a: 'move', d: 1 })); assert(!legal(s).some(l => l.a === 'move' && l.d === 1)); assert(legal(s).some(l => l.a === 'move' && l.d === 3));
  tileOf(s, cur(s)).rope = true; assert(legal(s).some(l => l.a === 'move' && l.d === 1));
  const z = mk(team); T(z, 1, 0, 'slide', [0, 1, 0, 1], { a: 1 }); T(z, 2, 0, 'plain', X); z.ap = 9;
  apply(z, { a: 'move', d: 1 }); apply(z, { a: 'move', d: 1 }); apply(z, { a: 'move', d: 3 });
  assert(!legal(z).some(l => l.a === 'move' && l.d === 3));
}
{ // garde du corps, gaz, sortie
  const s = mk(['garde', 'medecin', 'leader', 'plongeur']); s.gas = true; T(s, 1, 0, 'gas', X);
  s.turn = 1; apply(s, { a: 'move', d: 1 }); assert.equal(s.cavers[1].hp, 1);
  s.cavers[0].x = 1; s.turn = 2; s.ap = 2; apply(s, { a: 'move', d: 1 }); assert.equal(s.cavers[2].hp, 3); assert.equal(s.cavers[0].hp, 5);
}
{ // diriger : une action à 1, puis le tour revient au leader
  const s = mk(['leader', 'medecin', 'garde', 'plongeur']); T(s, 1, 0, 'plain', X);
  assert(apply(s, { a: 'lead', who: 1 })); assert.equal(cur(s).id, 'medecin'); assert(apply(s, { a: 'move', d: 1 }));
  assert.equal(cur(s).id, 'leader'); assert.equal(s.ap, 1); assert(!legal(s).some(l => l.a === 'lead'));
}
{ // plonger termine le tour ; remonter est la seule action du suivant
  const s = mk(['plongeur', 'medecin', 'garde', 'leader']); tileOf(s, s.cavers[0]).type = 'flood';
  assert(apply(s, { a: 'dive' })); assert.equal(s.turn, 1); assert(s.cavers[0].dive);
  s.turn = 0; assert(legal(s).every(l => l.a === 'surface'));
}
{ // l'horreur met à terre, sauf l'éclaireur ; fin quand tout le monde est dehors
  const s = mk(['garde', 'eclaireur', 'leader', 'plongeur']); T(s, 1, 0, 'plain', X); s.horrors.push({ id: 1, x: 1, y: 0 });
  apply(s, { a: 'move', d: 1 }); assert.equal(s.cavers[0].hp, 0); assert.equal(s.turn, 1);
  apply(s, { a: 'move', d: 1 }); assert.equal(s.cavers[1].hp, 3);
  const z = mk(team); T(z, 1, 0, 'exit', X); z.cavers.slice(1).forEach(c => c.x = 1); apply(z, { a: 'move', d: 1 }); assert.equal(z.phase, 'end'); assert.equal(z.result.medal, 'or');
}
// parties simulées
const pr = process.argv[2] | 0 || 600, st = {}; let ev = 0, exits = 0;
const ids = Object.keys(CAVERS);
for (let g = 0; g < pr; g++) {
  const n = 4 + g % 3, cv = ids.slice().sort(() => Math.random() - .5).slice(0, n), cfg = { seed: g * 7919 + 1, cavers: cv, diff: ['normal', 'avance', 'expert'][g % 9 / 3 | 0] };
  const s = newGame(cfg), log = []; let i = 0;
  while (s.phase === 'play' && i++ < 4000) {
    const L = legal(s); assert(L.length, 'aucune action possible');
    let P = L.filter(l => l.a !== 'end' && l.a !== 'hide' && l.a !== 'exert' && l.a !== 'blast'); 
    const ex = P.filter(l => l.a === 'explore' || l.a === 'heal' || l.a === 'place'); if (ex.length && Math.random() < .8) P = ex;
    const e = P.length && Math.random() < .95 ? P[Math.random() * P.length | 0] : L[Math.random() * L.length | 0];
    const { a, d, x, y, who, r } = e, E = JSON.parse(JSON.stringify({ a, d, x, y, who, i: e.i, r })); log.push(E); assert(apply(s, E, []));
    for (const c of s.cavers) { assert(c.hp >= 0 && c.hp <= c.max); assert(c.dead || tileOf(s, c)); }
    assert(s.horrors.length <= 3 && s.ropes >= 0);
  }
  assert.equal(s.phase, 'end'); ev += log.length; st[s.result.medal] = (st[s.result.medal] || 0) + 1; if (Object.values(s.tiles).some(t => t.type === 'exit')) exits++;
  const z = newGame(cfg); for (const e of log) assert(apply(z, e)); assert.deepEqual(JSON.stringify(z), JSON.stringify(s)); // rejoué à l'identique
}
console.log('ok', pr, 'parties,', Math.round(ev / pr), 'actions par partie, sortie trouvée', exits, st);
