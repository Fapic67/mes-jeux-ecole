/* Forme et peinture des tuiles, en 2D (choix de l'utilisateur) : la même image sert au plateau et aux vignettes.
   Images : art/floor-<type>.webp et art/wall.webp (textures carrées raccordables) remplacent la roche dessinée ici. */
import { DX, DY, opp } from './engine.js';
import { ART } from './art.js';

const fr = Math.fround;
function hash(x, y) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function noise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash(X, Y), b = hash(X + 1, Y), c = hash(X, Y + 1), d = hash(X + 1, Y + 1);
  return fr(a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
}
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 9, y * 2.1 + 3) * .29 + noise(x * 4.3 + 5, y * 4.3 + 7) * .16;
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };

/* distance signée au sol praticable : < 0 = sol, > 0 = roche. u,v dans [-1,1], (wx,wz) = position monde pour que le bruit se raccorde */
export function sdf(t, u, v, wx, wz) {
  const thin = t.type === 'squeeze', W = thin ? .15 : .4, n = t.o[0] + t.o[1] + t.o[2] + t.o[3];
  const R = thin ? .13 : t.type === 'exit' || t.type === 'start' ? .74 : n === 1 ? .62 : .5;
  let d = Math.hypot(u, v) - R;
  for (let k = 0; k < 4; k++) if (t.o[k]) {
    const al = u * DX[k] + v * DY[k], pe = Math.abs(u * DY[k] - v * DX[k]);
    const w = thin ? W + (.4 - W) * ss(.55, 1, al) : W;
    d = smin(d, al > 0 ? pe - w : Math.hypot(al, pe) - w, .18);
  }
  return d + (fbm(wx * 1.9 + 40, wz * 1.9 + 11) - .5) * (thin ? .22 : .42);
}
export function height(t, u, v, wx, wz, sd = sdf(t, u, v, wx, wz)) {
  const f = fbm(wx * 1.3 + 3, wz * 1.3 + 8);
  let h = ss(-.02, .3, sd) * (.34 + f * .42) + (fbm(wx * 5, wz * 5) - .5) * (sd > 0 ? .16 : .05);
  const fl = 1 - ss(-.12, .1, sd);
  if (fl > 0) {
    if (t.type === 'flood') h -= .16 * fl * (1 - ss(.35, .75, Math.hypot(u, v)));
    if (t.type === 'rough') h += fl * Math.pow(noise(wx * 7, wz * 7), 3) * .6 * (1 - ss(.6, .95, Math.max(Math.abs(u), Math.abs(v))));
    if (t.a !== undefined) {
      const s = u * DX[t.a] + v * DY[t.a] + (noise(wx * 4, wz * 4) - .5) * .12;
      if (t.type === 'ledge') h -= .75 * (1 - ss(.07, .17, Math.abs(s)));
      if (t.type === 'slide') h += .34 * ss(-.95, -.05, s) * (1 - ss(-.04, .22, s));
    }
  }
  return h;
}
const FLOOR = { plain: [58, 84, 108], start: [74, 100, 122], flood: [44, 92, 122], gas: [62, 98, 78], cave: [92, 86, 82], horror: [70, 44, 58], squeeze: [54, 76, 100], ledge: [60, 84, 106], slide: [64, 86, 106], rough: [80, 76, 104], exit: [150, 160, 150] };
const GLOW = { gas: [96, 200, 90], horror: [190, 34, 40], exit: [255, 226, 160], cave: [120, 104, 84] };

