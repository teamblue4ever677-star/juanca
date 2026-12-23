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
    if (cd.mood === 'warm') { c.fillStyle = '#44241f'; c.fillRect(20, 128, 280, 34); c.fillStyle = '#8a5a2a'; c.fillRect(20, 130, 280, 1); c.fillRect(20, 159, 280, 1); }
  }
  function cane(c) {   // el bastón del anciano, apoyado en su asiento vacío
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
      c.fillStyle = '#e8e0d0'; c.fillRect(125, 83, 6, 6); c.fillRect(131, 84, 2, 1); c.fillRect(132, 85, 1, 2); c.fillRect(131, 87, 2, 1);
      c.fillStyle = '#5a3018'; c.fillRect(126, 84, 4, 1);
      for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; c.fillStyle = 'rgba(255,240,220,' + (0.4 * (1 - u)) + ')'; c.fillRect(127 + Math.round(Math.sin(u * 7 + i) * 2), 80 - Math.round(u * 16), 1, 2); }
    } else if (cd.mood === 'msgs') {
      ['¿venís?', '¿estás?', 'avisá', 'te esperamos', '¿todo bien?', 'llamame'].forEach((s, i) => {
        const u = (t * 0.035 + i * 0.173) % 1, x = 45 + (i * 97) % 235 + Math.sin(t * 0.6 + i) * 6, y = 200 - u * 165, a = Math.sin(u * Math.PI) * 0.34;
        c.fillStyle = 'rgba(40,70,100,' + a + ')'; c.fillRect(x - s.length * 3 - 4, y - 9, s.length * 6 + 8, 13);
        txt(s, x, y, 'rgba(190,230,255,' + (a + 0.12) + ')', 9);
      });
      if (!cd.solved) halo(P.x + 4, P.y - 6, 15, '120,210,255', .12 + .12 * Math.max(0, Math.sin(t * 9) * Math.sin(t * 1.7)));
    } else if (cd.mood === 'echo' || cd.mood === 'elder') {
      if (cd.noteDown) { c.fillStyle = '#d8d0b8'; c.fillRect(175, 196, 10, 7); c.fillStyle = '#6b6050'; c.fillRect(177, 198, 6, 1); c.fillRect(177, 200, 4, 1); }
      halo(124, 80, 26, '230,210,170', .10);
      if (cd.mood === 'elder') halo(109, 196, 30, '170,200,255', .14 + .06 * Math.sin(t * 2.4));
    } else if (cd.mood === 'dawn') {   // el cordón, al lado de la puerta
      const s = Math.round(Math.sin(t * 2.1) * 1.5);
      c.strokeStyle = '#d0d4e0'; c.lineWidth = 1; c.beginPath(); c.moveTo(298.5, 62); c.lineTo(298.5 + s, 112); c.stroke();
      c.fillStyle = '#d8463a'; c.fillRect(295 + s, 112, 7, 8); halo(298 + s, 116, 16, '255,90,70', .2);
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
    c.strokeStyle = '#a9794a'; c.lineWidth = 2; c.beginPath(); c.moveTo(177, 93); c.lineTo(174, 68); c.quadraticCurveTo(173, 63, 169, 65); c.stroke();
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

  // ilustración de cada final (franja de 0 a 104 px de alto)
  function ending(c, key, t) {
    const sky = (a, b) => { const g = c.createLinearGradient(0, 0, 0, 104); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 320, 104); };
    const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const who = (x, base, hair, col) => {   // silueta de pie
      box(x - 6, base - 34, 12, 24, col); box(x - 5, base - 10, 4, 10, col); box(x + 1, base - 10, 4, 10, col);
      c.fillStyle = col; c.beginPath(); c.arc(x, base - 40, 6, 0, 7); c.fill();
      if (hair) box(x - 7, base - 43, 14, 17, col);
    };
    const sitting = (x, base, col) => { box(x - 7, base - 24, 14, 18, col); box(x - 8, base - 8, 16, 6, col); c.fillStyle = col; c.beginPath(); c.arc(x, base - 30, 6, 0, 7); c.fill(); };
    const bench = (x, base) => { if (Seats.ready) { const z = Seats.size('sBench2'); Seats.draw(c, 'sBench2', x - z[0] / 2, base - z[1]); } else box(x - 26, base - 24, 52, 24, '#4a1a26'); };
    if (key === 'dos' || key === 'solo') {
      sky('#6f9fd8', '#ffd69a'); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(232, 74, 14, 0, 7); c.fill();
      box(0, 84, 320, 20, '#4a4458'); box(0, 84, 320, 2, '#e8d44a');
      who(140, 90, false, '#14121c');
      if (key === 'dos') who(166, 90, true, '#14121c');
      else { box(0, 30, 70, 54, '#1c1828'); for (let i = 0; i < 2; i++) box(10 + i * 30, 40, 20, 18, '#e8d8a0'); box(17, 46, 8, 12, '#14121c'); }
    } else if (key === 'vuelta') {
      box(0, 0, 320, 104, '#07070c');
      for (let i = 0; i < 9; i++) box(320 - ((t * 190 + i * 41) % 340), 20 + (i % 3) * 14, 22, 2, '#e8d8a0');
      box(0, 74, 320, 30, '#17141f'); bench(160, 86); sitting(160, 84, '#14121c');
    } else if (key === 'asiento') {
      sky('#2a1614', '#6a3a22'); const g = c.createRadialGradient(160, 40, 2, 160, 40, 90); g.addColorStop(0, 'rgba(255,200,110,.6)'); g.addColorStop(1, 'rgba(255,200,110,0)'); box(0, 0, 320, 104, g);
      box(0, 86, 320, 18, '#44241f'); bench(160, 90); sitting(160, 88, '#20141a');
      for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i / 4) % 1; box(196 + Math.sin(u * 8 + i) * 3, 70 - u * 30, 1, 3, 'rgba(255,240,220,' + (0.5 * (1 - u)) + ')'); }
      box(192, 72, 9, 8, '#e8e0d0');
    } else if (key === 'consejero' && Seats.ready) {
      consejero(c, t);
    } else if (key === 'consejero') {
      box(0, 0, 320, 104, '#121018'); sitting(160, 88, '#4a4436');
    } else {   // avisa: por la ventanilla, alguien se va
      box(0, 0, 320, 104, '#17141f');
      box(90, 12, 140, 70, '#2b2638');
      const g = c.createLinearGradient(0, 16, 0, 78); g.addColorStop(0, '#6f9fd8'); g.addColorStop(1, '#ffd69a'); box(94, 16, 132, 62, g);
      box(94, 68, 132, 10, '#4a4458'); who(182, 72, false, '#2a2438');
      box(0, 92, 320, 12, '#2b2a33'); bench(62, 96); sitting(62, 94, '#05040a');
    }
    box(0, key === 'consejero' ? 108 : 104, 320, 1, '#3a3550');
  }

  return { reset, windows, floor, cane, glow, echo, ending };
})();
