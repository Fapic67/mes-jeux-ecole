"""Détoure un personnage dessiné sur fond uni. python3 outils/detourage.py perso.jpg <id> [decor.jpg] [portrait.jpg]
Écrit grotte/art/cut-<id>.webp (en pied, transparent), pawn-<id>.webp, bg-<id>.webp, portrait-<id>.webp. Couleur du fond lue dans les coins."""
import sys
import numpy as np
from PIL import Image, ImageFilter
src, pid = sys.argv[1:3]; out = 'grotte/art/'
im = np.asarray(Image.open(src).convert('RGB')).astype(float)
key = np.median(np.concatenate([im[:20, :20].reshape(-1, 3), im[:20, -20:].reshape(-1, 3)]), axis=0)
hi = key > 128                                     # canaux forts du fond : R et B (magenta) ou G (vert)
spill = im[..., hi].min(-1) - im[..., ~hi].max(-1); full = key[hi].min() - key[~hi].max()
a = 1 - np.clip((spill / full - .08) / .72, 0, 1)
rgb = np.clip((im - (1 - a[..., None]) * key) / np.maximum(a[..., None], .05), 0, 255)
lim = rgb[..., ~hi].max(-1); extra = np.maximum(0, rgb[..., hi].min(-1) - lim)
for c in np.where(hi)[0]: rgb[..., c] -= extra     # retire le reflet du fond sur les bords
al = Image.fromarray((a * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6))
im2 = Image.fromarray(rgb.astype('uint8')).convert('RGBA'); im2.putalpha(al)
b = al.point(lambda v: 255 if v > 40 else 0).getbbox(); im2 = im2.crop(b); print('cadre', b, im2.size)
im2.resize((round(im2.width * 1100 / im2.height), 1100), Image.LANCZOS).save(out + f'cut-{pid}.webp', quality=86, method=6)
im2.resize((round(im2.width * 300 / im2.height), 300), Image.LANCZOS).save(out + f'pawn-{pid}.webp', quality=86, method=6)
if len(sys.argv) > 3: Image.open(sys.argv[3]).convert('RGB').resize((720, 960), Image.LANCZOS).save(out + f'bg-{pid}.webp', quality=82, method=6)
if len(sys.argv) > 4: Image.open(sys.argv[4]).convert('RGB').resize((320, 320), Image.LANCZOS).save(out + f'portrait-{pid}.webp', quality=84, method=6)
