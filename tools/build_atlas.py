#!/usr/bin/env python3
"""Genera src/assets.js (atlas PNG embebido en base64) a partir de las dos hojas de sprites.

Uso:  python3 tools/build_atlas.py HOJA_PROTAGONISTA.png HOJA_DEMONIOS.png src/assets.js [preview.png]

Requiere: pillow, numpy, scipy. Las hojas son PNG con fondo transparente (generadas con ChatGPT).
Las coordenadas de recorte de abajo corresponden a esas dos hojas de 1536x1024.
"""
import sys, io, json, base64
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERO_RIM = (205, 205, 225)    # contorno claro para ver al protagonista en la oscuridad
DEMON_RIM = (190, 45, 70)     # contorno rojizo para los demonios


# ---------------------------------------------------------------- utilidades
def load(p):
    return np.array(Image.open(p).convert('RGBA'))


def split_cols(a, x0, x1, y0, y1, thr=60, min_w=4):
    """Divide una franja en piezas separadas por columnas totalmente vacías."""
    occ = (a[y0:y1, x0:x1, 3] > thr).any(axis=0)
    parts, start = [], None
    for i, v in enumerate(occ):
        if v and start is None:
            start = i
        if not v and start is not None:
            if i - start >= min_w:
                parts.append((x0 + start, x0 + i))
            start = None
    if start is not None:
        parts.append((x0 + start, x1))
    return parts


def cut_at_min(a, x0, x1, y0, y1, thr=60):
    """Parte una pieza doble por la columna menos ocupada de su zona central."""
    col = (a[y0:y1, x0:x1, 3] > thr).sum(axis=0)
    lo, hi = int(len(col) * .35), int(len(col) * .65)
    k = lo + int(np.argmin(col[lo:hi]))
    return [(x0, x0 + k), (x0 + k, x1)]


def tight(a, x0, x1, y0, y1, thr=40):
    ys, xs = np.where(a[y0:y1, x0:x1, 3] > thr)
    return x0 + xs.min(), x0 + xs.max() + 1, y0 + ys.min(), y0 + ys.max() + 1


def head_center(a, x0, x1, y0, y1):
    """Centro horizontal de la cabeza (ignora marcas finas como ! y ?)."""
    m = a[y0:y1, x0:x1, 3] > 120
    m = ndi.binary_opening(m, structure=np.ones((25, 25)))
    xs = np.where(m.any(axis=0))[0]
    return x0 + (xs.min() + xs.max()) / 2 if len(xs) else (x0 + x1) / 2


def scaled(arr, s):
    im = Image.fromarray(arr, 'RGBA')
    w, h = max(1, round(im.width * s)), max(1, round(im.height * s))
    return np.array(im.resize((w, h), Image.LANCZOS))


def pad(arr, n):
    return np.pad(arr, ((n, n), (n, n), (0, 0)))


def rim(arr, color, alpha=170):
    """Agrega un contorno de 1 px alrededor de la silueta."""
    arr = pad(arr, 2).copy()
    solid = arr[..., 3] > 90
    ring = ndi.binary_dilation(solid, structure=ndi.generate_binary_structure(2, 1)) & ~solid
    ring &= arr[..., 3] < 60
    arr[ring, :3] = color
    arr[ring, 3] = alpha
    return arr


