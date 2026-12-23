#!/usr/bin/env python3
"""Personajes de pie: recorta el fondo verde y los achica.  Uso: build_standing.py HOJA.png PASAJERO.png src/standing.js"""
import sys, io, base64, json
import numpy as np
from PIL import Image
from scipy import ndimage

a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
fg = ~((g > 90) & (g > r * 1.35) & (g > b * 1.35))
lab, n = ndimage.label(fg)
boxes = sorted((s for i, s in enumerate(ndimage.find_objects(lab)) if (lab[s] == i + 1).sum() > 20000), key=lambda s: s[1].start)
assert len(boxes) == 3, len(boxes)
a[..., 1] = np.minimum(g, np.maximum(r, b) + 6)   # saca el reflejo verde del borde
k = 58 / (boxes[0][0].stop - boxes[0][0].start)    # Juanca mide 58 px; los demás, en proporción
out = []
for s in boxes:
    al = fg[s].astype(float)[..., None]
    rgba = np.dstack([a[s] * al, al * 255]).astype(np.uint8)   # premultiplicado
    h, w = al.shape[:2]
    sm = np.array(Image.fromarray(rgba, 'RGBA').resize((round(w * k), round(h * k)), Image.BOX)).astype(float)
    cov = sm[..., 3:] / 255
    col = np.clip(sm[..., :3] / np.maximum(cov, 1e-3), 0, 255)
    out.append(Image.fromarray(np.dstack([col, (cov > 0.45) * 255]).astype(np.uint8), 'RGBA'))
# el pasajero viene solo en su hoja; mide 48 px para que entre en la ventanilla
p = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float)
pr, pg, pb = p[..., 0], p[..., 1], p[..., 2]
m = ~((pg > 90) & (pg > pr * 1.35) & (pg > pb * 1.35))
ys, xs = np.nonzero(ndimage.binary_opening(m))
s = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
p[..., 1] = np.minimum(pg, np.maximum(pr, pb) + 6)
al = m[s].astype(float)[..., None]
h, w = al.shape[:2]
sm = np.array(Image.fromarray(np.dstack([p[s] * al, al * 255]).astype(np.uint8), 'RGBA').resize((round(w * 48 / h), 48), Image.BOX)).astype(float)
cov = sm[..., 3:] / 255
out.append(Image.fromarray(np.dstack([np.clip(sm[..., :3] / np.maximum(cov, 1e-3), 0, 255), (cov > 0.45) * 255]).astype(np.uint8), 'RGBA'))
atlas = Image.new('RGBA', (sum(i.width + 1 for i in out), max(i.height for i in out)))
R, x = {}, 0
for name, im in zip(['juanca', 'chica', 'dorso', 'pasajero'], out):
    atlas.paste(im, (x, 0)); R[name] = [x, 0, im.width, im.height]; x += im.width + 1
f = io.BytesIO(); atlas.save(f, 'PNG', optimize=True)
open(sys.argv[3], 'w').write("""// Juanca y la chica de pie (hoja de ChatGPT). No editar a mano: se regenera con tools/build_standing.py.
const Standing = (() => {
  const A = { ready: false, img: new Image(), r: %s };
  A.img.onload = () => { A.ready = true; };
  A.img.src = 'data:image/png;base64,%s';
  return A;
})();
""" % (json.dumps(R, separators=(',', ':')), base64.b64encode(f.getvalue()).decode()))
print(R)
