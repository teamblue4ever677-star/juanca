#!/usr/bin/env python3
"""Piso, paredes, ventanilla y baranda.  Uso: build_train.py HOJA.png src/train.js"""
import sys, io, base64, json
import numpy as np
from PIL import Image
from scipy import ndimage

a = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
green = (g > 90) & (g > r * 1.35) & (g > b * 1.35)
magenta = (r > 150) & (b > 150) & (g < 110)
lab, n = ndimage.label(~green)
found = [s for i, s in enumerate(ndimage.find_objects(lab)) if (lab[s] == i + 1).sum() > 8000]
found.sort(key=lambda s: ((s[0].start + s[0].stop) // 2 // 340, s[1].start))
assert len(found) == 9, len(found)

def piece(i, w, h, trim=0, alpha=None):
    s = found[i]
    s = (slice(s[0].start + trim, s[0].stop - trim), slice(s[1].start + trim, s[1].stop - trim))
    al = (alpha if alpha is not None else ~green)[s].astype(float)[..., None]
    rgba = np.dstack([a[s] * al, al * 255]).astype(np.uint8)
    sm = np.array(Image.fromarray(rgba, 'RGBA').resize((w, h), Image.BOX)).astype(float)
    cov = sm[..., 3:] / 255
    col = np.clip(sm[..., :3] / np.maximum(cov, 1e-3), 0, 255)
    return Image.fromarray(np.dstack([col, (cov > 0.45) * 255]).astype(np.uint8), 'RGBA')

out = {'piso': piece(0, 32, 32, 12), 'manchas': piece(1, 32, 32, 12), 'alfombra': piece(2, 190, 90, 10),
       'metal': piece(3, 72, 46, 11), 'oxido': piece(4, 72, 46, 11), 'madera': piece(5, 80, 46, 11),
       'marco': piece(6, 52, 30, 0, ~green & ~magenta), 'baranda': piece(8, 40, 16)}
# rajaduras: solo las líneas claras del vidrio de la segunda ventanilla
s = found[7]
crop = a[s][40:-40, 40:-40]
lines = (crop.mean(axis=2) > 80)
rgba = np.dstack([crop * lines[..., None], lines * 255]).astype(np.uint8)
sm = np.array(Image.fromarray(rgba, 'RGBA').resize((44, 24), Image.BOX))
sm = np.dstack([np.full((24, 44, 3), (170, 160, 185)), (sm[..., 3] > 25) * 150]).astype(np.uint8)
out['rajas'] = Image.fromarray(sm, 'RGBA')
atlas = Image.new('RGBA', (sum(i.width + 1 for i in out.values()), max(i.height for i in out.values())))
R, x = {}, 0
for k, im in out.items():
    atlas.paste(im, (x, 0)); R[k] = [x, 0, im.width, im.height]; x += im.width + 1
f = io.BytesIO(); atlas.save(f, 'PNG', optimize=True)
open(sys.argv[2], 'w').write("""// Interior del vagón (hoja de ChatGPT). No editar a mano: se regenera con tools/build_train.py.
const Train = (() => {
  const A = { ready: false, img: new Image(), r: %s };
  A.img.onload = () => { A.ready = true; };
  A.img.src = 'data:image/png;base64,%s';
  A.draw = (c, k, x, y, sy, sh) => { const r = A.r[k]; sy = sy || 0; sh = sh || r[3] - sy; c.drawImage(A.img, r[0], r[1] + sy, r[2], sh, Math.round(x), Math.round(y), r[2], sh); };
  A.tile = (c, k, x, y, w, h, sy) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const [, , tw, th] = A.r[k]; for (let j = y; j < y + h; j += th - (sy || 0)) for (let i = x; i < x + w; i += tw) A.draw(c, k, i, j, sy); c.restore(); };
  // qué lleva cada vagón (según el orden en que están armados)
  const V = [['metal', 'piso'], ['metal', 'manchas'], ['oxido', 'manchas'], ['oxido', 'piso', 1], ['madera', 'piso', 0, 1], ['metal', 'piso', 1], ['metal', 'piso'], ['oxido', 'manchas', 1], ['madera', 'piso']];
  A.car = i => { const [pared, piso, rajas, alfombra] = V[i] || V[0]; return { pared, piso, rajas, alfombra }; };
  return A;
})();
""" % (json.dumps(R, separators=(',', ':')), base64.b64encode(f.getvalue()).decode()))
