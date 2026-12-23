// Vagones 5 en adelante, decisiones y finales. Los textos están acá para poder pulirlos fácil.
//
// flags (lo que el jugador fue decidiendo):
//   girl   'estaciones' | 'mejora' | 'callado'   (vagón 2)
//   cry    'juntos' | 'poco' | 'nada'            (vagón 3)
//   motive 'mama' | 'recital' | 'saber'          (vagón 5)
//   msg    'vuelvo' | 'todobien' | 'nada'        (vagón 6)
//   own    cuántas respuestas propias diste      (vagón 7)
//   sat    te sentaste en el vagón cómodo · heard: consejos del anciano que escuchaste
const Story = (() => {
  const ENDINGS = {
    asiento:   { n: 1, title: 'EL ASIENTO',          text: 'Es muy cómodo. Ya no te acordás cuál era tu estación.' },
    consejero: { n: 2, title: 'EL CONSEJERO',        text: 'Tenés una frase para todo. Los que suben te escuchan, y se quedan.' },
    avisa:     { n: 3, title: 'EL QUE AVISA',        text: 'Seguís arriba. Pero hoy alguien bajó por algo que le dijiste.' },
    dos:       { n: 4, title: 'BAJAN DOS',           text: 'Es de día. Ninguno sabe qué estación es. Ella deja de contar.' },
    solo:      { n: 5, title: 'LA PUERTA SE CIERRA', text: 'Bajaste. No llegaste a saber qué decidió ella.' },
    vuelta:    { n: 6, title: 'UNA VUELTA MÁS',      text: 'Mañana te bajás. Seguro. El tren sigue igual de rápido.' }
  };

  // lo que pasa después, según lo que se fue eligiendo (como mucho tres líneas)
  function epilogue(k, f) {
    const L = [];
    if (k === 'dos' || k === 'solo') {
      L.push({ mama: 'Lo primero que hacés es llamar a tu vieja.', recital: 'Las entradas siguen en tu bolsillo. Hay tiempo.', saber: 'No sabés para qué bajaste. Caminás igual.' }[f.motive]);
      L.push({ vuelvo: 'Nico te espera en el andén, con dos cafés.', todobien: 'Nico insiste: "¿En serio todo bien?". Contestás.', nada: 'Nico no volvió a escribir. Le escribís vos.' }[f.msg]);
      if (f.cry === 'juntos') L.push('Alguien te saluda por la ventanilla, sin llorar.');
    } else if (k === 'avisa') {
      L.push(f.msg === 'vuelvo' ? 'Nico contesta: "Te espero". Todavía te espera.' : 'El celular vibra. Todavía podés contestar.');
    } else if (k === 'consejero') {
      if (f.said) L.push('Tu favorita: ' + f.said);
    } else if (k === 'asiento') {
      L.push('Las llaves quedaron en el piso.');
    } else if (k === 'vuelta') {
      L.push({ mama: 'Tu vieja llama. La dejás sonar.', recital: 'Las entradas siguen en el bolsillo.', saber: 'Ya vas a averiguarlo. Otro día.' }[f.motive]);
    }
    return L.filter(Boolean).slice(0, 3);
  }

  const NUM = ['once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte'];
  const cap = s => s[0].toUpperCase() + s.slice(1);

  function cars(g) {
    const { say, choose, lay, note, sfx } = g;
    const f = () => g.flags();
    const R = n => Math.floor(Math.random() * n);
    const voz = (i, name, s) => ({ t: '* "' + s + '"', who: { i, name } });   // habla un pasajero
    const yo = s => ({ t: s, who: null });                                     // narración o Juanca
    // dos opciones en orden al azar; cb recibe el índice de la lista original
    const either = (title, opts, cb) => {
      const flip = R(2), list = flip ? [opts[1], opts[0]] : opts;
      choose(title, list, i => cb(flip ? 1 - i : i));
    };
    const out = [];

    // ---------- 5: El cómodo ----------
    const o5 = lay(-1, {}, 0);
    const HOSTS = [
      { slot: 1, pax: 8, side: 0, name: 'Pasajera', first: 'Sentate. Venís cansado, se te nota.' },
      { slot: 3, pax: 5, side: 1, name: 'Pasajero de anteojos', first: 'Acá nadie te pregunta nada. Sentate.' },
      { slot: 6, pax: 9, side: 0, name: 'Pasajera', first: 'Yo me iba a bajar. Me senté cinco minutos.' }
    ];
    HOSTS.forEach(h => Object.assign(o5[h.slot], { kind: 'ghost', pax: h.pax, side: h.side, host: h }));
    o5[0].item = { text: ['* Tus llaves. Tienen un llavero con forma de pez.', '* Te lo regaló alguien. Tarda en venirte la cara.'], note: 'Tus llaves, con el llavero de pez.' };
    o5[4].item = { text: ['* Una lista con tu letra: "yerba, pagar la luz, llamar a mamá".', '* Cosas chiquitas. Te estaban esperando.'], note: 'Una lista: yerba, la luz, llamar a mamá.' };
    o5[7].item = { text: ['* Dos entradas para un recital. La fecha todavía no pasó.', '* En una alguien escribió "Nico" con marcador.'], note: 'Dos entradas para un recital. Una dice "Nico".' };
    o5[2].text = ['* En el respaldo alguien escribió "JUANCA". Como si el asiento ya fuera tuyo.'];
    o5[5].text = ['* El asiento está tibio, como si te lo estuvieran guardando.'];
    const c5 = { title: 'El cómodo', story: true, time: 0, mood: 'warm', objs: o5,
      goal: 'Acordarte de por qué te querías bajar.',
      intro: ['* Este vagón está calentito. Huele a café. Nadie llora.', '* En un asiento alguien escribió tu nombre.', '* Vos te querías bajar. ¿Para qué era? Tiene que haber algo tuyo por acá.'] };
    c5.reset = () => { c5.got = []; c5.sat = 0; c5.notes = []; };
    const ready = () => {
      const h = HOSTS[0];
      say(['* Llaves, una lista, dos entradas. Te parás antes de darte cuenta.', voz(h.pax, h.name, '¿Y para qué te vas a bajar?')], () =>
        choose('¿Qué contestás?', ['Tengo que llamar a mi vieja.', 'Quiero ver qué pasa en ese recital.', 'No sé. Pero quiero averiguarlo.'], i => {
          f().motive = ['mama', 'recital', 'saber'][i];
          say([voz(h.pax, h.name, ['Ah... Mandale saludos de acá.', 'Qué lindo. Yo también tenía una fecha.', 'Eso no lo escuchaba hace mucho.'][i]),
            '* La puerta se abre. Nadie te acompaña hasta ahí.'], () => { c5.solved = true; });
        }));
    };
    c5.interact = o => {
      if (!o) return false;
      if (o.item) {
        const k = o5.indexOf(o);
        if (c5.got.includes(k)) { say(['* Ya lo tenés.']); return true; }
        c5.got.push(k); sfx.good(); note(o.item.note); say(o.item.text, c5.got.length === 3 ? ready : null); return true;
      }
      if (o.host) {
        const h = o.host;
        if (c5.solved) { say([voz(h.pax, h.name, 'Si te arrepentís, el lugar sigue ahí.')]); return true; }
        say([voz(h.pax, h.name, c5.sat ? 'Otro ratito. Total, ¿quién te apura?' : h.first)], () =>
          choose(c5.sat ? '¿Te sentás de nuevo?' : '¿Te sentás?', ['Sentarme un ratito.', 'No, gracias.'], i => {
            if (i) return say([voz(h.pax, h.name, 'Como quieras. No se enfría.')]);
            f().sat = true;
            if (++c5.sat >= 2) return say(['* Te sentás. Se está muy bien.', '* ...', '* ...'], () => g.end('asiento'));
            c5.got = []; c5.notes = [];
            say(['* Cerrás los ojos cinco minutos.', '* ...', '* Cuando los abrís no te acordás qué estabas juntando.', '* El café sigue igual de caliente. Eso no puede ser.']);
          }));
        return true;
      }
      return false;
    };
    c5.reset(); out.push(c5);

    // ---------- 6: Los mensajes ----------
    const o6 = lay(-1, {}, 0);
    Object.assign(o6[1], { kind: 'ghost', pax: 6, side: 1, phoneNpc: true });
    o6[6].text = ['* Un cargador enchufado a nada. La lucecita está prendida.'];
    const c6 = { title: 'Los mensajes', time: 110, mood: 'msgs', phone: true, objs: o6, make: messages,
      goal: 'Tu celular no para de vibrar (E sin nada cerca).',
      intro: ['* El celular del primer vagón vibra en tu bolsillo.', '* Por primera vez mirás la funda. Es la tuya.', '* (Miralo con E cuando no tengas nada cerca.)'],
      done: ['* En orden se entiende: dijiste que ibas. Y no fuiste.', '* Nico no está enojado. Pregunta cómo estás.', '* La puerta se abre.'] };
    c6.after = () => choose('¿Le contestás?', ['"Perdón. No estoy bien. Estoy volviendo."', '"Todo bien, después te cuento."', 'Guardar el celular.'], i => {
      f().msg = ['vuelvo', 'todobien', 'nada'][i];
      say([['* Enviado. Te tiembla un poco la mano.', '* La chica levanta la vista de su celular, por primera vez.'],
        ['* Enviado.', '* Es lo que contestás siempre.'], ['* La pantalla se apaga sola.', '* Queda en visto.']][i]);
    });
    c6.interact = o => {
      if (!o || !o.phoneNpc) return false;
      say(['* Escribe y borra. Escribe y borra.', voz(6, 'Chica del celular', 'Si dejás pasar mucho, ya no sabés cómo contestar.')]); return true;
    };
    c6.reset = () => {}; out.push(c6);

    // ---------- 7: El repetido ----------
    // el primer vagón otra vez: aconsejar a los tres y dejar las pistas como las encontraste
    const o7 = lay(-1, {}, 0);
    const NOTE_SEAT = 6, ELDER_SEAT = 1;   // los mismos asientos que en el vagón 1
    const ASKS = [
      { slot: 0, pax: 0, name: 'Pasajero', q: '¿Falta mucho para la mía?', old: '"Todos bajan en alguna estación."',
        own: () => f().cry === 'juntos' ? 'No sé. Si querés, nos fijamos juntos.' : 'No sé. Pero podés mirar por la ventana.' },
      { slot: 2, pax: 9, name: 'Pasajera', q: 'Todos los días son iguales. ¿Qué hago?', old: '"La sopa enseña paciencia."',
        own: () => f().girl === 'estaciones' ? 'Contá las estaciones. Aunque sea hasta once.' : 'Acordate de una cosa chiquita. Una sola.' },
      { slot: 3, pax: 11, name: 'Pasajero', q: 'Nadie me escribe. ¿Para qué voy a bajar?', old: '"Una puerta cerrada es solo una pared."',
        own: () => ({ vuelvo: 'Fijate bien. A mí me estaban esperando.', todobien: 'Contestá en serio, aunque sea una vez.' }[f().msg] || 'Escribí vos primero. Yo no me animé.') }
    ];
    ASKS.forEach(a => Object.assign(o7[a.slot], { kind: 'ghost', pax: a.pax, side: 0, ask: a }));
    const spare = [1 + R(9), 1 + R(9), 1 + R(9)];   // por si la partida guardada no tiene el código
    const secret = () => f().code || spare;
    const GOAL = 'Te piden consejo. Después, la puerta.';
    const c7 = { title: 'El repetido', time: 150, mood: 'echo', objs: o7, goal: GOAL,
      intro: ['* Es el primer vagón. El mismo.', '* El asiento del anciano está vacío. Quedó su bastón.', '* Los pasajeros te miran a vos. Esperan un consejo.'],
      done: ['* La puerta se abre, como la primera vez.', '* Alguien se va a despertar acá. Ya tiene por dónde empezar.'] };
    c7.reset = () => { c7.answered = []; c7.noteDown = false; c7.dropped = false; c7.fails = 0; c7.goal = GOAL; c7.notes = []; };
    // el control remoto: hay que ponerle los tres números del principio
    c7.make = () => {
      const p = Puzzles.Lock(secret()); p.title = 'CONTROL REMOTO';
      p.update = () => {
        const k = secret();
        p.hint = !f().code || c7.fails >= 4 ? 'Eran ' + k.join(', ') + '.' : c7.fails >= 2 ? 'El primero era el ' + k[0] + '.' : 'Los números del principio.';
      };
      p.update(); return p;
    };
    const leave = () => {
      c7.goal = 'Dejá el vagón como lo encontraste: la nota, el celular y sus números.';
      note('El celular estaba tirado en el pasillo. La nota, en un asiento.');
    };
    c7.interact = o => {
      if (o && o.ask) {
        const a = o.ask;
        if (c7.answered.includes(a.slot)) { say(['* Se quedó pensando en lo que le dijiste.']); return true; }
        const n = ASKS.indexOf(a), heard = f().heard[n], old = heard ? '"' + heard + '"' : a.old;
        say([voz(a.pax, a.name, a.q)], () => either('¿Qué le decís?', [old, a.own()], i => {
          c7.answered.push(a.slot);
          if (i === 1) f().own++; else f().said = old;
          const lines = i === 1 ? ['* Lo piensa. Mira hacia la puerta.'] : ['* Asiente despacio y se acomoda en el asiento.', '* La frase te salió sola. No era tuya.'];
          if (c7.answered.length < 3) return say(lines);
          say([...lines, '* Ya no preguntan. Te miran.', '* Tenés el celular en el bolsillo. Y una hoja en blanco.', '* Alguien va a despertarse acá. Dejáselo como lo encontraste.'], leave);
        }));
        return true;
      }
      if (c7.answered.length < 3 || c7.solved) return false;
      if (!o) {
        const at = g.pos(), there = Math.hypot(at.x - 160, at.y - 140) < 30;
        if (!c7.dropped) {
          if (!there) { say(['* El celular no estaba acá.']); return true; }
          c7.dropped = true; sfx.good(); say(['* Dejás el celular en el piso. Con la pantalla para arriba.']); return true;
        }
        if (!c7.noteDown) { say(['* Falta la nota. Sin ella, el próximo no sabe por dónde empezar.']); return true; }
        g.openPuzzle(); return true;
      }
      const k = o7.indexOf(o);
      if (k === ELDER_SEAT) {
        const [, b, c] = secret();
        note('El anciano: "Los que le faltan son ' + b + ' y ' + c + '."');
        say(['* El asiento todavía tiene su forma.', '* Cerrás los ojos y lo oís: "Los que le faltan son ' + b + ' y ' + c + '."']); return true;
      }
      if (c7.noteDown) return false;
      if (k !== NOTE_SEAT) { say(['* No. La nota no estaba en este asiento.']); return true; }
      c7.noteDown = true; sfx.good(); say(['* Escribís tu primer número de memoria.', '* Doblás la hoja y la dejás donde la encontraste.']); return true;
    };
    c7.next = () => f().own >= 2 ? 7 : 8;
    c7.reset(); out.push(c7);

    // ---------- 8: La chica, otra vez ----------
    const o8 = lay(-1, {}, 0);
    Object.assign(o8[3], { kind: 'ghost', pax: 1, side: 0, her: true });
    const she = s => voz(1, 'Chica', s);
    const counting = () => f().girl === 'estaciones' && c8.asked === 0;   // van a bajar los dos
    const c8 = { title: 'La chica, otra vez', story: true, time: 0, mood: 'dawn', cord: true, objs: o8, make: () => cord(counting(), sfx),
      goal: 'El freno está al lado de la puerta.',
      intro: ['* No hay conductor. No hay cabina. Solo un freno al lado de la puerta.', '* La chica está sentada cerca. Todavía no se bajó.'] };
    c8.reset = () => { c8.asked = null; c8.station = 12; };
    c8.interact = o => {
      if (!o || !o.her) return false;
      if (c8.asked != null) { say([she('Tirá cuando quieras. Yo lo estoy pensando.')]); return true; }
      const hello = { estaciones: 'Vos sos el que preguntó por las estaciones.', mejora: 'Me dijiste que iba a mejorar. Todavía estoy acá.', callado: 'El que no dijo nada. Está bien. A veces es mejor.' }[f().girl] || 'Ah. Vos otra vez.';
      say([she(hello), she('¿Te vas a bajar? No sabés ni en qué estación estás.')], () =>
        choose('¿Qué le decís?', ['¿Volviste a contarlas?', 'Vení conmigo. Va a estar todo bien.', 'No sé cuál es. Bajo igual.'], i => {
          c8.asked = i;
          say([she([f().girl === 'estaciones' ? '...Desde que preguntaste. Voy once.' : '¿Contar? Eso lo dejé hace mucho.',
            f().girl === 'mejora' ? 'Otra vez con que va a estar bien.' : 'Eso no lo sabés.', '...Sin saber cuál. No se me había ocurrido.'][i])]);
        }));
      return true;
    };
    c8.onDoor = () => say(['* El freno está al alcance de la mano.'], () =>
      choose('¿Qué hacés?', ['Tirar del freno.', 'Me quedo un viaje más.', 'Todavía no.'], i => {
        if (i === 0) g.openPuzzle(); else if (i === 1) say(['* Te sentás al lado de la puerta. Mañana, seguro.'], () => g.end('vuelta'));
      }));
    c8.done = ['* Tirás del freno con todo el cuerpo.'];
    c8.win = p => { c8.station = p.station; };
    c8.after = () => {
      const comes = counting(), n = NUM[c8.station - 11];
      say(comes ? ['* El tren frena. Afuera es de día.', she('...' + (n ? cap(n) : c8.station) + '.'), '* Se levanta antes que vos.']
        : ['* El tren frena. Afuera es de día.', yo('* "¿Venís?"'), '* Ella lo piensa. La puerta se cierra antes de que conteste.'], () => g.end(comes ? 'dos' : 'solo'));
    };
    c8.reset(); out.push(c8);

    // ---------- 9: El asiento vacío ----------
    const o9 = lay(-1, {}, 0);
    Object.assign(o9[2], { kind: 'ghost', pax: 0, side: 0, newbie: true });
    const c9 = { title: 'El asiento vacío', story: true, time: 0, mood: 'elder', objs: o9,
      goal: 'Sube alguien nuevo. Parece perdido.',
      intro: ['* El vagón está vacío. Te espera el asiento del anciano. Tiene la forma de tu espalda.', '* Sube alguien nuevo. Tiene cara de recién despertado.', '* Te suena esa cara.'] };
    c9.reset = () => {};
    c9.interact = o => {
      if (!o || !o.newbie) return false;
      const him = s => voz(0, 'El nuevo', s), heard = f().heard[0];
      const old = heard ? '"' + heard + '"' : '"El que mira por la ventana cree que elige."';
      say([him('Disculpá... ¿este tren frena en algún lado?')], () =>
        either('¿Qué le decís?', [old, f().sat ? 'No te sientes. Yo probé.' : 'Bajate apenas puedas. No te acomodes.'], i => {
          if (i) say([him('¿Y vos?'), yo('* "Yo voy en la próxima."'), '* El tren frena para él.'], () => g.end('avisa'));
          else { f().said = old; say(['* Se sienta enfrente a esperar el resto de la frase.', '* Tenés todo el viaje para dársela.'], () => g.end('consejero')); }
        }));
      return true;
    };
    out.push(c9);
    return out;
  }

  // ordenar los mensajes del más viejo al más nuevo (el orden sale de lo que dicen)
  function messages() {
    const sol = ['Nico: ¿Venís el sábado? Van todos.', 'Vos: Sí, de una.', 'Nico: Buenísimo, te guardo entrada.', 'Nico: Te esperamos en la puerta.', 'Nico: No pasa nada. ¿Estás bien?'];
    let arr; do { arr = Puzzles.shuf(sol); } while (arr[0] === sol[0]);
    const p = { title: 'MENSAJES', help: '↑↓ elegir · E marcar, del más viejo al más nuevo', phone: true, sel: 0, done: [] };
    p.key = k => {
      const d = Puzzles.dirOf(k), n = arr.length;
      if (d === 'u') p.sel = (p.sel + n - 1) % n;
      else if (d === 'd') p.sel = (p.sel + 1) % n;
      else if (Puzzles.isAct(k) && !p.done.includes(p.sel)) {
        if (arr[p.sel] !== sol[p.done.length]) { p.done = []; p.fail(); return; }
        p.done.push(p.sel); if (p.done.length === n) p.win();
      }
    };
    p.draw = c => arr.forEach((m, i) => {
      const y = 54 + i * 27, k = p.done.indexOf(i), mine = m.startsWith('Vos:'), x = mine ? 62 : 40;
      c.fillStyle = k >= 0 ? '#1f4a36' : mine ? '#2c3f5c' : '#20303f'; c.fillRect(x, y, 218, 22);
      if (p.sel === i) { c.strokeStyle = '#e8d44a'; c.lineWidth = 2; c.strokeRect(x, y, 218, 22); }
      Puzzles.UI.txt(c, m, x + 7, y + 14, '#d9d9e3', 9);
      if (k >= 0) Puzzles.UI.txt(c, String(k + 1), mine ? 50 : 270, y + 15, '#3fcf7a', 11, 'center');
    });
    return p;
  }

  // las estaciones pasan sin nombre: no hay una correcta, hay que animarse
  function cord(counting, sfx) {
    const p = { title: 'EL FRENO', help: 'E: tirar cuando quieras', t: 0, pulled: -1, over: false, station: 11 };
    const GAP = 2.4;   // segundos entre estaciones
    p.key = k => { if (Puzzles.isAct(k) && p.pulled < 0) { p.pulled = 0; sfx.brake(); } };
    p.update = dt => {
      if (p.pulled < 0) {
        p.t += dt;
        const s = 11 + Math.floor((p.t + 0.9) / GAP);
        if (s !== p.station) { p.station = s; sfx.chime(); }
      } else { p.pulled += dt; if (p.pulled > 1.8 && !p.over) { p.over = true; p.win(); } }
    };
    p.draw = c => {
      const day = p.pulled < 0 ? 0 : Math.min(1, p.pulled / 1.5);
      c.fillStyle = '#04040a'; c.fillRect(30, 52, 260, 110);
      c.save(); c.beginPath(); c.rect(30, 52, 206, 110); c.clip();   // la ventana; a la derecha va la pared
      // al tirar, el tren frena y entra la luz del día
      if (day) { const sky = c.createLinearGradient(0, 52, 0, 162); sky.addColorStop(0, 'rgba(120,170,230,' + day + ')'); sky.addColorStop(1, 'rgba(255,214,150,' + day + ')'); c.fillStyle = sky; c.fillRect(30, 52, 260, 110); }
      const u = p.pulled < 0 ? p.t : p.t + Math.min(p.pulled, 1.2) * (1 - Math.min(p.pulled, 1.2) / 2.4);
      for (let i = 0; i < 6; i++) { const x = 290 - ((u * 260 + i * 57) % 342); c.fillStyle = 'rgba(232,216,160,' + (0.35 * (1 - day)) + ')'; c.fillRect(x, 62, 14, 2); }
      const x = 290 - ((u % GAP) / GAP) * 560 + 60;   // andén
      c.fillStyle = '#3a3550'; c.fillRect(x, 130, 170, 32); c.fillStyle = '#e8d44a'; c.fillRect(x, 130, 170, 2);
      [14, 150].forEach(d => { c.fillStyle = '#20202c'; c.fillRect(x + d, 76, 4, 54); c.fillStyle = '#fff3c4'; c.fillRect(x + d - 3, 72, 10, 5); c.fillStyle = 'rgba(255,243,196,.12)'; c.beginPath(); c.moveTo(x + d + 2, 76); c.lineTo(x + d + 26, 130); c.lineTo(x + d - 22, 130); c.fill(); });
      c.fillStyle = '#cfcfd8'; c.fillRect(x + 58, 92, 56, 15); Puzzles.UI.txt(c, '? ? ?', x + 86, 103, '#20202c', 10, 'center');
      c.restore();
      const dy = p.pulled < 0 ? Math.sin(p.t * 3) * 1.5 : 16;
      // pared del vagón, con su borde: ahí va atornillado el freno
      c.fillStyle = '#2b2638'; c.fillRect(240, 52, 52, 130); c.fillStyle = '#45405a'; c.fillRect(240, 52, 2, 130);
      Brake.draw(c, 266, 92, 2, dy > 2 ? dy : 0);
      const line = p.pulled >= 0 ? 'Tiraste.' : counting ? 'Ella cuenta en voz baja: ' + (p.station === 11 ? 'once...' : (NUM[p.station - 11] || p.station) + '...') : 'Pasa otra estación.';
      Puzzles.UI.txt(c, line, 140, 187, '#d9d9e3', 10, 'center');
    };
    return p;
  }

  return { cars, ENDINGS, epilogue };
})();