/* Tuile peinte vue de dessus, lumière comprise. Une image art/tile-<type>-<forme>.webp la remplace entièrement (dessinée flèche/ouverture vers le haut, forme X T I L U). */
export function paint(t, px) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), full = ART.img['tile-' + t.type + '-' + t.sh];
  if (full) { g.translate(px / 2, px / 2); g.rotate((t.r || 0) * Math.PI / 2); g.drawImage(full, -px / 2, -px / 2, px, px); g.setTransform(1, 0, 0, 1, 0, 0); if (t.flooded) { g.fillStyle = 'rgba(40,160,220,.4)'; g.fillRect(0, 0, px, px); } return c; }
  const im = g.createImageData(px, px), D = im.data, X = (t.x || 0) * 2, Z = (t.y || 0) * 2, H = new Float32Array(px * px), Q = new Float32Array(px * px);
  const FA = ART.pixels('floor-' + t.type, px) || ART.pixels('floor-plain', px), WA = ART.pixels('wall', px), F = FLOOR[t.type], G = GLOW[t.type] || [40, 150, 200], e = 2 / px;
  // même sol pour tous : teinté selon le type, tourné selon la place pour ne pas se répéter
  const TI = ART.img['floor-' + t.type] ? [1, 1, 1] : F.map((v, i) => .5 + .5 * Math.min(2.2, v / FLOOR.plain[i])), rq = Math.floor(hash(t.x || 0, (t.y || 0) + 50) * 4), M = px - 1;
  const FQ = (i, j) => 4 * (rq === 0 ? j * px + i : rq === 1 ? i * px + M - j : rq === 2 ? (M - j) * px + M - i : (M - i) * px + j);
  for (let j = 0, k = 0; j < px; j++) for (let i = 0; i < px; i++, k++) { const u = (i + .5) * e - 1, v = (j + .5) * e - 1, sd = Q[k] = sdf(t, u, v, X + u, Z + v); H[k] = height(t, u, v, X + u, Z + v, sd); }
  for (let j = 0, p = 0, q = 0; j < px; j++) for (let i = 0; i < px; i++, p += 4, q++) {
    const u = (i + .5) * e - 1, v = (j + .5) * e - 1, wx = X + u, wz = Z + v, sd = Q[q], rad = Math.hypot(u, v);
    const n = fbm(wx * 3.1, wz * 3.1), n2 = noise(wx * 15, wz * 15), fl = 1 - ss(-.03, .07, sd), k = .7 + n * .75 + (n2 - .5) * .26;
    let r = F[0] * k, gg = F[1] * k, b = F[2] * k;
    if (FA) { const f = FQ(i, j); r = FA[f] * TI[0]; gg = FA[f + 1] * TI[1]; b = FA[f + 2] * TI[2]; }
    const up = ss(.03, .4, sd), wk = (.7 + n * .55) * (1 - up * .74);
    let wr = 34 * wk, wg = 45 * wk, wb = 60 * wk;
    if (WA) { const z = 1 - up * .8; wr = WA[p] * z; wg = WA[p + 1] * z; wb = WA[p + 2] * z; }
    r = r * fl + wr * (1 - fl); gg = gg * fl + wg * (1 - fl); b = b * fl + wb * (1 - fl);
    if (t.type === 'cave' && fl > .3 && Math.abs(noise(wx * 3.6 + 20, wz * 3.6) - .5) < .025) { r *= .35; gg *= .35; b *= .35; }
    const h = H[q], hx = H[i < px - 1 ? q + 1 : q], hz = H[j < px - 1 ? q + px : q], l = Math.max(.22, Math.min(1.9, 1 + (hx + hz - 2 * h) / e * .4)) * (FA ? 1.12 - rad * .14 : 1.4 - rad * .42), sh = 1 - .5 * Math.exp(-Math.pow((sd + .05) * 11, 2)); // ombre portée au pied des parois
    r *= l * sh; gg *= l * sh; b *= l * sh;
    const veins = Math.exp(-sd * sd * 90) * ss(.52, .8, noise(wx * 2.7 + 70, wz * 2.7 + 20)); r += G[0] * veins * .8; gg += G[1] * veins * .8; b += G[2] * veins * .8;
    if (t.type === 'flood') { const lim = t.flooded ? 1.3 : .62, w = (1 - ss(lim - .16, lim + .08, rad + (n - .5) * .35)) * fl * (t.flooded ? .86 : .74), rip = .82 + .3 * Math.pow(Math.abs(Math.sin(rad * 13 + n * 5)), 6); r += (30 * rip - r) * w; gg += (132 * rip - gg) * w; b += (186 * rip - b) * w; }
    if (t.type === 'gas') { const w = ss(.45, .75, fbm(wx * 1.6 + 30, wz * 1.6)) * fl * (FA ? .3 : .5); r += (120 - r) * w; gg += (205 - gg) * w; b += (96 - b) * w; }
    if (t.type === 'exit') { const w = Math.exp(-rad * rad * 3.2) * .9; r += (255 - r) * w; gg += (236 - gg) * w; b += (186 - b) * w; }
    if (t.type === 'ledge' && t.a !== undefined) { const s = u * DX[t.a] + v * DY[t.a]; if (Math.abs(s + (n - .5) * .16) < .15) { const z = 1 - fl * .88; r *= z; gg *= z; b *= z; } }
    D[p] = r; D[p + 1] = gg; D[p + 2] = b; D[p + 3] = 255;
  }
  c.H = H; g.putImageData(im, 0, 0);
  if (t.type === 'slide' && t.a !== undefined) { g.translate(px / 2, px / 2); g.rotate(t.a * Math.PI / 2); g.strokeStyle = 'rgba(215,238,255,.5)'; g.lineWidth = px * .022; g.lineCap = g.lineJoin = 'round'; for (const y of [.2, .06, -.08]) { g.beginPath(); g.moveTo(-px * .09, px * y); g.lineTo(0, px * (y - .08)); g.lineTo(px * .09, px * y); g.stroke(); } }
  return c;
}
/* Tuile isométrique 2D (losange 2:1) : la peinture vue de dessus, relevée par sa hauteur, avec une tranche de roche.
   Image de largeur w ; centre du sol à (w / 2, (RISE + .25) * w). */
