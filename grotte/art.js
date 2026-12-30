/* Images remplaçables. art/art.json = {"v":1,"files":{"floor-gas":"floor-gas.webp", ...}}. Une clé absente = dessin provisoire.
   Clés : tile-<type>-<forme X T I L U> (vue de dessus, ouverture vers le haut), floor-<type> (sol vu de dessus, outils/tuile_iso.py), side-l, side-r (tranches), wall, cut-<id> (détouré, en pied) + bg-<id> (décor 3:4) = fiche animée, sinon full-<id> (plan italien 3:4, fiche), portrait-<id> (carré, vignettes), pawn-<id>, pawn-<id>-act, pawn-<id>-down, pawn-horror, card-<danger> . */
export const ART = {
  v: 0, files: {}, img: {}, _px: {},
  async load(on) {
    try { const j = await (await fetch('art/art.json', { cache: 'no-cache' })).json(); this.files = j.files || {}; this.v = j.v || 0; } catch { return; }
    const k = Object.keys(this.files); let n = 0;
    await Promise.all(k.map(key => new Promise(ok => { const i = new Image(); i.onload = () => { this.img[key] = i; on && on(++n / k.length); ok(); }; i.onerror = () => ok(); i.src = 'art/' + this.files[key]; })));
  },
  url(k) { return this.img[k] ? this.img[k].src : null; },
  pixels(k, px, py = px) {
    if (!this.img[k]) return null; const q = k + px + ',' + py;
    if (!this._px[q]) { const c = document.createElement('canvas'); c.width = px; c.height = py; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(this.img[k], 0, 0, px, py); this._px[q] = g.getImageData(0, 0, px, py).data; }
    return this._px[q];
  },
};
