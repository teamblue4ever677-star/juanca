// Puzzles. Cada uno devuelve {title, help, update(dt), draw(c), key(code)} y el juego le asigna win() y fail().
const Puzzles = (() => {
  const R = n => Math.floor(Math.random() * n);
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const CM = { rojo: '#c0392b', azul: '#2e86c1', verde: '#27ae60', amarillo: '#d4ac0d' };
  const dirOf = k => ({ ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' })[k] || null;
  const isAct = k => k === 'KeyE' || k === 'Enter' || k === 'Space';

  // Texto con corrupción según cordura
  const UI = {
    sanity: 100,
    txt(c, s, x, y, col, size, align) {
      size = size || 10;
      c.font = size + 'px "Courier New", monospace';
      c.textAlign = align || 'left';
      c.fillStyle = col || '#fff';
      if (UI.sanity < 40) {
        const p = Math.min(0.15, (40 - UI.sanity) / 260);
        s = String(s).replace(/[A-Za-z0-9]/g, ch => Math.random() < p ? '#%&?*'[R(5)] : ch);
      }
      c.fillText(s, x, y);
    }
  };

  function Simon(len) {
    const seq = []; for (let i = 0; i < len; i++) seq.push(R(4));
    const p = { title: 'PANEL DE SÍMBOLOS', help: 'Memorizá la secuencia y repetila con las flechas', state: 'show', t: -0.6, pos: 0, lit: -1, flash: 0 };
    const spots = [[160, 78], [160, 150], [112, 114], [208, 114]];
    const cols = ['#c0392b', '#2e86c1', '#27ae60', '#d4ac0d'];
    p.update = dt => {
      if (p.flash > 0) { p.flash -= dt; if (p.flash <= 0 && p.state === 'input') p.lit = -1; }
      if (p.state === 'show') {
        p.t += dt; const step = 0.7, idx = Math.floor(p.t / step), ph = p.t - idx * step;
        p.lit = (p.t >= 0 && idx < len && ph < 0.45) ? seq[idx] : -1;
        if (idx >= len) { p.state = 'input'; p.pos = 0; p.lit = -1; }
      }
    };
    p.key = code => {
      if (p.state !== 'input') return;
      const d = dirOf(code); if (!d) return;
      const i = 'udlr'.indexOf(d); p.lit = i; p.flash = 0.15;
      if (i === seq[p.pos]) { p.pos++; if (p.pos >= len) p.win(); }
      else { p.state = 'show'; p.t = -0.8; p.fail(); }
    };
    p.draw = c => {
      spots.forEach((s, i) => {
        const on = p.lit === i;
        c.fillStyle = on ? cols[i] : '#1d1d28'; c.fillRect(s[0] - 17, s[1] - 17, 34, 34);
        c.strokeStyle = cols[i]; c.lineWidth = 2; c.strokeRect(s[0] - 16, s[1] - 16, 32, 32);
        UI.txt(c, '↑↓←→'[i], s[0], s[1] + 6, on ? '#000' : cols[i], 18, 'center');
      });
      UI.txt(c, p.state === 'show' ? 'Mirá bien...' : 'Tu turno: ' + p.pos + '/' + len, 160, 190, '#d9d9e3', 10, 'center');
    };
    return p;
  }

  function Lock(code) {
    const p = { title: 'CANDADO', help: '↑↓ cambia el número · ←→ elige · E prueba', d: [0, 0, 0], sel: 0 };
    p.key = k => {
      const d = dirOf(k);
      if (d === 'l') p.sel = (p.sel + 2) % 3;
      else if (d === 'r') p.sel = (p.sel + 1) % 3;
      else if (d === 'u') p.d[p.sel] = (p.d[p.sel] + 1) % 10;
      else if (d === 'd') p.d[p.sel] = (p.d[p.sel] + 9) % 10;
      else if (isAct(k)) { if (p.d.join('') === code.join('')) p.win(); else p.fail(); }
    };
    p.draw = c => {
      for (let i = 0; i < 3; i++) {
        const x = 110 + i * 50, y = 100;
        c.fillStyle = '#16161f'; c.fillRect(x - 17, y - 22, 34, 44);
        c.strokeStyle = i === p.sel ? '#e8d44a' : '#6b6b7d'; c.lineWidth = 2; c.strokeRect(x - 17, y - 22, 34, 44);
        UI.txt(c, p.d[i], x, y + 10, '#d9d9e3', 28, 'center');
        if (i === p.sel) { UI.txt(c, '▲', x, y - 28, '#e8d44a', 10, 'center'); UI.txt(c, '▼', x, y + 38, '#e8d44a', 10, 'center'); }
      }
      UI.txt(c, 'Las pistas están en los asientos del vagón', 160, 180, '#8a8a9a', 9, 'center');
    };
    return p;
  }

  function Order(sol) {
    const p = { title: 'LOS PASAJEROS', help: '←→ mover · E elegir y cambiar de lugar', cur: 0, held: -1 };
    let arr; do { arr = shuf(sol); } while (arr.join() === sol.join());
    p.key = k => {
      const d = dirOf(k);
      if (d === 'l') p.cur = (p.cur + 3) % 4;
      else if (d === 'r') p.cur = (p.cur + 1) % 4;
      else if (isAct(k)) {
        if (p.held < 0) p.held = p.cur;
        else {
          [arr[p.held], arr[p.cur]] = [arr[p.cur], arr[p.held]]; p.held = -1;
          if (arr.join() === sol.join()) p.win();
        }
      }
    };
    p.draw = c => {
      UI.txt(c, 'FRENTE', 30, 70, '#8a8a9a', 9, 'center'); UI.txt(c, 'FONDO', 290, 70, '#8a8a9a', 9, 'center');
      arr.forEach((name, i) => {
        const x = 40 + i * 62, y = p.held === i ? 90 : 100;
        c.fillStyle = CM[name]; c.fillRect(x, y + 16, 40, 30);
        c.fillStyle = '#cfcfd8'; c.fillRect(x + 11, y, 18, 16);
        c.fillStyle = '#07070c'; c.fillRect(x + 14, y + 6, 3, 3); c.fillRect(x + 23, y + 6, 3, 3);
        UI.txt(c, name, x + 20, y + 62, '#d9d9e3', 9, 'center');
        if (p.cur === i) { c.strokeStyle = '#e8d44a'; c.lineWidth = 2; c.strokeRect(x - 3, y - 3, 46, 52); }
      });
    };
    return p;
  }

  function Wires(map) {
    const letters = ['A', 'B', 'C', 'D'], names = Object.keys(CM);
    const slots = shuf(names), conn = [-1, -1, -1, -1];
    const p = { title: 'CABLES', help: '↑↓ elegir · E conectar cable con color', l: 0, r: 0, mode: false };
    p.key = k => {
      const d = dirOf(k);
      if (!p.mode) {
        if (d === 'u') p.l = (p.l + 3) % 4; else if (d === 'd') p.l = (p.l + 1) % 4;
        else if (isAct(k)) { p.mode = true; p.r = 0; }
      } else {
        if (d === 'u') p.r = (p.r + 3) % 4; else if (d === 'd') p.r = (p.r + 1) % 4;
        else if (isAct(k)) {
          for (let i = 0; i < 4; i++) if (conn[i] === p.r) conn[i] = -1;
          conn[p.l] = p.r; p.mode = false;
          if (conn.every(v => v >= 0)) {
            if (conn.every((v, i) => slots[v] === map[letters[i]])) p.win();
            else { conn.fill(-1); p.fail(); }
          }
        } else if (k === 'KeyX' || k === 'Escape') p.mode = false;
      }
    };
    p.draw = c => {
      for (let i = 0; i < 4; i++) {
        const ly = 72 + i * 30;
        c.fillStyle = '#16161f'; c.fillRect(62, ly - 10, 24, 20);
        c.strokeStyle = (!p.mode && p.l === i) ? '#e8d44a' : (p.l === i ? '#b0a030' : '#6b6b7d'); c.lineWidth = 2; c.strokeRect(62, ly - 10, 24, 20);
        UI.txt(c, letters[i], 74, ly + 5, '#d9d9e3', 14, 'center');
        c.fillStyle = CM[slots[i]]; c.fillRect(232, ly - 10, 40, 20);
        c.strokeStyle = (p.mode && p.r === i) ? '#e8d44a' : '#07070c'; c.lineWidth = 2; c.strokeRect(232, ly - 10, 40, 20);
      }
      conn.forEach((v, i) => {
        if (v < 0) return;
        c.strokeStyle = CM[slots[v]]; c.lineWidth = 3; c.beginPath(); c.moveTo(86, 72 + i * 30); c.lineTo(232, 72 + v * 30); c.stroke();
      });
      UI.txt(c, p.mode ? 'Elegí el color de destino' : 'Elegí un cable', 160, 192, '#8a8a9a', 9, 'center');
    };
    return p;
  }

  function Clock(h, m) {
    const p = { title: 'RELOJ DE LA ESTACIÓN', help: '↑↓ hora · ←→ minutos · E confirmar', h: 12, m: 0 };
    p.key = k => {
      const d = dirOf(k);
      if (d === 'u') p.h = p.h % 12 + 1; else if (d === 'd') p.h = (p.h + 10) % 12 + 1;
      else if (d === 'r') p.m = (p.m + 5) % 60; else if (d === 'l') p.m = (p.m + 55) % 60;
      else if (isAct(k)) { if (p.h === h && p.m === m) p.win(); else p.fail(); }
    };
    p.draw = c => {
      const cx = 160, cy = 108, r = 46;
      c.strokeStyle = '#d9d9e3'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(cx + Math.sin(a) * (r - 6), cy - Math.cos(a) * (r - 6)); c.lineTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r); c.stroke(); }
      const hand = (deg, len, col, w) => { const a = deg * Math.PI / 180; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); c.stroke(); };
      hand((p.h % 12 + p.m / 60) * 30, 24, '#d9d9e3', 3); hand(p.m * 6, 38, '#b01830', 2);
      UI.txt(c, p.h + ':' + (p.m < 10 ? '0' : '') + p.m, 160, 178, '#e8d44a', 16, 'center');
    };
    return p;
  }

  function Mirror() {
    const G = '#%&@$*?+=~', cols = 5, rows = 4;
    const L = [], Rt = [];
    for (let r = 0; r < rows; r++) { L.push([]); for (let c = 0; c < cols; c++) L[r].push(G[R(G.length)]); }
    for (let r = 0; r < rows; r++) { Rt.push([]); for (let c = 0; c < cols; c++) Rt[r].push(L[r][cols - 1 - c]); }
    const dr = R(rows), dc = R(cols); let nw; do { nw = G[R(G.length)]; } while (nw === Rt[dr][dc]); Rt[dr][dc] = nw;
    const p = { title: 'EL ESPEJO', help: 'Flechas mover · E marcar lo que NO coincide', cx: 0, cy: 0 };
    p.key = k => {
      const d = dirOf(k);
      if (d === 'l') p.cx = (p.cx + cols - 1) % cols; else if (d === 'r') p.cx = (p.cx + 1) % cols;
      else if (d === 'u') p.cy = (p.cy + rows - 1) % rows; else if (d === 'd') p.cy = (p.cy + 1) % rows;
      else if (isAct(k)) { if (p.cx === dc && p.cy === dr) p.win(); else p.fail(); }
    };
    p.draw = c => {
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const xl = 24 + q * 24, xr = 176 + q * 24, y = 60 + r * 24;
        c.fillStyle = '#16161f'; c.fillRect(xl, y, 22, 22); c.fillRect(xr, y, 22, 22);
        UI.txt(c, L[r][q], xl + 11, y + 16, '#9a9aaa', 14, 'center'); UI.txt(c, Rt[r][q], xr + 11, y + 16, '#d9d9e3', 14, 'center');
        if (p.cx === q && p.cy === r) { c.strokeStyle = '#e8d44a'; c.lineWidth = 2; c.strokeRect(xr - 1, y - 1, 24, 24); }
      }
      UI.txt(c, 'REAL', 84, 172, '#8a8a9a', 9, 'center'); UI.txt(c, 'REFLEJO', 236, 172, '#8a8a9a', 9, 'center');
    };
    return p;
  }

  // Vagón 6: lo que recuerda contra lo que pasó (buscar 3 diferencias)
  function Memory() {
    const p = { title: 'EL ESPEJO', help: 'Flechas: mover · E: marcar lo distinto', sel: 3, found: [], end: 0 };
    const spots = [[6, 6, 46, 36], [60, 6, 26, 26], [102, 8, 30, 30], [8, 46, 34, 62], [44, 62, 46, 40], [94, 104, 30, 18]];
    const truth = { 0: 'Ese vidrio lo rompiste vos.', 2: 'Sacaste el martillo.', 4: 'Le diste la mano.' };
    let msg = 'Izquierda: lo que repetís. Derecha: lo que pasó.';
    p.update = dt => { if (p.end > 0) { p.end -= dt; if (p.end <= 0) p.win(); } };
    p.key = k => {
      if (p.end) return;
      const d = dirOf(k);
      if (d === 'l' || d === 'u') p.sel = (p.sel + 5) % 6;
      else if (d === 'r' || d === 'd') p.sel = (p.sel + 1) % 6;
      else if (isAct(k)) {
        if (truth[p.sel]) {
          if (!p.found.includes(p.sel)) p.found.push(p.sel);
          msg = truth[p.sel];
          if (p.found.length === 3) p.end = 2;
        } else { msg = 'Eso fue así.'; p.fail(); }
      }
    };
    const scene = (c, ox, oy, real) => {
      const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(ox + x, oy + y, w, h); };
      r(0, 0, 138, 128, '#1b1823'); r(0, 108, 138, 20, '#2b2a33');
      // ventana
      r(8, 8, 42, 32, '#3a3550'); r(11, 11, 36, 26, '#04040a');
      if (real) { r(20, 17, 18, 16, '#20305a'); [[18, 15], [38, 18], [22, 33], [35, 34], [27, 12]].forEach(q => r(q[0], q[1], 3, 3, '#b8d8ff')); [[14, 42], [24, 45], [40, 43]].forEach(q => r(q[0], q[1], 3, 2, '#b8d8ff')); }
      // reloj
      c.strokeStyle = '#8b8f9c'; c.lineWidth = 2; c.beginPath(); c.arc(ox + 73, oy + 19, 10, 0, 7); c.stroke(); r(72, 12, 2, 8, '#d9d9e3'); r(73, 18, 6, 2, '#b01830');
      // martillo de emergencia en su soporte
      r(104, 10, 26, 28, '#7a1f1f'); r(107, 13, 20, 22, '#2a1014');
      if (!real) { r(115, 16, 4, 16, '#b08858'); r(110, 15, 14, 6, '#c8ccd8'); }
      // la chica
      r(10, 86, 32, 6, '#4a1a26');
      if (typeof Seats !== 'undefined' && Seats.ready) { const z = Seats.size('p1'); Seats.draw(c, 'p1', ox + 25 - z[0] / 2, oy + 108 - z[1]); }
      else { r(20, 60, 12, 12, '#cfcfd8'); r(17, 72, 18, 30, '#555a70'); }
      // él
      if (typeof Art !== 'undefined' && Art.ready) { const z = Art.size('sL'); Art.draw(c, 'sL', ox + 72 - z[0] / 2, oy + 110 - z[1]); }
      else { r(66, 60, 12, 12, '#cfcfd8'); r(64, 72, 16, 34, '#22222c'); }
      if (real) { r(46, 84, 24, 4, '#22222c'); r(41, 83, 6, 6, '#e0b898'); }
      // celular en el piso
      r(102, 109, 16, 8, '#07070c'); r(104, 111, 11, 4, '#9fe8ff');
    };
    p.draw = c => {
      scene(c, 16, 50, false); scene(c, 166, 50, true);
      const q = spots[p.sel];
      c.lineWidth = 1; c.strokeStyle = '#e8d44a';
      c.strokeRect(16 + q[0] + .5, 50 + q[1] + .5, q[2], q[3]); c.strokeRect(166 + q[0] + .5, 50 + q[1] + .5, q[2], q[3]);
      c.strokeStyle = '#3fcf7a'; p.found.forEach(i => { const f = spots[i]; c.strokeRect(166 + f[0] + .5, 50 + f[1] + .5, f[2], f[3]); });
      UI.txt(c, msg, 160, 191, '#d9d9e3', 9, 'center');
      UI.txt(c, 'Diferencias: ' + p.found.length + '/3', 160, 202, '#8a8a9a', 8, 'center');
    };
    return p;
  }

  // Vagón 7: el freno. Siempre se tira a tiempo de ver que no alcanzaba.
  function Brake() {
    const p = { title: 'EL FRENO', help: 'E: tirar del freno', run: -1, over: false };
    p.key = k => { if (isAct(k) && p.run < 0) p.run = 0; };
    p.update = dt => { if (p.run < 0 || p.over) return; p.run += dt; if (p.run >= 6.5) { p.over = true; p.win(); } };
    p.draw = c => {
      const k = p.run < 0 ? 0 : Math.min(1, p.run / 3.5), dist = Math.round(90 * (1 - k));
      c.fillStyle = '#04040a'; c.fillRect(30, 52, 260, 90);
      c.strokeStyle = '#34345a'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, 142); c.lineTo(152, 92); c.moveTo(260, 142); c.lineTo(168, 92); c.stroke();
      const r = 3 + k * k * 34;
      c.fillStyle = 'rgba(255,240,190,.25)'; c.beginPath(); c.arc(160, 92, r * 1.7, 0, 7); c.fill();
      c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(160, 92, r * .7, 0, 7); c.fill();
      c.fillStyle = '#7a1f1f'; c.fillRect(150, 150 + (p.run < 0 ? 0 : 14), 20, 10); c.fillStyle = '#8b8f9c'; c.fillRect(158, 148, 4, 26);
      UI.txt(c, dist + ' m', 40, 66, '#e8d44a', 12);
      UI.txt(c, 'El freno necesita 400 m', 40, 162, '#8a8a9a', 8);
      if (p.run >= 3.5) UI.txt(c, 'NO ALCANZABA', 160, 196, '#e02020', 16, 'center');
    };
    return p;
  }

  // Encadena varios puzzles (vagón final)
  function Chain(fs) {
    let i = 0, cur; const p = { title: '', help: '' };
    const sync = () => { p.title = cur.title + ' (' + (i + 1) + '/' + fs.length + ')'; p.help = cur.help; };
    const load = () => { cur = fs[i](); cur.win = () => { i++; if (i >= fs.length) p.win(); else load(); }; cur.fail = () => p.fail(); sync(); };
    p.update = dt => cur.update && cur.update(dt);
    p.draw = c => cur.draw(c);
    p.key = k => cur.key(k);
    load(); return p;
  }

  return { Simon, Lock, Order, Wires, Clock, Mirror, Memory, Brake, Chain, dirOf, isAct, UI, shuf, R };
})();
