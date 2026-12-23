#!/usr/bin/env python3
"""Objetos: recorta el fondo verde y arma el atlas.  Uso: build_things.py HOJA.png src/things.js"""
import sys, io, base64, json
import numpy as np
from PIL import Image
from scipy import ndimage

a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
fg = ~((g > 90) & (g > r * 1.35) & (g > b * 1.35))
a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)
H, W = fg.shape
names = ['muneco', 'sombrero', 'boleto', 'nota', 'cordon', 'lista', 'entradas', 'taza', 'baston']
small = {'nota': 8, 'cordon': 30, 'taza': 10, 'baston': 32}   # alto en el mundo
def shrink(crop, al, k):
    rgba = np.dstack([crop * al, al * 255]).astype(np.uint8)
    h, w = al.shape[:2]
    sm = np.array(Image.fromarray(rgba, 'RGBA').resize((max(1, round(w * k)), max(1, round(h * k))), Image.BOX)).astype(float)
    cov = sm[..., 3:] / 255
    col = np.clip(sm[..., :3] / np.maximum(cov, 1e-3), 0, 255)
    return Image.fromarray(np.dstack([col, (cov > 0.4) * 255]).astype(np.uint8), 'RGBA')
out = {}
for i, n in enumerate(names):   # grilla de 3 x 3
    y0, x0 = i // 3 * H // 3, i % 3 * W // 3
    cell = fg[y0:(i // 3 + 1) * H // 3, x0:(i % 3 + 1) * W // 3]
    ys, xs = np.nonzero(cell)
    s = (slice(y0 + ys.min(), y0 + ys.max() + 1), slice(x0 + xs.min(), x0 + xs.max() + 1))
    al = fg[s].astype(float)[..., None]
    out[n] = shrink(a[s], al, 46 / max(al.shape[:2]))
    if n in small: out[n + '_s'] = shrink(a[s], al, small[n] / al.shape[0])
atlas = Image.new('RGBA', (sum(i.width + 1 for i in out.values()), max(i.height for i in out.values())))
R, x = {}, 0
for n, im in out.items():
    atlas.paste(im, (x, 0)); R[n] = [x, 0, im.width, im.height]; x += im.width + 1
f = io.BytesIO(); atlas.save(f, 'PNG', optimize=True)
open(sys.argv[2], 'w').write("""// Objetos (hoja de ChatGPT). No editar a mano: se regenera con tools/build_things.py.
const Things = (() => {
  const A = { ready: false, img: new Image(), r: %s };
  A.img.onload = () => { A.ready = true; };
  A.img.src = 'data:image/png;base64,%s';
  A.draw = (c, k, cx, base) => { const [x, y, w, h] = A.r[k]; if (A.ready) c.drawImage(A.img, x, y, w, h, Math.round(cx - w / 2), Math.round(base - h), w, h); return A.ready; };
  return A;
})();
""" % (json.dumps(R, separators=(',', ':')), base64.b64encode(f.getvalue()).decode()))
