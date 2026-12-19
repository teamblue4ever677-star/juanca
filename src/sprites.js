// Sprites pixel-art dibujados por código (sin archivos de imagen)
const Sprites = (() => {
  const PAL = { k:'#07070c', w:'#d9d9e3', g:'#6b6b7d', r:'#b01830', b:'#3a5aa0', y:'#d8c040', p:'#7a4a8a', n:'#5a3a28', d:'#2a2a38' };
  function make(rows) {
    const w = Math.max(...rows.map(r => r.length)), h = rows.length;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const col = PAL[r[i]]; if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); } } });
    return cv;
  }
  function flip(cv) {
    const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height;
    const x = o.getContext('2d'); x.translate(cv.width, 0); x.scale(-1, 1); x.drawImage(cv, 0, 0); return o;
  }
  const headDown = ['..kkkkkk..', '.kwwwwwwk.', '.kwkwwkwk.', '.kwwwwwwk.', '..kwwwwk..'];
  const headUp   = ['..kkkkkk..', '.kddddddk.', '.kddddddk.', '.kddddddk.', '..kddddk..'];
  const headSide = ['..kkkkkk..', '.kwwwwwdk.', '.kwwwkwdk.', '.kwwwwwwk.', '..kwwwwk..'];
  const body = ['.kbbbbbbk.', 'kbbbbbbbbk', 'kbbbbbbbbk', '.kbbbbbbk.', '.kbbkkbbk.'];
  const legsA = ['.kggkkggk.', '.kgg..ggk.', '.kk....kk.'];
  const legsB = ['.kgkkkkgk.', '.kg....gk.', '.kk....kk.'];
  const mk = (h, l) => make([...h, ...body, ...l]);
  const right = [mk(headSide, legsA), mk(headSide, legsB)];
  const player = {
    down: [mk(headDown, legsA), mk(headDown, legsB)],
    up: [mk(headUp, legsA), mk(headUp, legsB)],
    right,
    left: right.map(flip)
  };
  const demon = make([
    '....k......k....',
    '...kkk....kkk...',
    '..krrk....krrk..',
    '..krrkkkkkkrrk..',
    '...kkrrrrrrkk...',
    '..krrrrrrrrrrk..',
    '.krrrwwrrwwrrrk.',
    '.krrwkwrrwkwrrk.',
    '.krrrwwrrwwrrrk.',
    '.krrrrrrrrrrrrk.',
    '.krrrkwwwwkrrrk.',
    '.krrkwkwwkwkrrk.',
    '..krrkkkkkkrrk..',
    '...krrrrrrrrk...',
    '....kkrkkrkk....',
    '.....kk..kk.....'
  ]);
  return { player, demon };
})();
