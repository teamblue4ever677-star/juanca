#!/usr/bin/env python3
"""Genera src/seats.js (atlas PNG embebido en base64) con los ASIENTOS y los PASAJEROS SENTADOS.

Uso:  python3 tools/build_seats.py HOJA_ASIENTOS.png CARPETA_PASAJEROS src/seats.js [preview.png] [HOJA_ESPALDAS.png] [BANCO_ATRAS.png]

- HOJA_ASIENTOS.png : hoja de asientos con fondo transparente (7 piezas, 2 filas).
- CARPETA_PASAJEROS : carpeta con 12 PNG sueltos (01_*.png ... 12_*.png), fondo transparente.
Requiere: pillow, numpy, scipy.

Claves que quedan en el atlas:  sLove, sChair, sSideL, sBench3, sBench2, sRack, sSideR  (asientos)
                                p0 ... p11                                              (pasajeros)
"""
import sys, io, glob, os, json, base64
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SCALE = 0.125   # misma escala para asientos y pasajeros (el pasajero sentado queda ~22x46 px en el juego)

# orden de las piezas en la hoja (fila de arriba, izquierda a derecha; luego fila de abajo)
SEAT_NAMES = ['sLove', 'sChair', 'sSideL', 'sBench3', 'sBench2', 'sRack', 'sSideR']


def trim(im, thr=40):
    a = np.array(im)
    ys, xs = np.where(a[..., 3] > thr)
    return Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])


def scaled(im, s):
    w, h = max(1, round(im.width * s)), max(1, round(im.height * s))
    return im.resize((w, h), Image.LANCZOS)


def seats_from_sheet(path):
    a = np.array(Image.open(path).convert('RGBA'))
    mask = a[..., 3] > 40
    lab, n = ndi.label(ndi.binary_dilation(mask, iterations=6))   # une los pedacitos de cada asiento
    comps = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        if (lab[sl] == i + 1).sum() < 2000:
            continue
        ys, xs = sl
        comps.append((ys.start, xs.start, sl, i + 1))
    # fila de arriba primero (y < 500), cada fila de izquierda a derecha
    comps.sort(key=lambda c: (0 if c[0] < 500 else 1, c[1]))
    if len(comps) != len(SEAT_NAMES):
        raise SystemExit('Se esperaban %d asientos y encontré %d' % (len(SEAT_NAMES), len(comps)))
    out = {}
    for name, (_, _, sl, idx) in zip(SEAT_NAMES, comps):
        piece = a.copy()
        piece[..., 3] = np.where(ndi.binary_dilation(lab == idx, iterations=0) | (lab == idx), piece[..., 3], 0)
        piece = piece[sl]
        out[name] = scaled(trim(Image.fromarray(piece)), SCALE)
    return out


def pax_from_dir(folder):
    files = sorted(glob.glob(os.path.join(folder, '[01][0-9]_*.png')))
    if len(files) != 12:
        raise SystemExit('Se esperaban 12 pasajeros (01_*.png ... 12_*.png) y encontré %d' % len(files))
    return {'p%d' % i: scaled(trim(Image.open(f).convert('RGBA')), SCALE) for i, f in enumerate(files)}


def backs_from_sheet(path):
    """Fila de arriba de la hoja: 7 personajes de espaldas (b0..b6), solo cabeza y torso."""
    a = np.array(Image.open(path).convert('RGBA'))
    lab, n = ndi.label(a[..., 3] > 40)
    boxes = [(i + 1, sl) for i, sl in enumerate(ndi.find_objects(lab))
             if sl[0].start < 100 and (lab[sl] == i + 1).sum() > 5000]
    boxes.sort(key=lambda c: c[1][1].start)
    if len(boxes) != 7:
        raise SystemExit('Se esperaban 7 personajes de espaldas y encontré %d' % len(boxes))
    out = {}
    for k, (i, sl) in enumerate(boxes):
        piece = a.copy()
        piece[..., 3] = np.where(lab == i, piece[..., 3], 0)
        im = trim(Image.fromarray(piece[sl]))
        out['b%d' % k] = scaled(im.crop((0, 0, im.width, round(im.height * 0.72))), SCALE)
    return out


def pack(pieces, width=256, gap=1):
    """Acomoda las piezas en estantes (de las más altas a las más bajas)."""
    items = sorted(pieces.items(), key=lambda kv: -kv[1].height)
    x = y = row_h = 0
    place = {}
    for k, im in items:
        if x + im.width > width:
            x, y, row_h = 0, y + row_h + gap, 0
        place[k] = [x, y, im.width, im.height]
        x += im.width + gap
        row_h = max(row_h, im.height)
    atlas = Image.new('RGBA', (width, y + row_h), (0, 0, 0, 0))
    for k, im in pieces.items():
        atlas.paste(im, tuple(place[k][:2]))
    return atlas, place


JS_TAIL = """';
  A.has = k => !!R[k];
  A.draw = (c, k, x, y, w, h) => { const r = R[k]; if (!A.ready || !r) return false; c.drawImage(A.img, r[0], r[1], r[2], r[3], Math.round(x), Math.round(y), w || r[2], h || r[3]); return true; };
  A.size = k => R[k] ? [R[k][2], R[k][3]] : [0, 0];
  A.PAX = %d;   // cantidad de pasajeros (p0..p%d)
  return A;
})();
"""


def main(seats_png, pax_dir, out_js, preview=None, backs=None, rear=None):
    pieces = {}
    pieces.update(seats_from_sheet(seats_png))
    pieces.update(pax_from_dir(pax_dir))
    if backs:
        pieces.update(backs_from_sheet(backs))
    if rear:   # banco doble visto desde atrás, al mismo ancho que sBench2
        im = trim(Image.open(rear).convert('RGBA'))
        pieces['sBack'] = scaled(im, pieces['sBench2'].width / im.width)
    atlas, place = pack(pieces)
    buf = io.BytesIO()
    atlas.save(buf, 'PNG', optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode()
    head = ("// Asientos y pasajeros sentados (atlas generado a partir de las hojas de sprites). No editar a mano:\n"
            "// se regenera con `python3 tools/build_seats.py HOJA_ASIENTOS.png CARPETA_PASAJEROS src/seats.js`.\n"
            "const Seats = (() => {\n"
            "  const R = %s;\n"
            "  const A = { ready: false, img: new Image(), r: R };\n"
            "  A.img.onload = () => { A.ready = true; };\n"
            "  A.img.src = 'data:image/png;base64,") % json.dumps(place, separators=(',', ':'))
    with open(out_js, 'w') as f:
        f.write(head + b64 + JS_TAIL % (12, 11))
    print('atlas %dx%d, %d piezas, %d bytes de JS' % (atlas.width, atlas.height, len(place), os.path.getsize(out_js)))
    if preview:
        bg = Image.new('RGBA', atlas.size, (35, 28, 41, 255))
        bg.alpha_composite(atlas)
        bg.resize((atlas.width * 3, atlas.height * 3), Image.NEAREST).convert('RGB').save(preview)


if __name__ == '__main__':
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None,
         sys.argv[5] if len(sys.argv) > 5 else None,
         sys.argv[6] if len(sys.argv) > 6 else None)
