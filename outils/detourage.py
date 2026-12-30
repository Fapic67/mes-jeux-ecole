"""Détoure un personnage dessiné sur fond uni. python3 outils/detourage.py perso.jpg <id> [x,y,côté du portrait] [x0,y0,x1,y1 du halo à effacer, ou -] [x0,y0,x1,y1 d'un objet à découper à part : prop-<id>.webp]
Écrit grotte/art/cut-<id>.webp (en pied, transparent), sil-<id>.webp (ombre), pawn-<id>.webp, portrait-<id>.webp. Couleur du fond lue dans les coins."""
import sys
import numpy as np
from PIL import Image, ImageFilter
src, pid = sys.argv[1:3]; out = 'grotte/art/'
im = np.asarray(Image.open(src).convert('RGB')).astype(float)
key = np.median(np.concatenate([im[:20, :20].reshape(-1, 3), im[:20, -20:].reshape(-1, 3)]), axis=0)
hi = key > 128                                     # canaux forts du fond : R et B (magenta) ou G (vert)
spill = im[..., hi].min(-1) - im[..., ~hi].max(-1); full = key[hi].min() - key[~hi].max()
a = 1 - np.clip((spill / full - .08) / .72, 0, 1)
near = np.asarray(Image.fromarray(((spill / full > .33) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(11))) > 0
a[~near] = 1                                       # loin du fond : on ne touche à rien (vêtements violets, roses…)
if len(sys.argv) > 4 and sys.argv[4] != '-':                              # halo de lampe à effacer : x0,y0,x1,y1 dans l'image d'origine
    x0, y0, x1, y1 = map(int, sys.argv[4].split(',')); z = a[y0:y1, x0:x1]; z[z < .97] = 0
rgb = np.clip((im - (1 - a[..., None]) * key) / np.maximum(a[..., None], .05), 0, 255)
lim = rgb[..., ~hi].max(-1); extra = np.maximum(0, rgb[..., hi].min(-1) - lim)
extra[~near] = 0
for c in np.where(hi)[0]: rgb[..., c] -= extra     # retire le reflet du fond sur les bords
al = Image.fromarray((a * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6))
im2 = Image.fromarray(rgb.astype('uint8')).convert('RGBA'); im2.putalpha(al)
if len(sys.argv) > 5:
    q = tuple(map(int, sys.argv[5].split(','))); o = im2.crop(q); k = o.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); print('objet', q[0] + k[0], q[1] + k[1], q[0] + k[2], q[1] + k[3])
    o.crop(k).save(out + f'prop-{pid}.webp', quality=88, method=6); im2.paste((0, 0, 0, 0), q); al = im2.getchannel('A')
b = al.point(lambda v: 255 if v > 40 else 0).getbbox(); im2 = im2.crop(b); print('cadre', b, im2.size)
im2.resize((round(im2.width * 1100 / im2.height), 1100), Image.LANCZOS).save(out + f'cut-{pid}.webp', quality=86, method=6)
sil = Image.new('RGBA', im2.size, (1, 5, 9, 255)); sil.putalpha(im2.getchannel('A')); sil.resize((round(im2.width * 495 / im2.height), 495), Image.LANCZOS).save(out + f'sil-{pid}.webp', quality=60, method=6)   # ombre de l'apparition
im2.resize((round(im2.width * 300 / im2.height), 300), Image.LANCZOS).save(out + f'pawn-{pid}.webp', quality=86, method=6)
if len(sys.argv) > 3:                              # portrait recadré : x,y,côté dans l'image d'origine, sur le décor commun (celui du géologue)
    x, y, c = map(int, sys.argv[3].split(',')); full = Image.new('RGBA', (im.shape[1], im.shape[0])); full.paste(im2, b[:2])
    bg = Image.open(out + 'bg-geologue.webp').convert('RGB').crop((120, 60, 520, 460)).resize((320, 320), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3)).convert('RGBA')
    bg.alpha_composite(full.crop((x, y, x + c, y + c)).resize((320, 320), Image.LANCZOS)); bg.convert('RGB').save(out + f'portrait-{pid}.webp', quality=86, method=6)
