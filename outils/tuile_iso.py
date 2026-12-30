"""Déplie une dalle isométrique (peinte sur outils/gabarit-tuile-iso.png) : python3 outils/tuile_iso.py dalle.jpg [type]
Écrit grotte/art/floor-<type>.webp (sol vu de dessus, 512²) et, pour plain, side-l.webp / side-r.webp (tranches)."""
import sys
import numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); typ = sys.argv[2] if len(sys.argv) > 2 else 'plain'
k = im.shape[1] / 1200; cx, cy, a, b, t = 600 * k, 390 * k, 500 * k, 250 * k, 110 * k
def at(x, y):
    x = np.clip(x, 0, im.shape[1] - 1.01); y = np.clip(y, 0, im.shape[0] - 1.01); i, j = x.astype(int), y.astype(int); u, v = (x - i)[..., None], (y - j)[..., None]
    return (im[j, i] * (1 - u) + im[j, i + 1] * u) * (1 - v) + (im[j + 1, i] * (1 - u) + im[j + 1, i + 1] * u) * v
def save(p, n): Image.fromarray(p.clip(0, 255).astype('uint8')).save(f'grotte/art/{n}.webp', quality=88, method=6)
N = 512; e = .985                                  # petite marge : pas de fond magenta sur les bords
u, v = np.meshgrid((np.arange(N) + .5) / N * 2 - 1, (np.arange(N) + .5) / N * 2 - 1); u *= e; v *= e
save(at(cx + (u - v) / 2 * a, cy + (u + v) / 2 * b), 'floor-' + typ)
if typ == 'plain':
    s, h = np.meshgrid((np.arange(N) + .5) / N * .98 + .01, (np.arange(64) + .5) / 64 * .95 + .02)
    save(at(cx - a + s * a, cy + s * b + h * t), 'side-l'); save(at(cx + a - s * a, cy + s * b + h * t), 'side-r')
