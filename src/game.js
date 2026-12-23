// Motor principal: estados, movimiento, cordura, demonios, vagones e interfaz
(() => {
  'use strict';
  const W = 320, H = 240;
  const cv = document.getElementById('c'), c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  const { UI, dirOf, isAct, shuf } = Puzzles;
  const R = n => Math.floor(Math.random() * n);

  let S = 'title', t = 0, car = 0, cars = [], sanity = 100, timeLeft = 0, timeUp = false, tt = 0;
  let flags, snap = '', num = 1, ending = null, menu = null;   // decisiones y final
  let demons = [], ghosts = [], whisper = { t: 0, s: '', x: 0, y: 0 }, whT = 6, spawnT = 1;
  let advice = [], toast = 0, stepT = 0;   // consejos que le quedan al anciano, aviso de "anotado" y pasos
  let nArm = 0;   // N en el título borra la partida guardada: pide apretarla dos veces
  // lo que queda guardado en el navegador: partida por vagón, finales descubiertos y sonido
  const STORE = 'juanca';
  let data = {};
  try { data = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { data = {}; }
  const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) { /* sin guardado */ } };
  if (data.mute) Sfx.mute(true);
  const saved = () => data.save && data.save.car > 0 && data.save.car < 9 ? data.save : null;
  let shake = 0, flash = 0, puzzle = null, pStun = 0, doorCd = 0, dlg = null, dlgDone = null;
  const held = { u: 0, d: 0, l: 0, r: 0 };
  const P = { x: 18, y: 156, dir: 'down', fr: 0, ft: 0, stun: 0, cool: 0, moving: false };
  // expresiones del retrato (e0..e7 en src/assets.js)
  const F = { NEUTRAL: 0, SURPRISE: 1, CONFUSED: 2, NERVOUS: 3, ANGUISH: 4, TIRED: 5, SLEEPY: 6, SMILE: 7 };
  const SCARES = ['dj0', 'dj1', 'dj2', 'dj3']; let scareK = SCARES[0]; // caras de demonio para los sustos
  const WH = ['no mires atrás', 'NO ESTÁS SOLO', 'ya casi', 'el tren no se detiene', 'te vieron', 'seguí... seguí...', 'nadie baja de este tren', 'están sentados a tu lado'];
  const FL = ['* Un asiento vacío. Está helado.', '* Alguien dejó un sombrero. No tiene dueño.', '* Manchas oscuras en la tela. Mejor no tocar.', '* Una ventanilla empañada. Alguien escribió AYUDA desde afuera.', '* El asiento todavía está tibio.', '* Un boleto viejo. El destino está tachado.', '* Oís una respiración... pero no hay nadie.', '* Un muñeco sin ojos. Te mira igual.'];

  // ---------- luz (oscuridad alrededor del jugador) ----------
  const light = document.createElement('canvas'); light.width = light.height = 400;
  (() => {
    const x = light.getContext('2d'), g = x.createRadialGradient(200, 200, 10, 200, 200, 200);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,.94)');
    x.fillStyle = g; x.fillRect(0, 0, 400, 400);
  })();
  function drawLight(px, py, r) {
    c.drawImage(light, px - r, py - r, r * 2, r * 2);
    c.fillStyle = 'rgba(0,0,0,.94)';
    c.fillRect(0, 0, W, Math.max(0, py - r));
    c.fillRect(0, py + r, W, Math.max(0, H - (py + r)));
    c.fillRect(0, py - r, Math.max(0, px - r), r * 2);
    c.fillRect(px + r, py - r, Math.max(0, W - (px + r)), r * 2);
  }

  // ---------- vagones ----------
  function buildCars() {
    const cols = ['rojo', 'azul', 'verde', 'amarillo'];
    const slot = i => i < 4 ? [40 + 70 * i, 70] : [40 + 70 * (i - 4), 180];   // bancos contra las paredes
    const slip = s => `* Entre los cojines hay una nota: "${s}"`;
    const lay = (term, clues, n) => {
      const o = [], used = [];
      const sk = () => 'sBench2';                                  // modelo de asiento (src/seats.js)
      const pax = () => { let p; do p = R(12); while (used.includes(p) && used.length < 12); used.push(p); return p; };   // pasajero sin repetir en el vagón
      for (let i = 0; i < 8; i++) {
        const [x, y] = slot(i);
        if (i === term) o.push({ x: x + 3, y, w: 20, h: 20, kind: 'terminal', text: ['* Una terminal vieja. La pantalla parpadea en verde.'] });
        else if (clues[i]) o.push({ x: x - 13, y, w: 52, h: 24, wall: i < 4 ? 'top' : 'bot', kind: 'seat', seat: sk(), text: [clues[i]] });
        else { const gh = n >= 1 && R(3) === 0; o.push({ x: x - 13, y, w: 52, h: 24, wall: i < 4 ? 'top' : 'bot', kind: gh ? 'ghost' : 'seat', seat: sk(), pax: gh ? pax() : -1, side: R(2), text: [gh ? '* Un pasajero inmóvil. No respira. Te sigue con la mirada.' : FL[R(FL.length)]] }); }
      }
      return o;
    };
    const num = () => 1 + R(9);
    const out = [];
    // 1 — Simon
    const c1 = [num(), num(), num()];
    const o1 = lay(-1, { 6: slip('Mi primer número es el ' + c1[0] + '.') }, 0);
    Object.assign(o1[1], { kind: 'ghost', pax: 3, side: 1, elder: true });
    o1[6].clue = true;
    out.push({ title: 'El anciano', goal: 'Abrir la puerta del fondo.', story: true, time: 0, code: c1, talk: 0, objs: o1, make: () => Object.assign(Puzzles.Lock(c1), { title: 'CONTROL REMOTO' }),
      intro: ['* El traqueteo te despierta. Son las 3:33.', '* Estás en un tren que no se detiene.', '* Al fondo hay una puerta cerrada. Un anciano viaja solo.', '* (L abre la libreta. M apaga el sonido.)'], done: ['* El celular vibra. La puerta del fondo se abre.'] });
    // 2 — La chica (sin puzzle)
    const o2 = lay(-1, {}, 0);
    Object.assign(o2[2], { kind: 'ghost', pax: 1, side: 0, girl: true });
    out.push({ title: 'La chica', goal: 'La puerta está cerrada. La chica no levanta la vista.', story: true, time: 0, objs: o2,
      intro: ['* Vagón 2. El tren sigue igual de rápido.', '* Una chica viaja sentada, mirando el piso.'] });
    // 3 — Gente llorando, la chica del celular y los cables
    const o3 = lay(3, {}, 0);
    [0, 2, 4, 6, 7].forEach((i, n) => Object.assign(o3[i], { kind: 'ghost', pax: [0, 8, 4, 10, 11][n], side: n % 2, cry: true }));
    Object.assign(o3[1], { kind: 'ghost', pax: 6, side: 1, phoneGirl: true });
    o3[5].tools = true; o3[3].text = ['* Un tablero con cables, al lado de la puerta.'];
    out.push({ title: 'Los cables', goal: 'Abrir la puerta. Hay un tablero con cables.', time: 150, needTool: true, ignored: 0, objs: o3, make: cutPuzzle,
      intro: ['* Qué tren más raro.', '* Vagón 3. Hay mucha gente. Varios están llorando.'], done: ['* Un chasquido. La puerta se abre.', '* Guardás el alicate. Por las dudas.'] });
    // 4 — Cables
    const names = shuf(cols), map = { A: names[0], B: names[1], C: names[2], D: names[3] };
    // 4 — La llave y los colores
    const tones = ['rojo', 'azul', 'verde', 'amarillo', 'violeta'], digits = shuf([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
    const said = [0, 0, 0, 0].map(() => R(5)), keyCode = said.map(i => digits[i]);
    const o4 = lay(-1, {}, 0);
    [0, 5, 2, 3].forEach((slot, n) => Object.assign(o4[slot], { kind: 'ghost', pax: [5, 9, 11, 0][n], side: n % 2,
      text: [['* "Ayer soñé todo de color ' + tones[said[0]] + '."', '* "Mi color es el ' + tones[said[1]] + '. No me preguntes por qué."', '* "...Lo último que vi fue algo ' + tones[said[2]] + '."', '* "Si tengo que elegir uno... ' + tones[said[3]] + '."'][n]] }));
    [0, 5, 2, 3].forEach((slot, n) => { o4[slot].note = (slot < 4 ? 'Arriba' : 'Abajo') + ', banco ' + (slot % 4 + 1) + ': ' + tones[said[n]] + '.'; });
    o4[4].note = 'Colores: ' + tones.map((c, i) => c + ' ' + digits[i]).join(' · ') + '. Leer de izquierda a derecha, sin importar el lado.';
    o4[4].text = ['* Entre los cojines hay una hoja de instrucciones.', '* "Cada color es un número: ' + tones.map((c, i) => c + ' ' + digits[i]).join(', ') + '."', '* "Preguntá a los pasajeros y leelos de izquierda a derecha, sin importar de qué lado estén."'];
    out.push({ title: 'La llave', goal: 'La llave pide cuatro números.', time: 150, keyCode, objs: o4, make: () => keyPad(keyCode),
      intro: ['* Vagón 4. ...', '* Hay algo tirado en el piso. La puerta tiene una ranura para una llave.'], done: ['* La llave parpadea en verde.', '* La puerta se abre.'] });
    // 5 en adelante: src/story.js
    out.push(...Story.cars({ say, choose, lay, F, openPuzzle, end, note, pos: () => ({ x: P.x + 4, y: P.y }), sfx: Sfx, flags: () => flags }));
    out.forEach(o => { o.solved = false; o.notes = o.notes || []; });
    return out;
  }

  // ---------- flujo ----------
  const ADVICE = ['Quien corre detrás del tren descubre que tiene piernas. Quien lo alcanza, que no sabía adónde iba.', 'Una puerta cerrada es solo una pared con ambiciones.', 'No mires la hora, muchacho. Ella tampoco te mira a vos.', 'El que se sienta del lado de la ventana cree que elige el paisaje.', 'La sopa enseña paciencia. El tenedor, humildad.', 'Todos bajan en alguna estación. Lo raro es subir.'];
  function talkElder() {
    const cd = cars[car], v = x => '* "' + x + '"', k = cd.code;
    if (cd.gave) return say([v('Ya te lo dije: ' + k[1] + ' y ' + k[2] + '. En ese orden, después del tuyo.')]);
    if (cd.note) {
      cd.gave = true; note('El anciano: los otros dos son ' + k[1] + ' y ' + k[2] + ', en ese orden.');
      return say(cd.hit ? ['* El anciano no te mira.', '* ...', v(k[1] + ' y ' + k[2] + '. Tomalos y dejá que el silencio haga lo suyo.')]
        : [v('Ah, encontraste un número. Uno solo siempre se siente incompleto.'), '* ...', v('Los que le faltan son ' + k[1] + ' y ' + k[2] + '. Como los calcetines, nunca vienen solos.')]);
    }
    if (cd.hit) return say(['* No debería seguir hablándole.']);
    cd.talk++;
    if (cd.talk >= 5) return say([v('Te lo advertí.')], () => { S = 'blackout'; tt = 0; cd.hit = true; Sfx.scare(); });
    const tip = advice.splice(R(advice.length), 1)[0]; if (tip) flags.heard.push(tip);
    const lines = [...(cd.talk % 2 === 0 ? ['* ...'] : []), v(tip || 'Ya no me quedan consejos.')];
    if (cd.talk === 3) lines.push(v('Se me está acabando la paciencia, muchacho.'));
    if (cd.talk === 4) lines.push('* Aprieta el bastón. No parpadea.');
    say(lines);
  }
  // susto sin salir del diálogo: la última línea queda en pantalla y el demonio se ve 1,5 s
  let pause = null;
  function glimpse(text, done) {
    say([text]); dlg.shown = dlg.lines[0].t.length;
    cars[car].demon = true; Sfx.scare(); shake = 0.3;
    pause = { lock: 1.5, done }; S = 'pause';
  }
  function talkGirl() {
    const cd = cars[car], she = x => '* Chica: "' + x + '"';
    if (cd.solved) return say([she('Creo que me bajo en la próxima. Siempre digo lo mismo.')]);
    say([she('Ah, hola. ¿Vos también vas hasta el final?'),
      she('Yo me levanto, tomo el tren, vuelvo, duermo. Ayer fue igual. Mañana creo que ya pasó.'),
      she('...'),
      she('Antes contaba las estaciones. Ahora no sé para qué.'),
      she('Si un día no subo, el asiento lo ocupa otro. Ni se va a enfriar.'),
      she('...'),
      she('Perdón. No es nada. Es que nunca cambia nada.')], () => choose('¿Qué le decís?', ['¿Cuántas estaciones llegaste a contar?', 'Ya va a mejorar.', 'Quedarte callado.'], i => {
      flags.girl = ['estaciones', 'mejora', 'callado'][i];
      const reply = she(['...Once. Siempre me duermo en la once. Nunca me lo habían preguntado.', 'Sí. Eso dicen.', '...'][i]);
      say([reply], () => glimpse(reply, () => say(['* "¿¡Viste eso!?"', she('...'), she('No.'), '* ...', '* Creo que no dormí bien hoy.', '* La puerta del fondo se abre sola.'],
        () => { cd.solved = true; Sfx.good(); })));
    }));
  }
  // cortar el cable que indica el manual: vale la primera regla que se cumpla
  function cutPuzzle() {
    const col = { R: '#d03040', Z: '#3060d0', V: '#30a050', A: '#e0c030', M: '#9040b0' }, keys = Object.keys(col);
    const names = { R: 'rojo', Z: 'azul', V: 'verde', A: 'amarillo', M: 'violeta' };
    const solve = w => {
      const q = w.join(''), a = q.indexOf('VZV');
      if (a >= 0 && q.indexOf('M', a + 3) >= 0) return 2;
      const b = q.indexOf('RR'); if (b >= 0) return b + 1;
      return w[6] === 'A' ? 0 : 3;
    };
    const rule = R(4); let w;
    for (;;) {
      w = Array.from({ length: 7 }, () => keys[R(5)]);
      if (rule === 0) { const i = R(4); w.splice(i, 3, 'V', 'Z', 'V'); }
      const q = w.join(''), a = q.indexOf('VZV');
      const got = a >= 0 && q.indexOf('M', a + 3) >= 0 ? 0 : q.includes('RR') ? 1 : w[6] === 'A' ? 2 : 3;
      if (got === rule) break;
    }
    const manual = ['Manual de cables para', 'puertas de un vagón', '', '1. Si hay verde, azul,', 'verde seguidos y más', 'abajo un violeta:', 'cortá el 3er cable.', '2. Si no, si hay dos', 'rojos seguidos: cortá', 'el segundo de ellos.', '3. Si no, si el último', 'es amarillo: cortá el 1º.', '4. Si no: cortá el 4º.'];
    const p = { title: 'CABLES', help: '↑↓ elige · E corta', sel: 0 };
    p.key = k => {
      const d = Puzzles.dirOf(k);
      if (d === 'u') p.sel = (p.sel + 6) % 7;
      else if (d === 'd') p.sel = (p.sel + 1) % 7;
      else if (isAct(k)) { if (p.sel === solve(w)) p.win(); else p.fail(); }
    };
    p.draw = c => {
      w.forEach((k, i) => {
        const y = 52 + i * 21;
        c.fillStyle = col[k]; c.fillRect(24, y, 100, 5);
        UI.txt(c, (i + 1) + '', 14, y + 6, '#d9d9e3', 9, 'center');
        UI.txt(c, names[k], 74, y + 15, '#8a8a9a', 8, 'center');
        if (i === p.sel) { c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(21.5, y - 3.5, 106, 12); UI.txt(c, '✂', 138, y + 7, '#e8d44a', 14, 'center'); }
      });
      c.fillStyle = '#d8d0b8'; c.fillRect(152, 49, 154, 154);
      manual.forEach((l, i) => UI.txt(c, l, 156, 59 + i * 11, i < 2 ? '#7a1f1f' : '#1c1622', 9));
    };
    return p;
  }
  // llave con teclado para la combinación
  function keyPad(code) {
    const p = { title: 'LLAVE', help: '↑↓ número · ←→ elige · E prueba', d: code.map(() => 0), sel: 0 }, n = code.length;
    p.key = k => {
      const d = Puzzles.dirOf(k);
      if (d === 'l') p.sel = (p.sel + n - 1) % n;
      else if (d === 'r') p.sel = (p.sel + 1) % n;
      else if (d === 'u') p.d[p.sel] = (p.d[p.sel] + 1) % 10;
      else if (d === 'd') p.d[p.sel] = (p.d[p.sel] + 9) % 10;
      else if (isAct(k)) { if (p.d.join('') === code.join('')) p.win(); else p.fail(); }
    };
    p.draw = c => p.d.forEach((v, i) => {
      const x = 85 + i * 50;
      c.fillStyle = '#16161f'; c.fillRect(x - 17, 90, 34, 44);
      c.strokeStyle = i === p.sel ? '#e8d44a' : '#6b6b7d'; c.lineWidth = 2; c.strokeRect(x - 17, 90, 34, 44);
      UI.txt(c, v, x, 122, '#d9d9e3', 28, 'center');
    });
    return p;
  }
  // golpe: negro, y después la imagen vuelve de a poco, borrosa
  function updateBlackout(dt) {
    tt += dt;
    const k = Math.max(0, Math.min(1, (tt - 2) / 3));
    c.canvas.style.filter = tt < 5 ? `brightness(${k}) blur(${(1 - k) * 8}px)` : '';
    if (tt >= 5) { S = 'play'; hurt(10); say(['* ...', '* ¿Cuánto tiempo pasó? Te duele la cabeza.']); }
  }
  let speaker = null;
  const NAMES = ['Pasajero', 'Pasajera', 'Chica de pelo rosa', 'Anciano', 'Encapuchado', 'Pasajero de anteojos', 'Chica del celular', 'Chico de pelo blanco', 'Pasajera', 'Pasajera', 'Pasajera', 'Pasajero'];
  const noFlags = () => ({ girl: '', cry: '', own: 0, code: null, motive: '', msg: '', sat: false, said: '', heard: [] });
  function start(from) {
    flags = Object.assign(noFlags(), from && from.flags); advice = ADVICE.filter(a => !flags.heard.includes(a)); cars = buildCars();
    car = from ? from.car : 0; num = from ? from.num : 1; sanity = from ? Math.max(40, from.sanity) : 100; ending = null; setupCar();
  }
  const newGame = () => start(null);
  function setupCar() { speaker = null;
    const cd = cars[car]; snap = JSON.stringify(flags); timeLeft = cd.time; timeUp = false; demons = []; ghosts = []; puzzle = null; pStun = 0; doorCd = 2;
    whisper = { t: 0, s: '', x: 0, y: 0 }; whT = 6; toast = 0; Scenes.reset();
    Object.assign(P, { x: 18, y: 156, dir: 'right', stun: 0, cool: 0 }); S = 'trans'; tt = 1.8;
    data.save = { car, num, sanity, flags: JSON.parse(snap) }; persist();
  }
  function retryCar() { sanity = 55; flags = JSON.parse(snap); cars[car].solved = false; if (cars[car].reset) cars[car].reset(); setupCar(); }
  // habla el pasajero solo en las líneas entre comillas (o si es la línea de la chica); el resto es Juanca
  function npcOf(L) {
    const o = speaker; if (!o) return null;
    const talks = o.girl ? L.includes('Chica:') : L.startsWith('* "') && !L.includes('Viste eso');
    if (!talks) return null;
    if (o.cry) return { i: 12, name: 'Pasajero gris' };
    if (o.pax == null || o.pax < 0) return null;
    return { i: o.pax, name: o.girl ? 'Chica' : NAMES[o.pax] };
  }
  // cada línea queda como {t, who}: quién habla se decide al decirla (who null = Juanca)
  function say(lines, done, face) { dlg = { lines: lines.map(L => typeof L === 'string' ? { t: L, who: npcOf(L) } : L), i: 0, shown: 0, face: face == null ? null : face }; dlgDone = done || null; S = 'dialog'; }
  function note(text) { const cd = cars[car]; if (cd.notes.includes(text)) return; cd.notes.push(text); toast = 2.4; Sfx.note(); }
  function advance() {
    const L = dlg.lines[dlg.i].t;
    if (dlg.shown < L.length) { dlg.shown = L.length; return; }
    dlg.i++; dlg.shown = 0;
    if (dlg.i >= dlg.lines.length) { const d = dlgDone; dlg = null; dlgDone = null; S = 'play'; if (d) d(); }
  }
  function hurt(n) { if (S === 'over') return; sanity = Math.max(0, sanity - n); if (sanity <= 0) { S = 'over'; dlg = null; Sfx.scare(); } }
  function openPuzzle() {
    const cd = cars[car];
    if (!puzzle) { puzzle = cd.make(); puzzle.win = onWin; puzzle.fail = onFail; }
    S = 'puzzle';
  }
  function onWin() { const cd = cars[car]; if (cd.code) flags.code = cd.code; if (cd.win) cd.win(puzzle); cd.solved = true; sanity = Math.min(100, sanity + 10); Sfx.good(); puzzle = null; S = 'play'; say(cd.done, cd.after || null, F.SMILE); }
  function onFail() { const cd = cars[car]; cd.fails = (cd.fails || 0) + 1; hurt(8); Sfx.bad(); shake = 0.4; flash = 0.1; }
  function nextCar() {
    car = cars[car].next ? cars[car].next() : car + 1; num++; sanity = Math.min(100, sanity + 5); setupCar();
  }
  function end(k) {
    ending = k; dlg = null; S = 'win'; tt = 1.4;   // un respiro para no saltear el final sin querer
    data.found = [...new Set([...(data.found || []), k])]; data.save = null; persist(); Sfx.ending(k === 'dos' || k === 'solo' || k === 'avisa');
  }
  // pregunta con opciones (arranca trabada un instante: que un E de más no elija solo)
  function choose(q, opts, cb) { menu = { q, opts, sel: 0, cb, lock: 0.35 }; S = 'choice'; }
  function choiceKey(code) {
    const d = dirOf(code), n = menu.opts.length;
    if (d === 'u' || d === 'l') { menu.sel = (menu.sel + n - 1) % n; Sfx.tick(); }
    else if (d === 'd' || d === 'r') { menu.sel = (menu.sel + 1) % n; Sfx.tick(); }
    else if (isAct(code) && menu.lock <= 0) { const m = menu; menu = null; S = 'play'; held.u = held.d = held.l = held.r = 0; m.cb(m.sel); }
  }
  function drawChoice() {
    const rows = menu.opts.map(o => wrap(o, 46)), h = 32 + rows.reduce((a, r) => a + r.length * 13 + 2, 0), y0 = 237 - h;
    c.fillStyle = '#000'; c.fillRect(8, y0, 304, h); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(9.5, y0 + 1.5, 301, h - 3);
    UI.sanity = 100;   // las opciones siempre se leen bien: de ellas depende el final
    UI.txt(c, menu.q, 18, y0 + 17, '#8a8a9a', 10);
    let y = y0 + 32;
    rows.forEach((r, i) => {
      const on = i === menu.sel;
      r.forEach((ln, j) => { UI.txt(c, (j ? '  ' : on ? '♥ ' : '  ') + ln, 18, y, on ? '#e8d44a' : '#fff', 10); y += 13; });
      y += 2;
    });
    UI.sanity = sanity;
  }
  // libreta: el objetivo del vagón y las pistas que ya viste (abrirla detiene el tiempo)
  function drawNotes() {
    const cd = cars[car];
    c.fillStyle = '#d8d0b8'; c.fillRect(20, 24, 280, 204); c.strokeStyle = '#4a3a28'; c.lineWidth = 2; c.strokeRect(20, 24, 280, 204);
    c.fillStyle = '#b0445a'; c.fillRect(34, 26, 1, 200);
    UI.sanity = 100;
    UI.txt(c, 'LIBRETA', 165, 40, '#3a2f22', 11, 'center');
    let y = 56;
    wrap(cd.solved ? 'La puerta está abierta.' : cd.goal, 41).forEach(l => { UI.txt(c, l, 40, y, '#7a1f1f', 10); y += 12; });
    y += 5;
    if (!cd.notes.length) UI.txt(c, 'Todavía no anotaste nada.', 40, y, '#6b6050', 9);
    cd.notes.forEach(n => wrap(n, 45).forEach((l, i) => { if (y < 208) { UI.txt(c, (i ? '  ' : '· ') + l, 40, y, '#1c1622', 9); y += 11; } }));
    UI.txt(c, '[L] cerrar · el tiempo está detenido', 165, 221, '#6b6050', 8, 'center');
    UI.sanity = sanity;
  }
  const target = () => sanity < 30 ? Math.min(6, 1 + Math.floor((30 - sanity) / 5)) : 0;

  // ---------- colisiones / interacción ----------
  function blocked(x, y) {
    const cd = cars[car], inDoor = cd.solved && y >= 138 && y <= 162, maxX = inDoor ? 318 : 296;
    if (x < 12 || x > maxX || y < 93 || y > 190) return true;
    return cd.objs.some(o => o.kind === 'terminal' && x < o.x + o.w && x + 8 > o.x && y < o.y + o.h && y + 6 > o.y);
  }
  function near() {
    const px = P.x + 4, dist = o => Math.abs(o.x + o.w / 2 - px);
    return cars[car].objs.filter(o => dist(o) < o.w / 2 + 8 && (o.y < 128 ? P.y < 106 : P.y > 168))
      .sort((a, b) => dist(a) - dist(b))[0] || null;
  }
  function interact() {
    const cd = cars[car];
    if (cd.code && !cd.phone && Math.hypot(P.x + 4 - 160, P.y - 140) < 16) { cd.phone = true; Sfx.good(); speaker = null; note('Un celular con un "Control remoto". Pide tres números.'); return say(['* Un celular tirado. Tiene una sola aplicación: "Control remoto".', '* Se abre con E cuando no tengas nada cerca. Se maneja con las flechas.'], openPuzzle); }
    if (cd.keyCode && !cd.key && Math.hypot(P.x + 4 - 200, P.y - 140) < 16) { cd.key = true; Sfx.good(); speaker = null; note('Una llave con teclado. Pide cuatro números.'); return say(['* Una llave con un teclado diminuto. Pide cuatro números.', '* Se abre con E cuando no tengas nada cerca.'], openPuzzle); }
    speaker = null;
    const o = near(); if (o && o.kind === 'ghost') speaker = o;
    if (cd.interact && cd.interact(o)) return;
    if (!o) { if ((cd.phone || cd.key) && !cd.solved) openPuzzle(); return; }
    if (o.elder) return talkElder();
    if (o.girl) return talkGirl();
    if (o.cry && !flags.cry) return say(['* "¿Vos sabés cuánto falta?"'], () => choose('¿Qué le decís?', ['No sé. Nos fijamos juntos.', 'Falta poco.', 'Seguir de largo.'], i => {
      flags.cry = ['juntos', 'poco', 'nada'][i];
      say([['* Se seca la cara y mira la ventana con vos un rato.', '* "Eso me dijeron la otra vez."', '* No insiste.'][i]]);
    }));
    if (o.cry) return say([['* Llora sin hacer ruido.', '* "No era mi parada...", repite entre lágrimas.', '* Se tapa la cara. No quiere que lo mires.', '* "¿Vos sabés cuánto falta?" No espera respuesta.'][R(4)]]);
    if (o.phoneGirl) return say(++cd.ignored < 3 ? ['* La chica sigue mirando el celular.', '* ...'] : ['* ...', '* No creo que me vaya a responder.']);
    if (o.tools && !cd.tool) { cd.tool = true; Sfx.good(); note('Tenés un alicate y el manual de cables.'); return say(['* Entre los cojines hay un alicate y un librito.', '* "Manual de cables para puertas de un vagón".', '* Qué conveniente.']); }
    if (o.kind === 'terminal' && cd.needTool && !cd.tool) note('Los cables piden una herramienta. Capaz hay algo en los asientos.');
    if (o.kind === 'terminal' && cd.needTool && !cd.tool) return say(['* Un montón de cables. Sin una herramienta no puedo hacer nada.']);
    if (o.clue) { cd.note = true; note('Una nota en un asiento: "Mi primer número es el ' + cd.code[0] + '."'); }
    if (o.note) note(o.note);
    if (o.kind === 'terminal') { if (cars[car].solved) say(['* La terminal está apagada. Ya hiciste lo que tenías que hacer.']); else say(o.text, openPuzzle); }
    else say(o.text, null, o.kind === 'ghost' ? F.SURPRISE : null);
  }

  // ---------- update ----------
  function tick(dt) {
    const cd = cars[car];
    if (cd.story) return;
    if (!cd.solved) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        timeLeft = 0;
        if (!timeUp) { timeUp = true; whisper = { t: 3, s: 'SE ACABÓ EL TIEMPO', x: 80, y: 120 }; Sfx.scare(); shake = 0.5; }
        hurt(2.2 * dt);
      }
    }
    const n = target();
    spawnT -= dt;
    if (demons.length < n && spawnT <= 0) {
      spawnT = 2.5; const side = R(4);
      demons.push({ x: side === 0 ? 0 : side === 1 ? 300 : R(300), y: side === 2 ? 64 : side === 3 ? 200 : 64 + R(140), ph: Math.random() * 6, face: 1 });
    }
    if (demons.length > n && Math.random() < dt) demons.pop();
    if (sanity < 60 && Math.random() < dt * (0.6 - sanity / 100)) ghosts.push({ x: 20 + R(260), y: 70 + R(120), t: 0.25 + Math.random() * 0.3, k: R(4) });
    ghosts.forEach(g => g.t -= dt); ghosts = ghosts.filter(g => g.t > 0);
    if (sanity < 55) { whT -= dt; if (whT <= 0) { whT = 5 + Math.random() * 7; whisper = { t: 2, s: WH[R(WH.length)], x: 20 + R(150), y: 60 + R(150) }; Sfx.whisper(); } }
  }
  function updatePlay(dt) {
    const cd = cars[car]; doorCd -= dt; P.cool -= dt;
    if (P.stun > 0) P.stun -= dt;
    else {
      let dx = (held.r ? 1 : 0) - (held.l ? 1 : 0), dy = (held.d ? 1 : 0) - (held.u ? 1 : 0);
      if (sanity < 18 && Math.sin(t * 0.7) > 0.3) { dx = -dx; dy = -dy; }
      if (dx || dy) {
        const l = Math.hypot(dx, dy), sp = 70 * dt;
        dx = dx / l * sp; dy = dy / l * sp;
        if (Math.abs(dx) > Math.abs(dy)) P.dir = dx > 0 ? 'right' : 'left'; else if (dy) P.dir = dy > 0 ? 'down' : 'up';
        if (!blocked(P.x + dx, P.y)) P.x += dx;
        if (!blocked(P.x, P.y + dy)) P.y += dy;
        P.ft += dt; P.fr = Math.floor(P.ft * 10) % 4; P.moving = true;
        stepT -= dt; if (stepT <= 0) { stepT = 0.3; Sfx.step(); }
      } else { P.moving = false; P.fr = 0; }
    }
    // con la puerta abierta, si vas hacia la derecha el personaje se encamina solo al centro de la puerta
    if (cd.solved && held.r && P.x > 250 && Math.abs(P.y - 156) > 1) { const ny = P.y + (156 - P.y) * Math.min(1, dt * 5); if (!blocked(P.x, ny)) P.y = ny; }
    if (cd.solved && P.x >= 300 && !cd.onDoor) { nextCar(); return; }
    if (cd.onDoor && !cd.solved && P.x >= 292 && P.y >= 120 && P.y <= 180 && doorCd <= 0) { doorCd = 3; cd.onDoor(); return; }
    if (!cd.solved && P.x >= 292 && P.y >= 134 && P.y <= 164 && doorCd <= 0) { doorCd = 5; say(['* La puerta no cede. Algo en este vagón la mantiene cerrada.']); return; }
    const sp = 18 + Math.max(0, 30 - sanity) * 0.8;
    demons.forEach(d => {
      const a = Math.atan2(P.y - 4 - d.y - 8, P.x + 4 - d.x - 8) + Math.sin(t * 3 + d.ph) * 0.6;
      d.x += Math.cos(a) * sp * dt; d.y += Math.sin(a) * sp * dt;
      const side = P.x + 4 - (d.x + 8); if (Math.abs(side) > 3) d.face = side > 0 ? 1 : -1;
      if (P.cool <= 0 && Math.hypot(P.x + 4 - d.x - 8, P.y - 4 - d.y - 8) < 11) {
        P.stun = 0.7; P.cool = 1.4; hurt(3); shake = 0.5; flash = 0.12; Sfx.scare(); scareK = SCARES[R(4)];
        const a2 = Math.atan2(d.y - P.y, d.x - P.x); d.x += Math.cos(a2) * 24; d.y += Math.sin(a2) * 24;
      }
    });
  }
  function updatePuzzle(dt) {
    if (pStun > 0) { pStun -= dt; return; }
    const n = demons.length;
    if (n > 0 && Math.random() < n * 0.1 * dt) { pStun = 0.9; flash = 0.15; shake = 0.5; Sfx.scare(); hurt(1.5); scareK = SCARES[R(4)]; }
    if (puzzle && puzzle.update) puzzle.update(dt);
  }
  function update(dt) {
    const cd = cars[car];
    t += dt; Sfx.update(sanity, dt, S !== 'title' && !!cd && cd.mood === 'warm'); UI.sanity = sanity;
    shake = Math.max(0, shake - dt * 3); flash = Math.max(0, flash - dt); whisper.t -= dt; toast -= dt; nArm -= dt;
    if (cd) { if (!cd.solved) cd.opened = false; else if (!cd.opened) { cd.opened = true; Sfx.door(); } }   // la puerta se oye al abrirse
    if (S === 'play' || S === 'puzzle') tick(dt);
    if (S === 'play') updatePlay(dt);
    else if (S === 'puzzle') updatePuzzle(dt);
    else if (S === 'choice') menu.lock -= dt;
    else if (S === 'pause') { pause.lock -= dt; if (pause.lock <= 0) cars[car].demon = false; }
    else if (S === 'win') tt -= dt;
    else if (S === 'dialog') {
      const L = dlg.lines[dlg.i].t, b = Math.floor(dlg.shown);
      dlg.shown = Math.min(L.length, dlg.shown + dt * 38);
      if (Math.floor(dlg.shown) > b && Math.floor(dlg.shown) % 3 === 0) Sfx.blip();
    } else if (S === 'blackout') updateBlackout(dt);
    else if (S === 'trans') { tt -= dt; if (tt <= 0) { S = 'play'; say(cars[car].intro); } }
  }

  // ---------- entrada ----------
  addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    Sfx.init();
    if (e.code === 'KeyM' && !e.repeat) { data.mute = Sfx.mute(!data.mute); persist(); return; }
    const d = dirOf(e.code); if (d) held[d] = 1;
    const act = isAct(e.code), cancel = e.code === 'KeyX' || e.code === 'Escape';
    if (e.repeat && (act || cancel)) return;
    const book = e.code === 'KeyL' || e.code === 'KeyQ';
    if (S === 'title') {
      if (act) { nArm = 0; start(saved()); }
      else if (e.code === 'KeyN' && !e.repeat) { if (!saved() || nArm > 0) { nArm = 0; newGame(); } else { nArm = 3; Sfx.tick(); } }
    }
    else if (S === 'over') { if (act) retryCar(); else if (cancel) newGame(); }
    else if (S === 'win') { if (act && tt <= 0) { S = 'title'; sanity = 100; } }
    else if (S === 'dialog') { if (act) advance(); }
    else if (S === 'choice') choiceKey(e.code);
    else if (S === 'pause') { if (act && pause.lock <= 0) pause.done(); }
    else if (S === 'play') { if (act) interact(); else if (book && !e.repeat) { S = 'notes'; toast = 0; Sfx.tick(); } }
    else if (S === 'notes') { if ((book || act || cancel) && !e.repeat) { S = 'play'; Sfx.tick(); } }
    else if (S === 'puzzle') {
      if (pStun > 0) return;
      if (cancel && !(puzzle.mode)) S = 'play'; else puzzle.key(e.code);
    }
  });
  addEventListener('keyup', e => { const d = dirOf(e.code); if (d) held[d] = 0; });
  addEventListener('blur', () => { held.u = held.d = held.l = held.r = 0; });

  // ---------- dibujo ----------
  function wrap(s, n) {
    const out = []; let line = '';
    s.split(' ').forEach(w => { if ((line + ' ' + w).trim().length > n) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
    if (line) out.push(line); return out;
  }
  // dibuja un sprite del atlas centrado en cx con los pies en fy (el atlas deja 2 px de margen para el contorno)
  function drawFeet(k, cx, fy, flip) {
    const sz = Art.size(k), x = cx - sz[0] / 2, y = fy - sz[1] + 2;
    if (flip) { c.save(); c.translate(cx * 2, 0); c.scale(-1, 1); Art.draw(c, k, x, y); c.restore(); }
    else Art.draw(c, k, x, y);
    return y;
  }
  // asiento (src/seats.js) y, si es un fantasma, el pasajero sentado encima (en un sillón doble se sienta de un lado)
  // velo gris sobre el que llora, con lágrimas que caen
  function drawCry(o) {
    const x = Math.round(o.x + o.w / 2 + (o.side ? 14 : -14)), y = o.y < 128 ? 62 : 180;
    c.fillStyle = 'rgba(150,150,160,.35)'; c.beginPath(); c.ellipse(x, y + (o.y < 128 ? 18 : 6), 10, o.y < 128 ? 22 : 12, 0, 0, 7); c.fill();
    c.fillStyle = '#8fd0ff'; [-4, 4].forEach((d, i) => c.fillRect(x + d, y + 8 + Math.floor((t * 14 + i * 5) % 12), 1, 2));
  }
  // cuadro del que llora: filas 0 y 2 llorando; si el jugador se acerca, levanta la cabeza (1) o mira por encima del hombro (3)
  function cryFrame(o, back) {
    const near = Math.abs(P.x + 4 - o.x - o.w / 2) < 34 && (back ? P.y > 165 : P.y < 115);
    o.look = Math.max(0, Math.min(3, (o.look || 0) + (near ? 0.07 : -0.07)));
    const loop = Math.floor(t * 3 + o.x / 17) % 4;
    return (back ? 8 : 0) + (o.look > 0 ? 4 + Math.floor(o.look) : loop);
  }
  // espalda (b0..b6) que corresponde a cada pasajero; 0, 2 y 11 no tienen: van en los bancos de arriba
  const BACK = { 1: 0, 3: 1, 4: 6, 5: 2, 6: 3, 7: 4, 8: 5, 9: 0, 10: 5 };
  function drawSeat(o) {
    const cx = o.x + o.w / 2, gh = o.kind === 'ghost' && o.pax >= 0, dx = o.side ? 14 : -14;
    if (o.wall === 'top') {            // contra la pared de arriba: se ve de frente
      const sz = Seats.size(o.seat), base = 92;
      Seats.draw(c, o.seat, cx - sz[0] / 2, base - sz[1]);
      if (o.cry && Cry.ready) Cry.draw(c, cryFrame(o, false), cx + dx, base + 3);
      else if (gh) { const k = 'p' + o.pax, p = Seats.size(k); Seats.draw(c, k, cx + dx - p[0] / 2, base + 3 - p[1]); }
      return;
    }
    // contra la pared de abajo: mira al pasillo, así que se ve el respaldo y la espalda del pasajero
    const x = Math.round(cx) - 31, y = 194;
    if (o.cry && Cry.ready) Cry.draw(c, cryFrame(o, true), cx + dx, y + 8);
    else if (gh) { const k = 'b' + BACK[o.pax], p = Seats.size(k); Seats.draw(c, k, cx + dx - p[0] / 2, y + 8 - p[1]); }
    Seats.draw(c, 'sBack', x, y);
  }
  // baranda horizontal con manijas que se mecen y caños verticales entre los bancos
  function drawRail(y, y0, y1) {
    c.fillStyle = '#8b8f9c'; c.fillRect(16, y, 288, 2);
    for (let x = 34; x < 300; x += 23) {
      const s = Math.round(Math.sin(t * 2.2 + x * 0.02));
      c.fillStyle = '#5a5d68'; c.fillRect(x, y + 2, 1, 5);
      c.strokeStyle = '#b4b8c4'; c.lineWidth = 1; c.strokeRect(x - 1.5 + s, y + 7.5, 4, 4);
    }
    [97, 167, 237].forEach(x => { c.fillStyle = '#0c0a10'; c.fillRect(x - 1, y0, 4, y1 - y0); c.fillStyle = '#8b8f9c'; c.fillRect(x, y0, 2, y1 - y0); });
  }

  // caminando: 4 cuadros por dirección · parado de frente/espalda: respira (4 cuadros) · parado de lado: pose quieta
  function playerFrame() {
    const D = { down: 'F', up: 'B', left: 'L', right: 'R' }[P.dir], mv = P.moving && P.stun <= 0;
    return mv ? 'w' + D + (P.fr & 3) : (D === 'F' || D === 'B') ? 'i' + D + (Math.floor(t * 2.5) & 3) : 's' + D;
  }
  function drawPlayer() {
    const cx = Math.round(P.x + 4), fy = Math.round(P.y + 1);
    if (!Art.ready) { c.drawImage(Sprites.player[P.dir][P.fr % 2], cx - 5, fy - 13); return; }
    const y = drawFeet(playerFrame(), cx, fy, false);
    if (P.stun > 0) UI.txt(c, '!', cx, y - 1, '#e02020', 14, 'center');
    else if (whisper.t > 0) UI.txt(c, '?', cx, y - 1, '#e8d44a', 12, 'center');
  }
  // demonio caminando (el sprite mira a la derecha; se espeja si el jugador está a su izquierda)
  function drawDemon(d) {
    const cx = Math.round(d.x + 8), fy = Math.round(d.y + 13);
    if (!Art.ready) { c.drawImage(Sprites.demon, Math.round(d.x), Math.round(d.y)); return; }
    drawFeet('dw' + (Math.floor(t * 8 + d.ph) % 5), cx, fy, d.face < 0);
  }
  // cara de demonio a pantalla (sustos / game over); si el atlas no cargó, usa el demonio dibujado por código
  function scare(k, x, y, s, alpha) {
    c.globalAlpha = alpha;
    const sz = Art.size(k);
    if (Art.ready && sz[0]) Art.draw(c, k, x - sz[0] * s / 2, y - sz[1] * s / 2, sz[0] * s, sz[1] * s);
    else c.drawImage(Sprites.demon, x - 8 * s * 4, y - 8 * s * 4, 16 * s * 4, 16 * s * 4);
    c.globalAlpha = 1;
  }
  let seatsDemon = null;
  function drawWorld() {
    const cd = cars[car], blink = Math.floor(t * 2) % 2 === 0;
    c.fillStyle = '#17141f'; c.fillRect(0, 18, W, 46);
    const v = Train.ready ? Train.car(car) : null;
    if (v) Train.tile(c, v.pared, 0, 18, W, 46);
    Scenes.windows(c, cd, t);
    if (v) {
      for (let k = 0; k < 3; k++) { Train.draw(c, 'marco', 32 + k * 100, 23); if (v.rajas && k !== 1) Train.draw(c, 'rajas', 36 + k * 100, 26); }
      [108, 208].forEach(x => Train.draw(c, 'baranda', x - 20, 20));
    }
    if (sanity < 35 && Math.sin(t * 2.3) > 0.6) { c.fillStyle = '#e02020'; c.fillRect(148, 36, 3, 3); c.fillRect(162, 36, 3, 3); }
    c.fillStyle = '#231c29'; c.fillRect(0, 64, W, 148);
    c.fillStyle = '#1c1622'; for (let y = 64; y < 212; y += 16) c.fillRect(0, y, W, 1);
    c.fillStyle = '#17141f'; c.fillRect(0, 212, W, 28);
    c.fillStyle = '#2b2a33'; c.fillRect(16, 98, 288, 90); c.fillStyle = '#6b5a1e'; c.fillRect(16, 98, 288, 1); c.fillRect(16, 187, 288, 1);
    if (v) {   // piso y paredes con las piezas nuevas
      Train.tile(c, v.piso, 0, 64, W, 148);
      c.fillStyle = 'rgba(14,10,22,.3)'; c.fillRect(0, 64, W, 148);
      const al = Train.r.alfombra; c.drawImage(Train.img, al[0], al[1], al[2], al[3], 16, 98, 288, 90);   // entera: repetida se notaba el empalme
      Train.tile(c, v.pared, 0, 212, W, 28, 18);
    }
    Scenes.floor(c, cd);
    if (!v) for (let k = 0; k < 3; k++) { c.fillStyle = '#2b2638'; c.fillRect(33 + k * 100, 219, 50, 18); c.fillStyle = '#04040a'; c.fillRect(36 + k * 100, 222, 44, 12); }
    if (Props.ready) {   // puertas: un hueco oscuro enmarcado con barras metálicas; la de la derecha se llena de una luz verde tenue cuando se abre
      // paredes de las puntas del vagón
      [0, 302].forEach(x => { c.fillStyle = '#2b2638'; c.fillRect(x, 64, 18, 148); c.fillStyle = '#45405a'; c.fillRect(x ? x : 17, 64, 1, 148); });
      // hueco oscuro con marco de barra metálica (derecha y, espejado, el de atrás)
      const door = (x0, x1, side) => {   // x0..x1 = hueco; side = lado del pasillo donde va la barra vertical
        const top = 122, h = 40, r = side === 'r', fx = r ? x0 - 3 : x0, fw = x1 - x0 + 3;   // fx/fw: ancho del marco (hueco + barra del lado del pasillo)
        c.fillStyle = '#04030a'; c.fillRect(x0, top, x1 - x0, h);
        if (cd.solved && r) {   // luz verde: tenue adentro del hueco y pintando el piso del pasillo
          const a = 0.55 + 0.12 * Math.sin(t * 2);
          c.fillStyle = 'rgba(70,255,140,' + (a * 0.28).toFixed(3) + ')'; c.fillRect(x0, top, x1 - x0, h);
          c.save(); c.beginPath(); c.rect(16, 98, 288, 90); c.clip();   // solo sobre el piso del pasillo
          c.translate(x1, top + h / 2); c.scale(1.7, 1);
          const g = c.createRadialGradient(0, 0, 2, 0, 0, 48);
          g.addColorStop(0, 'rgba(70,255,140,' + (a * 0.55).toFixed(3) + ')'); g.addColorStop(0.45, 'rgba(70,255,140,' + (a * 0.22).toFixed(3) + ')'); g.addColorStop(1, 'rgba(70,255,140,0)');
          c.fillStyle = g; c.fillRect(-48, -60, 48, 120);
          c.restore();
        }
        const bx = r ? x0 - 3 : x1;   // barra vertical, del lado del pasillo
        c.fillStyle = '#5b5f6e'; c.fillRect(bx, top - 3, 3, h + 6); c.fillRect(fx, top - 3, fw, 3); c.fillRect(fx, top + h, fw, 3);
        c.fillStyle = '#8d92a3'; c.fillRect(bx + (r ? 0 : 2), top - 3, 1, h + 6); c.fillRect(fx, top - 3, fw, 1);   // brillo
        c.fillStyle = '#2f313b'; c.fillRect(bx + (r ? 2 : 0), top, 1, h); c.fillRect(fx, top + h + 2, fw, 1);   // sombra
      };
      door(308, 320, 'r'); door(0, 12, 'l');
    }
    cd.objs.forEach(o => {
      if (o.kind === 'terminal' && !Props.ready) {
        c.fillStyle = '#2a2f3a'; c.fillRect(o.x, o.y, o.w, o.h);
        c.fillStyle = cd.solved ? '#2f8f5a' : (blink ? '#3fcf7a' : '#1f5f3a'); c.fillRect(o.x + 3, o.y + 3, o.w - 6, 10);
        c.fillStyle = '#555a66'; c.fillRect(o.x + 4, o.y + 15, 3, 3); c.fillRect(o.x + 9, o.y + 15, 3, 3); c.fillRect(o.x + 14, o.y + 15, 3, 3);
      } else if (o.kind !== 'terminal' && !Seats.ready) {
        if (o.kind === 'ghost') { c.fillStyle = '#3a3a4a'; c.fillRect(o.x + 6, o.y + 2, 14, 8); c.fillStyle = '#8a8a9a'; c.fillRect(o.x + 9, o.y - 6, 8, 8); c.fillStyle = '#07070c'; c.fillRect(o.x + 10, o.y - 3, 2, 2); c.fillRect(o.x + 14, o.y - 3, 2, 2); }
        c.fillStyle = '#4a1a26'; c.fillRect(o.x, o.y + 6, o.w, o.h - 6); c.fillStyle = '#34121c'; c.fillRect(o.x, o.y, o.w, 6); c.fillStyle = '#1a0a10'; c.fillRect(o.x, o.y + o.h - 2, o.w, 2);
      }
    });
    if (cd.code && !cd.phone) { c.fillStyle = 'rgba(159,232,255,' + (blink ? .22 : .1) + ')'; c.beginPath(); c.arc(160, 141, 11, 0, 7); c.fill(); if (Items.ready) Items.draw(c, 0, 152, 133); }
    if (cd.dropped && Items.ready) Items.draw(c, 0, 152, 133);   // el celular que dejaste para el próximo
    if (cd.demon && Art.ready) seatsDemon = { y: 104, f: () => drawFeet('dw0', 220, 104, true) };
    if (cd.keyCode && !cd.key) { c.fillStyle = 'rgba(110,255,110,' + (blink ? .22 : .1) + ')'; c.beginPath(); c.arc(200, 141, 11, 0, 7); c.fill(); if (Items.ready) Items.draw(c, 1, 192, 133); }
    // el que está más abajo en la pantalla se dibuja delante
    const seatsDepth = Seats.ready ? cd.objs.filter(o => o.kind !== 'terminal').map(o => ({ y: o.y < 128 ? 92 : 218, f: () => { drawSeat(o); if (o.cry && !Cry.ready) drawCry(o); } })) : [];
    // tableros empotrados en la pared, por delante de la baranda
    if (Props.ready) cd.objs.forEach(o => { if (o.kind === 'terminal') { const top = o.y < 128; seatsDepth.push({ y: top ? 92.6 : 231, f: () => Props.draw(c, cd.solved ? 1 : 0, o.x + o.w / 2, top ? 91 : 210) }); } });
    seatsDepth.push({ y: 92.5, f: () => drawRail(46, 46, 92) }, { y: 230, f: () => drawRail(174, 174, 219) });
    if (cd.mood === 'echo' || cd.mood === 'elder') seatsDepth.push({ y: 92.7, f: () => Scenes.cane(c) });
    Scenes.echo(c, cd, P, playerFrame());
    [{ y: P.y + 1, f: drawPlayer }, ...demons.map(d => ({ y: d.y + 13, f: () => drawDemon(d) })), ...seatsDepth, ...(cd.demon && seatsDemon ? [seatsDemon] : [])].sort((a, b) => a.y - b.y).forEach(o => o.f());
    let r = 60 + sanity * 0.7; if (sanity < 60) r *= 1 + 0.04 * Math.sin(t * 31 + Math.sin(t * 7) * 4);
    drawLight(Math.round(P.x + 4), Math.round(P.y - 4), Math.round(r * (cd.mood === 'warm' ? 1.6 : cd.mood === 'dawn' ? 1.25 : 1)));
    Scenes.glow(c, cd, t, P);
    if (!cd.solved) cd.objs.forEach(o => { if (o.kind !== 'terminal') return;
      const g = c.createRadialGradient(o.x + 10, o.y + 10, 1, o.x + 10, o.y + 10, 20);
      g.addColorStop(0, 'rgba(60,255,140,.2)'); g.addColorStop(1, 'rgba(60,255,140,0)');
      c.fillStyle = g; c.fillRect(o.x - 10, o.y - 10, 40, 40);
    });
    const o = S === 'play' ? near() : null;
    if (o && blink) UI.txt(c, '[E]', o.x + o.w / 2, o.y - 8, '#e8d44a', 10, 'center');
    const onFloor = x => Math.hypot(P.x + 4 - x, P.y - 140) < 16;   // celular o llave tirados en el pasillo
    if (!o && S === 'play' && blink) [cd.code && !cd.phone && 160, cd.keyCode && !cd.key && 200].forEach(x => { if (x && onFloor(x)) UI.txt(c, '[E]', x, 126, '#e8d44a', 10, 'center'); });
    ghosts.forEach(g => {
      c.globalAlpha = 0.4;
      if (Art.ready) drawFeet('di' + g.k, Math.round(g.x + 8), Math.round(g.y + 24), false); else c.drawImage(Sprites.demon, g.x, g.y);
      c.globalAlpha = 1;
    });
    if (whisper.t > 0) { c.globalAlpha = Math.min(1, whisper.t); UI.txt(c, whisper.s, whisper.x, whisper.y, '#c01830', 12); c.globalAlpha = 1; }
    if (P.stun > 0) scare(scareK, 160 + R(6), 116 + R(6), 1.35, 0.5);
  }
  function drawPuzzle() {
    c.fillStyle = '#0b0b12'; c.fillRect(10, 24, 300, 196); c.strokeStyle = '#d9d9e3'; c.lineWidth = 2; c.strokeRect(10, 24, 300, 196);
    const box = (x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    if (puzzle.title === 'CONTROL REMOTO' || puzzle.phone) {          // pantalla del celular, acostado
      box(22, 28, 276, 176, 16, '#4a464f'); box(26, 32, 268, 168, 13, '#0b0b12'); box(34, 36, 252, 160, 6, '#12212e');
      box(28, 100, 3, 32, 1, '#000'); box(289, 108, 3, 16, 1, '#4a464f');
      UI.txt(c, '▂▄▆  3:33', 280, 48, '#9fe8ff', 8, 'right');
    } else if (puzzle.title === 'LLAVE') {            // la llave con su teclado
      box(268, 100, 36, 24, 3, '#9a9296'); box(272, 110, 30, 3, 1, '#57525a');
      box(36, 52, 240, 128, 26, '#4a464f'); box(41, 57, 230, 118, 22, '#1b1920');
      const ok = Math.floor(t * 2) % 2; box(154, 64, 12, 5, 2, ok ? '#39ff39' : '#1d6b1d');
      for (let i = 0; i < 12; i++) box(91 + (i % 6) * 25, 148 + Math.floor(i / 6) * 11, 13, 7, 2, '#57525a');
    }
    UI.txt(c, puzzle.title, 160, 42, '#e8d44a', 11, 'center');
    puzzle.draw(c);
    UI.txt(c, puzzle.help + '   [X] salir', 160, 213, '#6b6b7d', 8, 'center');
    if (pStun > 0) { scare(scareK, 160 + R(8), 112 + R(8), 1.5, 0.85); UI.txt(c, 'NO PODÉS', 160, 200, '#e02020', 14, 'center'); }
  }
  function drawHUD() {
    const cd = cars[car];
    c.fillStyle = '#000'; c.fillRect(0, 0, W, 18);
    UI.txt(c, 'VAGÓN ' + num, 6, 13, '#d9d9e3');
    UI.txt(c, 'L libreta', 66, 13, toast > 0 && Math.floor(t * 5) % 2 ? '#e8d44a' : '#6b6b7d', 8);
    if (!cars[car].story) {
      const s = Math.ceil(timeLeft), low = timeLeft < 15 || timeUp;
      if (cd.solved) UI.txt(c, 'A SALVO', 115, 13, '#3fcf7a');
      else UI.txt(c, (timeUp ? '00:00' : Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60)), 120, 13, low && Math.floor(t * 3) % 2 ? '#7a1010' : (low ? '#e03030' : '#d9d9e3'));
    }
    // corazoncito (late más rápido con poca cordura)
    c.fillStyle = sanity > 25 ? '#d02040' : (Math.floor(t * 6) % 2 ? '#d02040' : '#601020');
    [[1, 0, 2], [5, 0, 2], [0, 1, 8], [0, 2, 8], [1, 3, 6], [2, 4, 4], [3, 5, 2]].forEach(([dx, dy, w]) => c.fillRect(164 + dx, 4 + dy, w, 1));
    UI.txt(c, 'CORDURA', 178, 13, '#d9d9e3', 9);
    c.strokeStyle = '#d9d9e3'; c.lineWidth = 1; c.strokeRect(236.5, 4.5, 76, 9);
    c.fillStyle = sanity > 50 ? '#e8d44a' : sanity > 25 ? '#e08a2a' : '#d02020'; c.fillRect(238, 6, 73 * sanity / 100, 6);
    if (toast > 0 && S !== 'notes' && S !== 'puzzle') { c.globalAlpha = Math.min(1, toast); c.fillStyle = '#d8d0b8'; c.fillRect(6, 21, 84, 13); UI.txt(c, 'Anotado (L)', 48, 30, '#1c1622', 8, 'center'); c.globalAlpha = 1; }
  }
  // expresión del retrato: la que pide la línea de diálogo o, si no, la que corresponde a la cordura
  function faceKey() {
    if (dlg.face != null) return 'e' + dlg.face;
    if (sanity < 25) return 'e' + (Math.floor(t * 1.5) % 2 ? F.TIRED : F.ANGUISH);
    if (sanity < 55) return 'e' + [F.NERVOUS, F.NEUTRAL, F.CONFUSED, F.NERVOUS][Math.floor(t / 2) % 4];
    return 'e' + F.NEUTRAL;
  }
  // lo que se ve al revisar algo: el dibujo aparece arriba del cuadro de diálogo
  const VER = [[/muñeco sin ojos/, 'muneco'], [/sombrero/, 'sombrero'], [/boleto viejo/, 'boleto'], [/hay una nota|^\* Una nota/, 'nota'], [/^\* Una lista/, 'lista'], [/^\* Dos entradas/, 'entradas']];
  function drawDialog() {
    const v = VER.find(([re]) => re.test(dlg.lines[dlg.i].t));
    if (v && Things.ready) { c.fillStyle = '#000'; c.fillRect(250, 98, 60, 60); c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(250.5, 98.5, 59, 59); const r = Things.r[v[1]]; Things.draw(c, v[1], 280, 128 + r[3] / 2); }
    c.fillStyle = '#000'; c.fillRect(8, 164, 304, 68); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(9.5, 165.5, 301, 65);
    const hasFace = Art.ready, tx = hasFace ? 76 : 18;
    const line = dlg.lines[dlg.i], L = line.t, wl = wrap(L, hasFace ? 37 : 46); let rem = Math.floor(dlg.shown);
    // el retrato no tiene boca que se mueva: mientras habla, rebota 1 px
    const npc = line.who, who = npc ? npc.name : 'Juanca', nw = who.length * 6 + 12;
    c.fillStyle = '#000'; c.fillRect(14, 151, nw, 14); c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(14.5, 151.5, nw - 1, 13);
    UI.txt(c, who, 20, 161, '#e8d44a', 10);
    if (hasFace) { const fy = 172 + (dlg.shown < L.length && Math.floor(t * 8) % 2 ? 1 : 0); if (npc && Faces.ready) Faces.draw(c, npc.i, 17, fy); else Art.draw(c, faceKey(), 17, fy); c.strokeStyle = '#6b6b7d'; c.lineWidth = 1; c.strokeRect(16.5, 171.5, 53, 53); }
    wl.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, rem)); rem -= ln.length + 1; UI.txt(c, part, tx, 184 + i * 14, '#fff', 10); });
    if (dlg.shown >= L.length && !(S === 'pause' && pause.lock > 0) && Math.floor(t * 3) % 2 === 0) UI.txt(c, '▼', 298, 224, '#fff', 9);
  }
  function drawTitle() {
    c.fillStyle = '#07070c'; c.fillRect(0, 0, W, H);
    c.globalAlpha = 0.25 + 0.1 * Math.sin(t * 3);
    if (Art.ready) Art.draw(c, 'dbig', 18, 76); else c.drawImage(Sprites.demon, 200, 100, 96, 96);
    c.globalAlpha = 1;
    if (Art.ready) Art.draw(c, 'big', 232, 104 + Math.round(Math.sin(t * 2)));
    UI.txt(c, 'JUANCA', 160, 78, '#d9d9e3', 30, 'center');
    UI.txt(c, 'EL TREN DE LAS 3:33', 160, 100, '#b01830', 11, 'center');
    const sv = saved(), n = (data.found || []).length;
    if (Math.floor(t * 2) % 2 === 0) UI.txt(c, sv ? '[ E ]  CONTINUAR' : '[ E ]  EMPEZAR', 160, 142, '#e8d44a', 12, 'center');
    if (sv) UI.txt(c, nArm > 0 ? '¿Borrar la partida? [N] otra vez' : 'vagón ' + sv.num + '  ·  [N] de nuevo', 160, 158, nArm > 0 ? '#e03030' : '#8a8a9a', 9, 'center');
    if (n) UI.txt(c, 'Finales: ' + n + ' de ' + Object.keys(Story.ENDINGS).length, 160, 176, '#b8a860', 9, 'center');
    UI.txt(c, 'Flechas/WASD: mover · E: hablar · X: salir · L: libreta', 160, 200, '#6b6b7d', 8, 'center');
    UI.txt(c, 'M: sonido · Lo que elijas decir cambia cómo termina.', 160, 214, '#6b6b7d', 8, 'center');
    UI.txt(c, 'Si perdés la cordura... ellos vienen.', 160, 226, '#6b1020', 8, 'center');
  }
  function drawOver() {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) scare(SCARES[R(4)], 20 + R(280), 30 + R(180), 0.5 + Math.random() * 0.5, 0.5);
    c.globalAlpha = 1;
    UI.txt(c, 'LA LOCURA TE ALCANZÓ', 160, 100, '#e02020', 18, 'center');
    UI.txt(c, 'Los demonios ya no te dejan jugar.', 160, 124, '#d9d9e3', 10, 'center');
    if (Art.ready) { const s = Art.size('pKnees'); Art.draw(c, 'pKnees', 160 - s[0] / 2, 186 - s[1] - 4 + Math.round(Math.sin(t * 5))); }
    UI.sanity = 100; UI.txt(c, '[E] Reintentar vagón     [X] Nuevo juego', 160, 214, '#e8d44a', 10, 'center');
  }
  function drawWin() {
    const e = Story.ENDINGS[ending], total = Object.keys(Story.ENDINGS).length;
    c.fillStyle = '#05050a'; c.fillRect(0, 0, W, H);
    UI.sanity = 100;
    Scenes.ending(c, ending, t);
    UI.txt(c, e.title, 160, 124, '#d9d9e3', 15, 'center');
    let y = 141;
    wrap(e.text, 50).forEach(l => { UI.txt(c, l, 160, y, '#9a9aae', 9, 'center'); y += 11; });
    y += 5;
    Story.epilogue(ending, flags).forEach(line => wrap(line, 50).forEach(l => { UI.txt(c, l, 160, y, '#e8e0c0', 9, 'center'); y += 11; }));
    UI.txt(c, 'Final ' + e.n + ' de ' + total + '  ·  descubiertos ' + (data.found || []).length, 160, 220, '#e8d44a', 9, 'center');
    if (tt <= 0) UI.txt(c, '[E] Volver al título', 160, 233, '#6b6b7d', 8, 'center');
  }
  function drawTrans() {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    UI.txt(c, 'VAGÓN ' + num, 160, 108, '#d9d9e3', 20, 'center');
    UI.txt(c, cars[car].title, 160, 130, '#b01830', 11, 'center');
  }
  function fx() {
    if (sanity < 30) { c.fillStyle = 'rgba(130,0,0,' + ((30 - sanity) / 120) + ')'; c.fillRect(0, 0, W, H); }
    if (sanity < 70) { const n = Math.floor((70 - sanity) * 3); c.fillStyle = 'rgba(200,200,210,.35)'; for (let i = 0; i < n; i++) c.fillRect(R(W), R(H), 1, 1); }
    if (sanity < 40 && Math.random() < 0.06) { const y = R(H - 20), h = 4 + R(14), dx = R(16) - 8; c.drawImage(cv, 0, y, W, h, dx, y, W, h); }
    if (sanity < 50 && Math.random() < 0.01) { c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(0, 0, W, H); }
    if (flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, flash * 3) + ')'; c.fillRect(0, 0, W, H); }
  }
  function draw() {
    c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    const m = shake * 6 + (sanity < 45 && S !== 'title' ? (45 - sanity) / 45 * 1.5 : 0) + (S === 'trans' ? 1 : 0);
    if (m > 0) c.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    if (S === 'title') drawTitle();
    else if (S === 'over') drawOver();
    else if (S === 'win') drawWin();
    else if (S === 'trans') drawTrans();
    else { drawWorld(); if (S === 'puzzle') drawPuzzle(); if (S === 'pause' && cars[car].demon && Art.ready) drawFeet('dw0', 220, 104, true); drawHUD(); if (S === 'dialog' || S === 'pause') drawDialog(); if (S === 'choice') drawChoice(); if (S === 'notes') drawNotes(); }
    c.restore();
    if (S !== 'title' && S !== 'win') fx();
  }

  let last = 0;
  function loop(ts) { const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; update(dt); draw(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
})();