export const RISE = .17, THICK = .1;
export function iso(t, w) {
  const N = Math.round(w * .62), top = paint(t, N), T = top.getContext('2d').getImageData(0, 0, N, N).data, H = top.H, c = document.createElement('canvas'), h = Math.ceil(w * (RISE + .5 + THICK));
  c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, y0 = RISE * w, th = THICK * w, SL = ART.pixels('side-l', N, 32), SR = ART.pixels('side-r', N, 32);
  const col = (x, a, b, r, gg, bl, z0, z1) => { a = Math.max(0, Math.round(a)); b = Math.min(h - 1, Math.round(b)); for (let q = x; q < x + 2 && q < w; q++) for (let y = a, p = (a * w + q) * 4; y <= b; y++, p += w * 4) { const k = z0 + (z1 - z0) * (b > a ? (y - a) / (b - a) : 0); D[p] = r * k; D[p + 1] = gg * k; D[p + 2] = bl * k; D[p + 3] = 255; } };
  for (let s = 0; s < 2 * N - 1; s++) for (let j = Math.max(0, s - N + 1); j <= Math.min(s, N - 1); j++) {
    const i = s - j, q = j * N + i, p = q * 4, x = Math.floor(w / 2 + (i - j) / N * w / 2), y = y0 + s / N * w / 4, front = i / N + j / N - 1;
    const e = H ? Math.max(0, H[q]) * (front > 0 ? 1 - front * .62 : 1) : 0, l = Math.min(1, e * 1.15) * y0, k = 1 + Math.min(1, e * 2.2) * .95; // roche plus claire que sur la vue de dessus : elle prend la lumière
    col(Math.min(w - 2, x), y - l, y + 1, T[p], T[p + 1], T[p + 2], k, k * .5);
    if (i === N - 1 || j === N - 1) { if (SL && SR) { const S = j === N - 1 ? SL : SR, m = j === N - 1 ? i : j; for (let z = 0; z < 32; z++) { const a = (z * N + m) * 4; col(Math.min(w - 2, x), y + 1 + z * th / 32, y + 1 + (z + 1) * th / 32, S[a], S[a + 1], S[a + 2], .92, .92); } continue; }
      const n = .55 + noise(i * .09 + (t.x || 0) * 7, j * .09 + (t.y || 0) * 5) * .7, f = j === N - 1 ? 1.15 : .7; col(Math.min(w - 2, x), y + 1, y + th * (.8 + n * .22), 34 * n, 46 * n, 60 * n, f, f * .25); }
  }
  g.putImageData(im, 0, 0); return c;
}
const cache = {};
/* vignette isométrique d'une tuile de la pioche tournée de r quarts de tour */
export function thumb(tile, r = 0, px = 132) {
  const key = tile.n + '|' + r + '|' + px + '|' + ART.v; if (cache[key]) return cache[key];
  const b = tile.base || tile.o, o = [0, 1, 2, 3].map(d => b[(d - r + 4) % 4]);
  return cache[key] = iso({ type: tile.type, sh: tile.sh, r, o, a: tile.type === 'ledge' || tile.type === 'slide' ? r : undefined, x: tile.n % 9, y: tile.n % 7 }, Math.round(px * 1.8)).toDataURL('image/webp', .9);
}
export { opp };
