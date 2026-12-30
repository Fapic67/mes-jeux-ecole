/* Jeu d'icônes unique : mêmes tracés dans l'interface (SVG) et sur le plateau 3D (canvas). Grille 24 × 24, trait. */
export const P = {
  water: ['M2 8c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2', 'M2 13c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2', 'M2 18c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2'],
  gas: ['M3 8h9.500a2.8 2.8 0 1 0-2.7-3.5', 'M3 12h15a3 3 0 1 1-2.9 3.7', 'M3 16h7.500a2.5 2.5 0 1 1-2.4 3.2'],
  cave: ['M12 3l4.5 2 .5 4-4 2.5-4.5-1.700L7.7 5z', 'M6 13l4 .8 1.5 3.700L8 21l-4.5-1L2.5 16z', 'M17 12.500l4 2 .5 4-3.5 2.5-4-1.5.3-4.500z'],
  horror: ['M8 3c-1 5-1.5 10-4 17', 'M13 2.500c-.5 6-1 12-3 19', 'M18 3c0 6-.5 11-2.5 17', 'M21.5 6c.2 4-.2 7-1.5 11'],
  squeeze: ['M7 3c1 4 3.5 5 3.5 9S8 17 7 21', 'M17 3c-1 4-3.5 5-3.5 9s2.5 5 3.5 9', 'M2.5 12h4', 'M17.5 12h4'],
  ledge: ['M2 8h6l1.5 12', 'M22 8h-6l-1.5 12', 'M9.5 4.500C11 3 13 3 14.5 4.5'],
  slide: ['M3 5h6c5 0 4 13 12 13', 'M17.5 14.500L21 18l-3.5 3.5', 'M3 5v14h9'],
  rough: ['M2.5 19L7 8l3 7 3-11 3.5 10L19 9l2.5 10z'],
  exit: ['M12 21V7', 'M6.5 12.500L12 7l5.5 5.5', 'M4 3h16'],
  start: ['M12 3v14', 'M6.5 11.500L12 17l5.5-5.5', 'M4 21h16'],
  plain: ['M4 20c0-9 3-15 8-15s8 6 8 15z'],
  rope: ['M7 3c5 2.5 5 4.5 0 7s-5 4.5 0 7 5 3 3 4', 'M12 3c5 2.5 5 4.5 0 7s-5 4.5 0 7 5 3 3 4', 'M17 3v18'],
  dynamite: ['M5 10h4v11H5z', 'M10 10h4v11h-4z', 'M15 10h4v11h-4z', 'M12 10c0-4 1-6 5-6', 'M18.5 2l.5 1.500L20.5 4 19 4.5 18.5 6'],
  tremor: ['M2 12h3l2-6 3.5 13L14 4l2.5 11 1.5-3h4'],
  hourglass: ['M6 3h12', 'M6 21h12', 'M7 3c0 5 5 6 5 9s-5 4-5 9', 'M17 3c0 5-5 6-5 9s5 4 5 9'],
  lamp: ['M9 18h6', 'M10 21h4', 'M12 3a6 6 0 0 0-3.5 10.900c.7.6 1 1.3 1 2.100h5c0-.8.3-1.5 1-2.100A6 6 0 0 0 12 3z'],
  tiles: ['M12 3l9 4.5-9 4.5-9-4.500z', 'M3 12l9 4.5 9-4.5', 'M3 16.500L12 21l9-4.5'],
  eye: ['M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7s-7-2-10-7z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  boot: ['M7 3h6v8c1 2 7 2.5 7 6v3H6.500V9z', 'M6.5 17H20'],
  explore: ['M12 2.500a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z', 'M16 8l-2.5 5.500L8 16l2.5-5.500z'],
  run: ['M14.5 3.500a1.5 1.5 0 1 0 .1 0', 'M6 9l4-2 4 1.5 1 4 4 1', 'M12 8l-2 6 4 2.5-1 5', 'M9.5 15L7 18.500H3'],
  heal: ['M12 4v16', 'M4 12h16'],
  heart: ['M12 20.500C5 15 2.5 12 2.5 8.500A4.7 4.7 0 0 1 12 6.500a4.7 4.7 0 0 1 9.5 2C21.5 12 19 15 12 20.500z'],
  hide: ['M3 4l18 16', 'M9 5.500A10 10 0 0 1 12 5c3.5 0 7 2 10 7a18 18 0 0 1-3 3.8', 'M6 7.500A17 17 0 0 0 2 12c3 5 6.5 7 10 7a10 10 0 0 0 4-.8'],
  dig: ['M5 4c5-2 11 0 14 5', 'M12.5 5L4 20.5', 'M19 9l-2-.5'],
  swim: ['M16.5 5a2 2 0 1 0 .1 0', 'M4 12.500L10 8l4 4.5', 'M2 17c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2'],
  dive: ['M12 2.500v9', 'M8 8l4 4 4-4', 'M2 16c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2'],
  surface: ['M12 12V3', 'M8 7l4-4 4 4', 'M2 16c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2'],
  shield: ['M12 2.500l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z', 'M8.5 12l2.5 2.5 4.5-5'],
  repel: ['M12 2.500l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z', 'M9 8l6 7', 'M15 8l-6 7'],
  lead: ['M5 21V4', 'M5 4c5-2.5 8 2.5 14 0v9c-6 2.5-9-2.5-14 0'],
  exert: ['M13 2.500L4.5 13.500H11l-1 8 8.5-11H12z'],
  end: ['M9 5l8 7-8 7z'],
  rotate: ['M20 12a8 8 0 1 1-2.5-5.8', 'M20 3v5h-5'],
  check: ['M4 12.500l5.5 5.500L20 6.5'],
  close: ['M5 5l14 14', 'M19 5L5 19'],
  back: ['M15 4l-8 8 8 8'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  share: ['M12 15V3', 'M7.5 7.500L12 3l4.5 4.5', 'M5 13v7h14v-7'],
  book: ['M12 6c-2-2-5-2.5-9-2.500V18c4 0 7 .5 9 2.5 2-2 5-2.5 9-2.500V3.500C17 3.5 14 4 12 6z', 'M12 6v14.5'],
  sound: ['M4 9.500v5h4l5 4v-13l-5 4z', 'M16.5 8.500c2 2 2 5 0 7', 'M19 6c3.5 3.5 3.5 8.5 0 12'],
  mute: ['M4 9.500v5h4l5 4v-13l-5 4z', 'M17 9.500l5 5', 'M22 9.500l-5 5'],
  skull: ['M12 2.500c-5 0-8.5 3.5-8.5 8 0 3 1.5 4.5 3 5.500V20h11v-4c1.5-1 3-2.5 3-5.5 0-4.5-3.5-8-8.5-8z', 'M8.5 10a1.5 1.5 0 1 0 .1 0', 'M15.5 10a1.5 1.5 0 1 0 .1 0', 'M10.5 20v-2.5', 'M13.5 20v-2.5'],
  phone: ['M3 7h18v10H3z', 'M6 10v4'],
  user: ['M12 4a4 4 0 1 0 .1 0', 'M4 21c.5-5 4-7 8-7s7.5 2 8 7'],
  target: ['M12 4a8 8 0 1 0 .1 0', 'M12 1.500v5', 'M12 17.500v5', 'M1.5 12h5', 'M17.5 12h5'],
};
export const TYPE_ICON = { flood: 'water', gas: 'gas', cave: 'cave', horror: 'horror', squeeze: 'squeeze', ledge: 'ledge', slide: 'slide', rough: 'rough', exit: 'exit', start: 'start', plain: 'plain' };
export const TINT = { water: '#5cc8f5', gas: '#8fe07a', cave: '#d9b98a', horror: '#ff5b52', squeeze: '#b9c6d6', ledge: '#b9c6d6', slide: '#b9c6d6', rough: '#c9b3e0', exit: '#fff0c4', start: '#c9dcec', plain: '#8ea6ba', rope: '#e8c78a', dynamite: '#ff8f5a', tremor: '#e6a87a' };
export const svg = (k, w = 1.7) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${(P[k] || []).map(d => `<path d="${d}"/>`).join('')}</svg>`;
export function drawIcon(g, k, x, y, size, color, w = 1.9) {
  g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 24, size / 24);
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round';
  for (const d of P[k]) g.stroke(new Path2D(d));
  g.restore();
}
const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
export function drawDie(g, v, x, y, s, color) {
  g.save(); g.strokeStyle = g.fillStyle = color; g.lineWidth = s * .09; g.beginPath(); g.roundRect(x - s / 2, y - s / 2, s, s, s * .22); g.stroke();
  for (const [a, b] of PIP[v]) { g.beginPath(); g.arc(x + a * s * .25, y + b * s * .25, s * .095, 0, 7); g.fill(); } g.restore();
}
export const die = v => `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke="currentColor" stroke-width="1.7"/>${PIP[v].map(([a, b]) => `<circle cx="${12 + a * 5.2}" cy="${12 + b * 5.2}" r="1.9" fill="currentColor"/>`).join('')}</svg>`;
