/* node test/balance.mjs [parties] : un robot raisonnable (explore, soigne, court vers la sortie) mesure la difficulté. */
import { newGame, apply, legal, cur, distances, tileOf, CAVERS, DX, DY } from '../engine.js';
const N = process.argv[2] | 0 || 60, ids = Object.keys(CAVERS);
for (const diff of ['normal', 'avance', 'expert']) {
  const r = {}; let ex = 0, left = 0;
  for (let g = 0; g < N; g++) {
    const s = newGame({ seed: g * 977 + 3, diff, cavers: ids.map((x, i) => [x, Math.imul(g * 31 + i * 17 + 7, 2654435761) >>> 0]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(a => a[0]) });
    for (let i = 0; s.phase === 'play' && i < 3000; i++) {
      const L = legal(s), c = cur(s), by = a => L.filter(l => l.a === a), exit = Object.values(s.tiles).find(t => t.type === 'exit'); let e;
      if (s.pend) { const free = l => { const t = s.pend.opts[l.i].tile; let n = 0; for (let d = 0; d < 4; d++) if (t.base[(d - l.r + 4) % 4] && !s.tiles[(s.pend.x + DX[d]) + ',' + (s.pend.y + DY[d])]) n++; return n + (t.type === 'plain' ? .5 : 0); }; e = by('place').sort((a, b) => free(b) - free(a))[0]; }
      else if (c.dive) e = L[0];
      else {
        const goal = {}; if (exit) goal[exit.x + ',' + exit.y] = 1; else for (const t of Object.values(s.tiles)) for (let d = 0; d < 4; d++) if (t.o[d] && !s.tiles[(t.x + DX[d]) + ',' + (t.y + DY[d])] && !(t.a !== undefined && !t.rope)) goal[t.x + ',' + t.y] = 1;
        const down = s.cavers.find(o => !o.dead && !o.hp && !o.dive), D0 = distances(s, tileOf(s, c)); if (down && !exit && D0[down.x + ',' + down.y] <= 3) { for (const k in goal) delete goal[k]; goal[down.x + ',' + down.y] = 1; }
        const score = t => { const D = distances(s, t); return Math.min(99, ...Object.keys(goal).map(k => D[k] ?? 99)); };
        const here = score(tileOf(s, c)), mv = [...by('move'), ...by('swim'), ...by('squeeze')].map(l => [l, score(s.tiles[l.x + ',' + l.y])]).sort((a, b) => a[1] - b[1])[0];
        const heal = by('heal').find(l => !s.cavers[l.who].hp) || (c.hp < 2 && by('heal').find(l => l.who === c.i));
        const risky = ['horror', 'cave', 'gas'].includes(tileOf(s, c).type);
        if (exit && here === 0 && !heal) e = by('end')[0];
        else e = heal || by('repel')[0] || (!exit && s.ap === 1 && !s.free && by('reveal')[0]) || (!exit && by('explore')[0]) || (here > 2 && s.ap >= 2 && !s.free && by('run')[0]) || (mv && mv[1] < here && mv[0]) || by('rope')[0] || (s.ap && by('dig')[0]) || (risky && mv && s.ap && mv[0]) || by('end')[0];
      }
      if (!e || !apply(s, e)) break;
    }
    r[s.result?.medal] = (r[s.result?.medal] || 0) + 1; if (Object.values(s.tiles).some(t => t.type === 'exit')) ex++; left += s.deck.length;
  }
  console.log(diff, r, 'sortie trouvée', ex + '/' + N);
}