def trim(arr):
    ys, xs = np.where(arr[..., 3] > 0)
    return arr[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


# ---------------------------------------------------------------- atlas
class Atlas:
    def __init__(self):
        self.items = []  # (nombre, array)
        self.alias = {}

    def add(self, name, arr):
        self.items.append((name, arr))

    def pack(self, width=360):
        items = sorted(self.items, key=lambda it: -it[1].shape[0])
        x = y = rowh = 0
        place = {}
        for name, arr in items:
            h, w = arr.shape[:2]
            if x + w + 1 > width:
                x, y, rowh = 0, y + rowh + 1, 0
            place[name] = (x, y, w, h)
            x += w + 1
            rowh = max(rowh, h)
        H = y + rowh
        img = np.zeros((H, width, 4), np.uint8)
        for name, arr in items:
            px, py, w, h = place[name]
            img[py:py + h, px:px + w] = arr
        rects = {k: list(v) for k, v in place.items()}
        for k, v in self.alias.items():
            rects[k] = rects[v]
        return img, rects


def group_cells(a, pieces, y0, y1, s, rim_color, use_head=True):
    """Recorta una tira de frames y los mete en celdas del mismo tamaño
    (alineados por el centro de la cabeza y por los pies)."""
    cuts = []
    for (x0, x1) in pieces:
        tx0, tx1, ty0, ty1 = tight(a, x0, x1, y0, y1)
        hc = head_center(a, tx0, tx1, ty0, ty0 + int((ty1 - ty0) * .4)) if use_head else (tx0 + tx1) / 2
        cuts.append((tx0, tx1, ty0, ty1, hc))
    half = max(max(c[4] - c[0], c[1] - c[4]) for c in cuts)
    top = max(c[3] - c[2] for c in cuts)
    out = []
    for (pc, (tx0, tx1, ty0, ty1, hc)) in zip(pieces, cuts):
        W, Ht = int(np.ceil(half * 2)), top
        cell = np.zeros((Ht, W, 4), np.uint8)
        sub = a[ty0:ty1, tx0:tx1].copy()
        # solo los píxeles de esta pieza (no vecinos)
        sub[:, :max(0, pc[0] - tx0)] = 0
        sub[:, max(0, pc[1] - tx0):] = 0
        ox = int(round(half - (hc - tx0)))
        oy = Ht - (ty1 - ty0)
        cell[oy:oy + sub.shape[0], ox:ox + sub.shape[1]] = sub
        c2 = scaled(cell, s)
        out.append(rim(c2, rim_color) if rim_color else c2)
    # igualar tamaño tras escalar
    H2 = max(o.shape[0] for o in out); W2 = max(o.shape[1] for o in out)
    res = []
    for o in out:
        z = np.zeros((H2, W2, 4), np.uint8)
        x = (W2 - o.shape[1]) // 2
        z[H2 - o.shape[0]:, x:x + o.shape[1]] = o
        res.append(z)
    return res


def single(a, x0, x1, y0, y1, s, rim_color=None, thr=40):
    tx0, tx1, ty0, ty1 = tight(a, x0, x1, y0, y1, thr)
    arr = scaled(a[ty0:ty1, tx0:tx1], s)
    return rim(arr, rim_color) if rim_color else arr


def stand_frame(frames):
    """Índice del cuadro con las piernas más juntas (sirve de pose 'parado')."""
    best, bi = 1e9, 0
    for i, f in enumerate(frames):
        h = f.shape[0]
        m = f[int(h * .75):, :, 3] > 90
        cols = np.where(m.any(axis=0))[0]
        w = cols.max() - cols.min() if len(cols) else 99
        if w < best:
            best, bi = w, i
    return bi


def main(hero_png, demon_png, out_js, preview=None):
    H = load(hero_png)
    D = load(demon_png)
    at = Atlas()

    # ---------- protagonista: parado y caminando (misma altura en pantalla: ~33 px)
    S_WALK, S_IDLE = 0.1886, 0.1485
    idle_f = [(299, 399), (419, 517), (537, 636), (657, 754)]
    idle_b = [(846, 942), (965, 1064), (1098, 1197), (1220, 1315)]
    walk = {
        'F': [(244, 327), (331, 411), (416, 494), (500, 579)],
        'B': [(600, 680), (684, 757), (763, 833), (833, 903)],
        'L': [(920, 997), (1000, 1069), (1071, 1139), (1139, 1201)],
        'R': [(1224, 1294), (1299, 1366), (1372, 1444), (1446, 1513)],
    }
    for name, pcs in (('iF', idle_f), ('iB', idle_b)):
        for i, f in enumerate(group_cells(H, pcs, 55, 300, S_IDLE, HERO_RIM)):
            at.add(f'{name}{i}', f)
    for d, pcs in walk.items():
        fr = group_cells(H, pcs, 356, 545, S_WALK, HERO_RIM)
        for i, f in enumerate(fr):
            at.add(f'w{d}{i}', f)
        if d in 'LR':
            at.alias['s' + d] = f'w{d}{stand_frame(fr)}'

    # ---------- protagonista: poses grandes
    at.add('big', single(H, 50, 212, 15, 475, .19, HERO_RIM))
    at.add('pFront', single(H, 945, 1062, 810, 1010, .29, HERO_RIM))
    at.add('pKnees', single(H, 1128, 1262, 848, 1006, .30, HERO_RIM))

    # ---------- retratos (8 expresiones, 52x52)
    # (se ignora la etiqueta "Expresiones", que está por encima de y=604)
    Y0, Y1, XA, XB = 604, 772, 375, 1535
    reg = H[Y0:Y1, XA:XB]
    solid = reg[..., 3] > 60
    lab, n = ndi.label(ndi.binary_dilation(solid, iterations=1))
    comps = []
    for i, s in enumerate(ndi.find_objects(lab)):
        area = int(((lab[s] == i + 1) & solid[s]).sum())
        if area >= 20:
            comps.append(dict(id=i + 1, x0=XA + s[1].start, x1=XA + s[1].stop, area=area))
    heads = sorted([c for c in comps if c['area'] > 5000], key=lambda c: c['x0'])
    marks = [c for c in comps if c['area'] <= 5000]
    # una cabeza es en realidad dos caras pegadas: se corta por la columna más vacía
    faces = []
    for c in heads:
        if c['x1'] - c['x0'] > 200:
            a_, b_ = cut_at_min(H, c['x0'], c['x1'], Y0, Y1)
            faces += [dict(ids=[c['id']], x0=a_[0], x1=a_[1]), dict(ids=[c['id']], x0=b_[0], x1=b_[1])]
        else:
            faces.append(dict(ids=[c['id']], x0=c['x0'], x1=c['x1']))
    assert len(faces) == 8, faces
    for m in marks:  # cada marca (!, ?, gotas...) va con la cara más cercana
        mc = (m['x0'] + m['x1']) / 2
        dist = lambda f: 0 if f['x0'] <= mc <= f['x1'] else min(abs(mc - f['x0']), abs(mc - f['x1']))
        min(faces, key=dist)['ids'].append(m['id'])
    for i, f in enumerate(faces):
        own = ndi.binary_dilation(np.isin(lab, f['ids']), iterations=2)
        cols = np.zeros(lab.shape[1], bool)
        cols[max(0, f['x0'] - XA - 2):f['x1'] - XA + 2] = True
        # las marcas pueden salirse de la columna de la cara: se permiten sus propias columnas
        for mid in f['ids'][1:]:
            xs = np.where((lab == mid).any(axis=0))[0]
            cols[xs.min():xs.max() + 3] = True
        keep = own & cols[None, :]
        face = reg.copy(); face[~keep] = 0
        # las marcas (! ? ※) vienen dibujadas en negro: sobre el cuadro de diálogo negro no se verían,
        # así que se pasan a un lila claro (las que ya tienen relleno claro, como la gota, se dejan)
        for mid in f['ids'][1:]:
            mk = lab == mid
            op = mk & (reg[..., 3] > 120)
            if op.any() and reg[..., :3][op].mean(axis=1).max() < 60:
                face[mk & (reg[..., 3] > 0), :3] = (225, 225, 238)
        cx = head_center(H, f['x0'], f['x1'], Y0, Y1)
        wx0 = int(round(cx - XA - 84))
        win = np.zeros((Y1 - Y0, 168, 4), np.uint8)
        s0, s1 = max(0, wx0), min(face.shape[1], wx0 + 168)
        win[:, s0 - wx0:s1 - wx0] = face[:, s0:s1]
        at.add(f'e{i}', scaled(win, 52 / 168))

    # ---------- demonios
    # fila 1: 4 cuadros "de giro" (parado) + 5 de caminata hacia la derecha
    idle_d = split_cols(D, 50, 800, 50, 350)
    walk_d = split_cols(D, 815, 1520, 50, 350)
    assert len(idle_d) == 4 and len(walk_d) == 5, (idle_d, walk_d)
    for i, f in enumerate(group_cells(D, idle_d, 50, 350, .165, DEMON_RIM, use_head=False)):
        at.add(f'di{i}', f)
    for i, f in enumerate(group_cells(D, walk_d, 50, 350, .185, DEMON_RIM, use_head=False)):
        at.add(f'dw{i}', f)
    at.add('dbig', single(D, idle_d[0][0] - 4, idle_d[0][1] + 4, 50, 350, .42))
    # fila 3: cabezas para los sustos
    heads = split_cols(D, 90, 1130, 750, 990)
    assert len(heads) == 5, heads
    for name, i, s in (('dj0', 3, .5), ('dj1', 4, .45), ('dj2', 0, .5), ('dj3', 1, .5)):
        at.add(name, single(D, heads[i][0], heads[i][1], 750, 990, s))

    img, rects = at.pack()
    im = Image.fromarray(img, 'RGBA')

    def encode(im_):
        b = io.BytesIO(); im_.save(b, 'PNG', optimize=True); return b.getvalue()

    png = encode(im)
    print('atlas', im.size, 'PNG RGBA', len(png), 'bytes')
    if len(png) > 40000:
        q = im.quantize(colors=96, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        png = encode(q)
        print('cuantizado a 96 colores:', len(png), 'bytes')
    b64 = base64.b64encode(png).decode()

    js = (
        "// Arte del juego (atlas generado a partir de las hojas de sprites de ChatGPT). No editar a mano:\n"
        "// se regenera con `python3 tools/build_atlas.py HOJA_PROTAGONISTA.png HOJA_DEMONIOS.png src/assets.js`.\n"
        "const Art = (() => {\n"
        f"  const R = {json.dumps(rects, separators=(',', ':'))};\n"
        "  const A = { ready: false, img: new Image(), r: R };\n"
        "  A.img.onload = () => { A.ready = true; };\n"
        f"  A.img.src = 'data:image/png;base64,{b64}';\n"
        "  A.has = k => !!R[k];\n"
        "  A.draw = (c, k, x, y, w, h) => { const r = R[k]; if (!A.ready || !r) return false; c.drawImage(A.img, r[0], r[1], r[2], r[3], Math.round(x), Math.round(y), w || r[2], h || r[3]); return true; };\n"
        "  A.size = k => R[k] ? [R[k][2], R[k][3]] : [0, 0];\n"
        "  return A;\n"
        "})();\n"
    )
    open(out_js, 'w', encoding='utf-8').write(js)
    print('escrito', out_js, len(js.encode()), 'bytes')

    if preview:
        bg = Image.new('RGBA', (im.width, im.height), (110, 110, 120, 255))
        bg.alpha_composite(im)
        bg.resize((im.width * 3, im.height * 3), Image.NEAREST).convert('RGB').save(preview)
        print('preview', preview)
    for k, v in sorted(rects.items()):
        print(' ', k, v[2], 'x', v[3])


if __name__ == '__main__':
    main(*sys.argv[1:5])
