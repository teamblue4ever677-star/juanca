// Dibujos de ambiente de cada vagón (según car.mood) y las ilustraciones de los finales.
const Scenes = (() => {
  const trail = [];
  const reset = () => { trail.length = 0; };

  // ventanillas: el paisaje depende del vagón
  function windows(c, cd, t) {
    for (let k = 0; k < 3; k++) {
      const wx = 36 + k * 100;
      c.fillStyle = '#2b2638'; c.fillRect(wx - 3, 22, 50, 32);
      if (cd.mood === 'warm') {   // no se mueve nada: siempre la misma tardecita
        const g = c.createLinearGradient(0, 25, 0, 51); g.addColorStop(0, '#7a3f3a'); g.addColorStop(1, '#e8a050');
        c.fillStyle = g; c.fillRect(wx, 25, 44, 26); c.fillStyle = '#ffd890'; c.fillRect(wx + 30, 40, 6, 6);
        c.fillStyle = '#6a2430'; c.fillRect(wx, 25, 7, 26); c.fillRect(wx + 37, 25, 7, 26);
        continue;
      }
      c.fillStyle = '#04040a'; c.fillRect(wx, 25, 44, 26);
      c.fillStyle = '#34345a'; for (let i = 0; i < 5; i++) c.fillRect(wx + 43 - ((t * 70 + i * 19 + k * 7) % 44), 25, 1, 26);
      if (cd.mood === 'dawn') {   // pasan andenes iluminados
        const u = (t * 0.45 + k * 0.33) % 1.6;
        if (u < 1) { c.save(); c.beginPath(); c.rect(wx, 25, 44, 26); c.clip(); const x = wx + 44 - u * 90; c.fillStyle = 'rgba(255,236,170,.75)'; c.fillRect(x, 32, 30, 3); c.fillStyle = 'rgba(255,236,170,.25)'; c.fillRect(x, 35, 30, 16); c.restore(); }
      }
    }
  }

  // alfombra, bastón, cordón: cosas del vagón que la oscuridad tapa como a todo lo demás
  function floor(c, cd) {
    if (cd.mood === 'warm' && !Train.ready) { c.fillStyle = '#44241f'; c.fillRect(20, 128, 280, 34); c.fillStyle = '#8a5a2a'; c.fillRect(20, 130, 280, 1); c.fillRect(20, 159, 280, 1); }
  }
  function cane(c) {   // el bastón del anciano, apoyado en su asiento vacío
    if (Things.draw(c, 'baston_s', 127, 97)) return;
    c.strokeStyle = '#a9794a'; c.lineWidth = 2; c.beginPath(); c.moveTo(132, 96); c.lineTo(127, 72); c.quadraticCurveTo(126, 66, 121, 68); c.stroke();
  }

  // lo que se ve aun en la oscuridad (se dibuja después de la linterna)
  function glow(c, cd, t, P) {
    const txt = (s, x, y, col, size) => { c.font = size + 'px "Courier New", monospace'; c.textAlign = 'center'; c.fillStyle = col; c.fillText(s, x, y); };
    const halo = (x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    if (cd.mood === 'warm') {
      c.fillStyle = 'rgba(255,160,60,.10)'; c.fillRect(0, 18, 320, 222);
      [86, 234].forEach(x => { c.fillStyle = '#5a4030'; c.fillRect(x, 18, 1, 40); c.fillStyle = '#ffd27a'; c.fillRect(x - 5, 58, 11, 5); halo(x, 64, 40, '255,190,90', .3); });
      // un café servido, todavía humeando: mesita, platito y taza
      c.fillStyle = '#4a3020'; c.fillRect(119, 90, 18, 2); c.fillRect(127, 92, 2, 7);
      c.fillStyle = '#b8b0a0'; c.fillRect(123, 89, 11, 1);
      Things.draw(c, 'taza_s', 129, 90);
      for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; c.fillStyle = 'rgba(255,240,220,' + (0.4 * (1 - u)) + ')'; c.fillRect(127 + Math.round(Math.sin(u * 7 + i) * 2), 80 - Math.round(u * 16), 1, 2); }
    } else if (cd.mood === 'msgs') {
      ['¿venís?', '¿estás?', 'avisá', 'te esperamos', '¿todo bien?', 'llamame'].forEach((s, i) => {
        const u = (t * 0.035 + i * 0.173) % 1, x = 45 + (i * 97) % 235 + Math.sin(t * 0.6 + i) * 6, y = 200 - u * 165, a = Math.sin(u * Math.PI) * 0.34;
        c.fillStyle = 'rgba(40,70,100,' + a + ')'; c.fillRect(x - s.length * 3 - 4, y - 9, s.length * 6 + 8, 13);
        txt(s, x, y, 'rgba(190,230,255,' + (a + 0.12) + ')', 9);
      });
      if (!cd.solved) halo(P.x + 4, P.y - 6, 15, '120,210,255', .12 + .12 * Math.max(0, Math.sin(t * 9) * Math.sin(t * 1.7)));
    } else if (cd.mood === 'echo' || cd.mood === 'elder') {
      if (cd.noteDown) { Things.draw(c, 'nota_s', 180, 204); }
      halo(124, 80, 26, '230,210,170', .10);
      if (cd.mood === 'elder') halo(109, 196, 30, '170,200,255', .14 + .06 * Math.sin(t * 2.4));
    } else if (cd.mood === 'dawn') {   // el cordón, al lado de la puerta
      const s = Math.round(Math.sin(t * 2.1) * 1.5);
      c.strokeStyle = '#d0d4e0'; c.lineWidth = 1; c.beginPath(); c.moveTo(298.5, 62); c.lineTo(298.5 + s, 92); c.stroke();
      Things.draw(c, 'cordon_s', 298 + s, 121); halo(298 + s, 116, 16, '255,90,70', .2);
    }
  }

  // en el vagón repetido, uno mismo pasa unos segundos tarde
  function echo(c, cd, P, frame) {
    if (cd.mood !== 'echo') return;
    trail.push({ x: P.x, y: P.y, k: frame });
    if (trail.length > 150) {
      const e = trail.shift();
      if (Math.hypot(e.x - P.x, e.y - P.y) > 14 && Art.ready) { const z = Art.size(e.k); c.globalAlpha = 0.28; Art.draw(c, e.k, Math.round(e.x + 4 - z[0] / 2), Math.round(e.y + 3 - z[1])); c.globalAlpha = 1; }
    }
  }

  // Juanca en el asiento del anciano: de frente, con el bastón, y los que suben escuchándolo
  function consejero(c, t) {
    const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const art = (k, x, base) => { const z = Seats.size(k); Seats.draw(c, k, Math.round(x - z[0] / 2), Math.round(base - z[1])); };
    c.save(); c.beginPath(); c.rect(0, 0, 320, 108); c.clip();
    box(0, 0, 320, 80, '#1d1926'); box(0, 80, 320, 28, '#2b2a33'); box(0, 80, 320, 1, '#6b5a1e');
    for (let k = 0; k < 3; k++) {   // ventanillas: afuera sigue pasando el túnel
      const x = 34 + k * 100;
      box(x - 3, 9, 58, 38, '#3a3550'); box(x, 12, 52, 32, '#04040a');
      for (let i = 0; i < 4; i++) box(x + 50 - ((t * 90 + i * 27 + k * 11) % 50), 16 + (i % 3) * 9, 2, 1, '#8a84b0');
    }
    box(0, 5, 320, 2, '#8b8f9c');   // baranda con manijas
    for (let x = 14; x < 320; x += 26) { const m = Math.round(Math.sin(t * 2.2 + x * 0.05)); box(x, 7, 1, 5, '#5a5d68'); c.strokeStyle = '#8d92a3'; c.lineWidth = 1; c.strokeRect(x - 1.5 + m, 12.5, 4, 4); }
    const bob = i => Math.floor(t * 1.4 + i * 1.7) % 2;   // respiran
    [[52, 'p5', 'p9'], [268, 'p7', 'p11']].forEach(([x, a, b], i) => {   // bancos de los costados
      art('sBench3', x, 88); art(a, x - 14, 90 + bob(i)); art(b, x + 14, 90 + bob(i + 2));
    });
    art('sBench2', 160, 88); art('p0', 160, 91 + bob(4));
    Things.draw(c, 'baston_s', 174, 95);
    // en primer plano, de espaldas, los que se quedaron a escuchar (van antes de la sombra: no le roban la luz)
    [[104, 'b0'], [222, 'b1'], [20, 'b1'], [300, 'b0']].forEach(([x, k], i) => art(k, x, 115 + bob(i + 1)));
    c.fillStyle = 'rgba(8,6,14,.45)'; [104, 222, 20, 300].forEach(x => { c.beginPath(); c.ellipse(x, 108, 14, 16, 0, 0, 7); c.fill(); });
    // una sola lámpara, sobre él
    const g = c.createRadialGradient(160, 58, 8, 160, 62, 170);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,.72)');
    c.fillStyle = g; c.fillRect(0, 0, 320, 108);
    c.fillStyle = 'rgba(255,214,150,.07)'; c.beginPath(); c.moveTo(152, 0); c.lineTo(168, 0); c.lineTo(202, 96); c.lineTo(118, 96); c.fill();
    box(154, 0, 12, 3, '#ffd27a');
    for (let i = 0; i < 9; i++) { const u = (t * 0.07 + i * 0.111) % 1; box(132 + (i * 23) % 56 + Math.sin(u * 9 + i) * 2, 10 + u * 70, 1, 1, 'rgba(255,230,180,.45)'); }
    c.restore();
  }

  // ---------- piezas comunes de los finales ----------
  const box = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const sentado = (c, k, x, base) => { const z = Seats.size(k); Seats.draw(c, k, Math.round(x - z[0] / 2), Math.round(base - z[1])); };
  const bob = (t, i) => Math.floor(t * 1.4 + i) % 2;   // respiran
  const luz = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); box(c, 0, 0, 320, 104, g); };
  const sombra = (c, r) => { const g = c.createRadialGradient(160, 58, 30, 160, 58, 190); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + r + ')'); box(c, 0, 0, 320, 104, g); };

  const parados = {};
  // de pie: cabeza, torso y manos salen del sprite sentado; las piernas rectas (pantalón) se dibujan acá
  function dePie(k) {
    if (parados[k]) return parados[k];
    const [sx, sy, w] = Seats.r[k], alto = k === 'p0' ? 33 : 31, largo = k === 'p1' ? 13 : 15;
    const v = document.createElement('canvas'); v.width = w; v.height = alto + largo + 2;
    const b = v.getContext('2d'), m = Math.floor(w / 2);
    [m - 6, m + 1].forEach(x => {
      box(b, x - 1, alto - 3, 7, largo + 3, '#0e0b10'); box(b, x, alto - 3, 5, largo + 3, '#1f1b22'); box(b, x + 1, alto - 3, 1, largo + 3, '#2b2630');
      const z = x < m ? x - 1 : x; box(b, z, alto + largo - 1, 6, 3, '#0e0b10'); box(b, z + 1, alto + largo, 4, 1, '#6a6066');
    });
    b.drawImage(Seats.img, sx, sy, w, alto, 0, 0, w, alto);
    return (parados[k] = v);
  }
  // Juanca y la chica de pie (src/standing.js); dy es la respiración: solo sube y baja la mitad de arriba
  function dePieNuevo(c, k, x, base, dy, escala) {
    const [sx, sy, w, h] = Standing.r[k], e = escala || 1, m = h - 22, l = Math.round(x - w * e / 2), y = base - h * e;
    c.imageSmoothingEnabled = false;
    c.drawImage(Standing.img, sx, sy + m, w, 22, l, y + m * e, w * e, 22 * e);
    c.drawImage(Standing.img, sx, sy, w, m, l, y + dy, w * e, m * e);
  }
  function alDoble(c, img, x, y) { c.imageSmoothingEnabled = false; c.drawImage(img, Math.round(x - img.width), y, img.width * 2, img.height * 2); }
  let dorso = null;   // Juanca de espaldas: la misma figura, con la cara y las manos tapadas por pelo y ropa
  function espalda() {
    if (dorso) return dorso;
    const m = dePie('p0'); dorso = document.createElement('canvas'); dorso.width = m.width; dorso.height = m.height;
    const d = dorso.getContext('2d'); d.drawImage(m, 0, 0);
    const im = d.getImageData(0, 0, m.width, 24), p = im.data;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3] && p[i] > 70) { p[i] = 38; p[i + 1] = 30; p[i + 2] = 34; }
    d.putImageData(im, 0, 0);
    return dorso;
  }

  // interior del vagón, con la baranda y las manijas
  function vagon(c, t, pared, piso, quieto) {
    box(c, 0, 0, 320, 80, pared); box(c, 0, 80, 320, 24, piso); box(c, 0, 80, 320, 1, '#6b5a1e'); box(c, 0, 5, 320, 2, '#8b8f9c');
    for (let x = 14; x < 320; x += 26) { const m = quieto ? 0 : Math.round(Math.sin(t * 2.2 + x * 0.05)); box(c, x, 7, 1, 5, '#5a5d68'); box(c, x - 2 + m, 12, 5, 1, '#8d92a3'); box(c, x - 2 + m, 16, 5, 1, '#8d92a3'); box(c, x - 2 + m, 13, 1, 3, '#8d92a3'); box(c, x + 2 + m, 13, 1, 3, '#8d92a3'); }
  }
  function tunel(c, t, x, y, w, h) {
    box(c, x - 3, y - 3, w + 6, h + 6, '#3a3550'); box(c, x, y, w, h, '#04040a');
    for (let i = 0; i < 4; i++) box(c, x + w - 10 - ((t * 150 + i * 31 + x) % (w - 10)), y + 4 + (i * 9) % (h - 6), 10, 1, '#c8b87a');
  }

  function asiento(c, t) {   // calentito: nada se mueve afuera
    vagon(c, t, '#3a201c', '#44241f', true);
    for (let k = 0; k < 3; k++) {
      const x = 34 + k * 100; box(c, x - 3, 21, 58, 34, '#5a3828');
      const g = c.createLinearGradient(0, 24, 0, 52); g.addColorStop(0, '#7a3f3a'); g.addColorStop(1, '#e8a050'); box(c, x, 24, 52, 28, g);
      box(c, x, 24, 8, 28, '#6a2430'); box(c, x + 44, 24, 8, 28, '#6a2430');
    }
    sentado(c, 'sBench2', 160, 90);
    sentado(c, 'p0', 154, 98 + (Math.floor(t * 0.6) % 2));   // hundido, respira lento
    box(c, 201, 80, 22, 2, '#4a3020'); box(c, 210, 82, 3, 16, '#4a3020');   // mesita con el café
    Things.draw(c, 'taza_s', 212, 80);
    for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i / 4) % 1; box(c, 211 + Math.round(Math.sin(u * 8 + i) * 3), 71 - u * 24, 1, 3, 'rgba(255,240,220,' + 0.5 * (1 - u) + ')'); }
    if (Items.ready) Items.draw(c, 1, 104, 87);   // las llaves, en el piso
    if (Math.sin(t * 3) > 0.8) box(c, 112, 90, 2, 2, '#fff3c4');
    luz(c, 160, 30, 130, '255,190,90', 0.28); sombra(c, 0.65);
  }

  function avisa(c, t) {   // desde atrás de Juanca: por la ventanilla, el que se baja
    box(c, 0, 0, 320, 104, '#1d1926'); box(c, 30, 4, 260, 84, '#3a3550');
    c.save(); c.beginPath(); c.rect(36, 10, 248, 72); c.clip();
    const g = c.createLinearGradient(0, 10, 0, 62); g.addColorStop(0, '#6f8fc8'); g.addColorStop(1, '#ffd69a'); box(c, 36, 10, 248, 72, g);
    for (let x = 40; x < 290; x += 34) box(c, x, 46 - (x % 3) * 5, 24, 20 + (x % 3) * 5, '#9a86a0');   // la ciudad, a lo lejos
    box(c, 36, 62, 248, 20, '#8d8294'); box(c, 36, 76, 248, 2, '#e8d44a');
    box(c, 250, 24, 2, 46, '#3a3550'); box(c, 245, 22, 12, 4, '#ffe8a8');   // farol
    box(c, 62, 24, 50, 13, '#2b2638'); box(c, 66, 29, 42, 3, '#d9d9e3'); box(c, 86, 37, 2, 27, '#2b2638');   // cartel
    const u = Math.min(t / 10, 1), x = 180 + u * 36;
    c.fillStyle = 'rgba(40,24,50,.35)'; c.beginPath(); c.ellipse(x, 71, 13, 3, 0, 0, 7); c.fill();
    dePieNuevo(c, 'pasajero', x, 73, u < 1 ? Math.floor(t * 3) % 2 : bob(t, 0));
    c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(60, 82); c.lineTo(100, 10); c.lineTo(122, 10); c.lineTo(82, 82); c.fill();   // reflejo del vidrio
    c.restore();
    box(c, 158, 10, 4, 72, '#3a3550'); box(c, 30, 88, 260, 3, '#5c5672');
    alDoble(c, espalda(), 100, 30 + bob(t, 1));   // Juanca, de espaldas, mirando
    box(c, 60, 92, 80, 12, '#4a1a26'); box(c, 60, 92, 80, 2, '#6a2a38'); box(c, 58, 92, 3, 12, '#15121c'); box(c, 139, 92, 3, 12, '#15121c');   // respaldo
    sombra(c, 0.55);
  }

  function vuelta(c, t) {   // de cerca: Juanca frente al cordón, sin tirar, y el túnel a toda velocidad
    box(c, 0, 0, 320, 104, '#14121c'); box(c, 12, 8, 296, 68, '#3a3550');
    c.save(); c.beginPath(); c.rect(16, 12, 288, 60); c.clip();
    box(c, 16, 12, 288, 60, '#04040a');
    for (let i = 0; i < 4; i++) { const x = 320 - ((t * 190 + i * 90) % 360); box(c, x, 12, 14, 60, '#17141f'); box(c, x + 4, 24, 6, 4, '#ffd27a'); box(c, x + 10, 25, 26, 2, 'rgba(255,210,122,.35)'); }
    for (let i = 0; i < 12; i++) box(c, 320 - ((t * 320 + i * 67) % 380), 16 + (i * 17) % 52, 18, 1, 'rgba(160,160,200,.45)');
    c.restore();
    for (const x of [110, 208]) box(c, x, 12, 4, 60, '#3a3550');
    box(c, 0, 80, 320, 24, '#201e29'); box(c, 0, 80, 320, 1, '#6b5a1e');
    const s = Math.round(Math.sin(t * 2.1) * 2);
    c.strokeStyle = '#d0d4e0'; c.lineWidth = 2; c.beginPath(); c.moveTo(188, 0); c.lineTo(188 + s, 30); c.stroke();
    Things.draw(c, 'cordon_s', 188 + s, 58);
    dePieNuevo(c, 'juanca', 138, 130, bob(t, 0), 2);   // plano cercano, de la cintura para arriba
    luz(c, 188, 48, 90, '255,110,90', 0.22); sombra(c, 0.7);
  }

  // andén de día con el tren detrás: en "dos" baja también la chica; en "solo" la puerta se cierra
  function anden(c, t, dos) {
    const g = c.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, '#6f8fc8'); g.addColorStop(1, '#ffd69a'); box(c, 0, 0, 320, 104, g);
    for (let i = 0; i < 4; i++) { const x = (t * 4 + i * 97) % 380 - 50, y = 3 + (i * 5) % 11; box(c, x, y, 30, 2, 'rgba(255,240,220,.6)'); box(c, x + 7, y - 2, 14, 2, 'rgba(255,240,220,.6)'); }
    box(c, 0, 16, 320, 4, '#2b2638'); box(c, 0, 20, 320, 56, '#4b4560'); box(c, 0, 66, 320, 3, '#8a2f3c');
    for (let x = 8; x < 320; x += 52) if (x < 108 || x > 196) { box(c, x, 27, 40, 29, '#2b2638'); box(c, x + 3, 30, 34, 23, dos || x !== 216 ? '#14121f' : '#4a3c48'); }
    if (!dos) { c.save(); c.beginPath(); c.rect(219, 30, 34, 23); c.clip(); sentado(c, 'p1', 236, 72); c.restore(); }   // ella, todavía adentro
    box(c, 132, 22, 56, 54, '#2b2638'); box(c, 136, 26, 48, 50, '#0b0912'); box(c, 136, 26, 48, 2, '#ffd27a');
    const q = dos ? 0 : Math.min(t / 3, 1);   // las hojas de la puerta
    [[120 + q * 26, 0], [186 - q * 26, 1]].forEach(([x]) => { box(c, x, 26, 14 + q * 0, 50, '#5c5672'); box(c, x + 3, 32, 8, 18, '#2b2638'); });
    if (q) { box(c, 134, 26, q * 14, 50, '#5c5672'); box(c, 186 - q * 14, 26, q * 14, 50, '#5c5672'); }
    box(c, 0, 76, 320, 6, '#15121c'); box(c, 0, 82, 320, 22, '#8d8294'); box(c, 0, 82, 320, 2, '#e8d44a');
    c.strokeStyle = '#7b7184'; for (let x = 0; x < 340; x += 40) { c.beginPath(); c.moveTo(x, 85); c.lineTo(x - 14, 104); c.stroke(); }
    luz(c, 290, 0, 270, '255,225,160', 0.45);
    (dos ? [145, 183] : [145]).forEach(x => { c.fillStyle = 'rgba(40,24,50,.35)'; c.beginPath(); c.ellipse(x - 3, 99, 15, 3, 0, 0, 7); c.fill(); });
    dePieNuevo(c, dos ? 'juanca' : 'dorso', 142, 101, bob(t, 0));
    if (dos) dePieNuevo(c, 'chica', 180, 101, bob(t, 1));
    for (let i = 0; i < 14; i++) { const u = (t * 0.06 + i * 0.071) % 1; box(c, (i * 53) % 320 + Math.sin(u * 8 + i) * 6, u * 104, 2, 1, 'rgba(255,240,200,.55)'); }
  }

  // ilustración de cada final (franja de 0 a 104 px de alto); t arranca cuando aparece
  const desde = { key: null, t: 0, last: 0 };
  function ending(c, key, now) {
    if (desde.key !== key || now - desde.last > 0.5 || now < desde.last) { desde.key = key; desde.t = now; }
    desde.last = now;
    const t = now - desde.t;
    if (key === 'consejero') { if (Seats.ready) consejero(c, now); box(c, 0, 108, 320, 1, '#3a3550'); return; }
    c.save(); c.beginPath(); c.rect(0, 0, 320, 104); c.clip();
    if (Seats.ready && Art.ready && Standing.ready) {
      if (key === 'asiento') asiento(c, t);
      else if (key === 'avisa') avisa(c, t);
      else if (key === 'vuelta') vuelta(c, t);
      else anden(c, t, key === 'dos');
    }
    c.restore();
    box(c, 0, 104, 320, 1, '#3a3550');
  }

  return { reset, windows, floor, cane, glow, echo, ending };
})();
