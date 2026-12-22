// Vagones 5 en adelante, decisiones y finales. Los textos están acá para poder pulirlos fácil.
// flags: girl (qué le dijo a la chica), cry, own (respuestas propias), motive, msg.
const Story = (() => {
  const ENDINGS = {
    asiento:  { n: 1, title: 'EL ASIENTO',        text: 'Es muy cómodo. Ya no te acordás de qué estación era la tuya.' },
    consejero:{ n: 2, title: 'EL CONSEJERO',      text: 'Tenés una frase para todo. Los que suben te escuchan y se quedan.' },
    avisa:    { n: 3, title: 'EL QUE AVISA',      text: 'Vos seguís arriba. Pero hoy alguien bajó por algo que dijiste.' },
    dos:      { n: 4, title: 'BAJAN DOS',         text: 'Es de día. No saben qué estación es. Ella empieza a contar.' },
    solo:     { n: 5, title: 'LA PUERTA SE CIERRA', text: 'Bajaste. No llegaste a saber qué decidió ella.' },
    vuelta:   { n: 6, title: 'UNA VUELTA MÁS',    text: 'Mañana te bajás. Seguro. El tren sigue igual de rápido.' }
  };

  function cars(g) {
    const { say, choose, lay, F } = g;
    const f = () => g.flags();
    const q = s => '* "' + s + '"';
    const out = [];

    // ---------- 5: El cómodo ----------
    const o5 = lay(-1, {}, 0);
    const host = (slot, pax, side) => Object.assign(o5[slot], { kind: 'ghost', pax, side, host: true });
    host(1, 8, 0); host(3, 5, 1); host(6, 9, 0);
    o5[0].item = ['* Tus llaves. Tienen un llavero que no te acordabas que tenías.', '* Alguien te lo regaló. Tarda en venirte la cara.'];
    o5[4].item = ['* Una lista con tu letra: "yerba, pagar la luz, llamar a mamá".', '* Cosas chiquitas. Te estaban esperando.'];
    o5[7].item = ['* Una entrada para un recital. La fecha todavía no pasó.', '* Ibas a ir. Ibas a ir con alguien.'];
    const c5 = { title: 'El cómodo', story: true, time: 0, warm: true, objs: o5,
      intro: ['* Este vagón está calentito. Huele a café. Nadie llora.', '* "Te guardamos un lugar", dice alguien. ¿Para qué te querías bajar?', '* Capaz hay algo tuyo por acá que te lo recuerde.'] };
    c5.reset = () => { c5.got = []; c5.sat = 0; };
    c5.ready = () => say(['* Llaves, una lista, una entrada. Te parás antes de darte cuenta.', q('¿Y para qué te vas a bajar?')], () =>
      choose('¿Qué contestás?', ['Tengo que llamar a mi vieja.', 'Quiero ver qué pasa en ese recital.', 'No sé. Pero quiero saber.'], i => {
        f().motive = ['mama', 'recital', 'saber'][i];
        say([q(['Ah. Mandale saludos.', 'Qué lindo. Yo también tenía una fecha.', 'Eso no lo escuchaba hace mucho.'][i]), '* La puerta se abre. Nadie te acompaña hasta ahí.'], () => { c5.solved = true; g.good(); });
      }));
    c5.interact = o => {
      if (!o) return false;
      if (o.item) {
        const k = o5.indexOf(o);
        if (c5.got.includes(k)) { say(['* Ya lo tenés.']); return true; }
        c5.got.push(k); g.good(); say(o.item, c5.got.length === 3 ? c5.ready : null); return true;
      }
      if (o.host) {
        if (c5.solved) { say([q('Si te arrepentís, el lugar sigue ahí.')]); return true; }
        say([q(c5.sat ? 'Otro ratito. Total, ¿quién te apura?' : 'Sentate. Venís cansado, se te nota.')], () =>
          choose(c5.sat ? '¿Te sentás de nuevo?' : '¿Te sentás?', ['Sentarme un ratito.', 'No, gracias.'], i => {
            if (i) return say([q('Como quieras. No se enfría.')]);
            if (++c5.sat >= 2) return say(['* Cerrás los ojos. Se está muy bien.', '* ...', '* ...'], () => g.end('asiento'));
            c5.got = [];
            say(['* Cerrás los ojos cinco minutos.', '* ...', '* Cuando los abrís no te acordás qué estabas juntando.', '* Algo te dice que no vuelvas a sentarte.']);
          }));
        return true;
      }
      return false;
    };
    c5.reset(); out.push(c5);

    // ---------- 6: Los mensajes ----------
    const o6 = lay(3, {}, 0);
    Object.assign(o6[1], { kind: 'ghost', pax: 6, side: 1, phone: true });
    const c6 = { title: 'Los mensajes', time: 100, objs: o6, make: messages,
      intro: ['* La chica del celular viaja sola en este vagón.', '* Tu celular vibra. Después vibra otra vez. Y otra.'],
      done: ['* Los leíste en orden. Nico te estuvo esperando todo este tiempo.', '* La puerta se abre.'] };
    c6.after = () => choose('¿Le contestás a Nico?', ['"Perdón. Estoy volviendo."', '"Todo bien, después hablamos."', 'Guardar el celular.'], i => {
      f().msg = ['vuelvo', 'todobien', 'nada'][i];
      say(i === 0 ? ['* Enviado.', '* La chica levanta la vista de su celular, por primera vez.'] : i === 1 ? ['* Enviado.', '* Es la misma respuesta de siempre.'] : ['* La pantalla se apaga sola.']);
    });
    c6.interact = o => { if (!o || !o.phone) return false; say(['* Escribe y borra. Escribe y borra.', q('Si pasa mucho tiempo, ya no sabés cómo contestar.')]); return true; };
    c6.reset = () => {}; out.push(c6);

    // ---------- 7: El repetido ----------
    const o7 = lay(5, {}, 0);
    const asks = [
      { slot: 0, pax: 0, q: '¿Falta mucho para la mía?', a: ['"Todos bajan en alguna estación."', 'No sé. Si querés miramos por la ventana.'] },
      { slot: 2, pax: 9, q: 'Todos los días son iguales. ¿Qué hago?', a: ['"La sopa enseña paciencia."', 'A mí me sirvió acordarme de una cosa chiquita.'] },
      { slot: 7, pax: 11, q: 'Nadie me escribe. ¿Para qué voy a bajar?', a: ['"Una puerta cerrada es solo una pared."', '¿Ya miraste? A mí me estaban esperando.'] }
    ];
    asks.forEach(a => Object.assign(o7[a.slot], { kind: 'ghost', pax: a.pax, side: 0, ask: a }));
    const c7 = { title: 'El repetido', time: 150, objs: o7, make: () => Puzzles.Simon(5),
      intro: ['* Es el primer vagón. El mismo. El asiento del anciano está vacío.', '* Los pasajeros te miran a vos. Esperan un consejo.'],
      done: ['* La puerta se abre, como la primera vez.'] };
    c7.reset = () => { c7.answered = []; };
    c7.interact = o => {
      if (!o) return false;
      if (o.ask) {
        if (c7.answered.includes(o.ask.slot)) { say(['* Se quedó pensando en lo que le dijiste.']); return true; }
        say([q(o.ask.q)], () => choose('¿Qué le decís?', o.ask.a, i => {
          c7.answered.push(o.ask.slot); if (i === 1) f().own++;
          say(i === 1 ? ['* Lo piensa. Mira hacia la puerta.'] : ['* Asiente despacio y se acomoda en el asiento.', '* La frase te salió sola. No era tuya.']);
        }));
        return true;
      }
      if (o.kind === 'terminal' && c7.answered.length < 3) { say(['* El panel no prende. Todavía te están esperando.']); return true; }
      return false;
    };
    c7.next = () => f().own >= 2 ? 7 : 8;
    c7.reset(); out.push(c7);

    // ---------- 8: La chica ----------
    const o8 = lay(-1, {}, 0);
    Object.assign(o8[3], { kind: 'ghost', pax: 1, side: 0, girl: true, her: true });
    const c8 = { title: 'La chica, otra vez', story: true, time: 0, objs: o8, make: cord,
      intro: ['* No hay conductor. No hay cabina. Solo un cordón al lado de la puerta.', '* La chica está sentada cerca. Todavía no se bajó.'] };
    c8.reset = () => { c8.asked = null; };
    c8.interact = o => {
      if (!o || !o.her) return false;
      const she = s => '* Chica: "' + s + '"';
      if (c8.asked != null) { say([she('Tirá cuando quieras. Yo lo estoy pensando.')]); return true; }
      say([she(f().girl === 'estaciones' ? 'Vos sos el que preguntó por las estaciones.' : 'Ah. Vos otra vez.'), she('¿Te vas a bajar? No sabés ni cuál es.')], () =>
        choose('¿Qué le decís?', ['¿Volviste a contarlas?', 'Vení conmigo, va a estar todo bien.', 'No sé cuál es. Bajo igual.'], i => {
          c8.asked = i;
          say([she(['...Once. Hasta acá conté once.', 'Eso no lo sabés.', 'Mirá vos.'][i])]);
        }));
      return true;
    };
    c8.onDoor = () => say(['* El cordón está al lado de la puerta.'], () =>
      choose('¿Qué hacés?', ['Tirar del cordón.', 'Me quedo un viaje más.', 'Todavía no.'], i => {
        if (i === 0) g.openPuzzle(); else if (i === 1) say(['* Te sentás. Mañana, seguro.'], () => g.end('vuelta'));
      }));
    c8.after = () => {
      const comes = f().girl === 'estaciones' && c8.asked === 0;
      say(comes ? ['* El tren frena. Afuera es de día.', '* Chica: "Doce."', '* Se levanta antes que vos.']
        : ['* El tren frena. Afuera es de día.', '* "¿Venís?" Ella lo piensa.', '* La puerta se cierra antes de que conteste.'], () => g.end(comes ? 'dos' : 'solo'));
    };
    c8.done = ['* Tirás del cordón con todo el cuerpo.'];
    c8.reset(); out.push(c8);

    // ---------- 9: El asiento del anciano ----------
    const o9 = lay(-1, {}, 0);
    Object.assign(o9[5], { kind: 'ghost', pax: 7, side: 0, newbie: true });
    const c9 = { title: 'El asiento vacío', story: true, time: 0, objs: o9,
      intro: ['* Queda un solo asiento libre, el del anciano. Tiene la forma de tu espalda.', '* Sube alguien nuevo. Se ve recién dormido.'] };
    c9.reset = () => {};
    c9.interact = o => {
      if (!o || !o.newbie) return false;
      say([q('Disculpá... ¿este tren frena? ¿Vos sabés algo?')], () =>
        choose('¿Qué le decís?', ['"El que mira por la ventana cree que elige."', 'Bajate apenas puedas. No te acomodes.'], i => {
          if (i) say([q('¿Y vos?'), '* "Yo ya voy", le decís. El tren frena para él.'], () => g.end('avisa'));
          else say(['* Se sienta enfrente a esperar el resto de la frase.', '* Tenés todo el viaje para dársela.'], () => g.end('consejero'));
        }));
      return true;
    };
    out.push(c9);
    return out;
  }

  // ordenar los mensajes del más viejo al más nuevo (el orden sale de lo que dicen)
  function messages() {
    const sol = ['¿Venís el sábado? Van todos.', 'Dale, entonces te guardo lugar.', 'Te esperamos hasta tarde.', 'No pasa nada. ¿Estás bien?'];
    let arr; do { arr = Puzzles.shuf(sol); } while (arr.join() === sol.join());
    const p = { title: 'MENSAJES DE NICO', help: '↑↓ elegir · E marcar, del más viejo al más nuevo', sel: 0, n: 0, done: [] };
    p.key = k => {
      const d = Puzzles.dirOf(k);
      if (d === 'u') p.sel = (p.sel + 3) % 4;
      else if (d === 'd') p.sel = (p.sel + 1) % 4;
      else if (Puzzles.isAct(k) && !p.done.includes(p.sel)) {
        if (arr[p.sel] !== sol[p.done.length]) { p.done = []; p.fail(); return; }
        p.done.push(p.sel); if (p.done.length === 4) p.win();
      }
    };
    p.draw = c => arr.forEach((m, i) => {
      const y = 58 + i * 34, k = p.done.indexOf(i);
      c.fillStyle = k >= 0 ? '#1f4a36' : '#20303f'; c.fillRect(30, y, 260, 26);
      if (p.sel === i) { c.strokeStyle = '#e8d44a'; c.lineWidth = 2; c.strokeRect(30, y, 260, 26); }
      Puzzles.UI.txt(c, m, 40, y + 17, '#d9d9e3', 10);
      if (k >= 0) Puzzles.UI.txt(c, String(k + 1), 278, y + 17, '#3fcf7a', 12, 'center');
    });
    return p;
  }

  // las estaciones pasan sin nombre: no hay una correcta, hay que animarse
  function cord() {
    const p = { title: 'EL CORDÓN', help: 'E: tirar cuando quieras', t: 0, pulled: -1, over: false };
    p.key = k => { if (Puzzles.isAct(k) && p.pulled < 0) p.pulled = 0; };
    p.update = dt => {
      if (p.pulled < 0) p.t += dt; else { p.pulled += dt; if (p.pulled > 1.5 && !p.over) { p.over = true; p.win(); } }
    };
    p.draw = c => {
      c.fillStyle = '#04040a'; c.fillRect(30, 56, 260, 104);
      const x = 290 - (p.t * 110) % 400;
      c.save(); c.beginPath(); c.rect(30, 56, 260, 104); c.clip();
      c.fillStyle = '#3a3550'; c.fillRect(x, 120, 130, 40); c.fillStyle = '#e8d8a0'; for (let i = 0; i < 4; i++) c.fillRect(x + 12 + i * 32, 92, 6, 6);
      c.fillStyle = '#20202c'; c.fillRect(x + 40, 100, 50, 14); Puzzles.UI.txt(c, '? ? ?', x + 65, 111, '#8a8a9a', 9, 'center');
      c.restore();
      const dy = p.pulled < 0 ? 0 : 14;
      c.fillStyle = '#c8ccd8'; c.fillRect(262, 56, 2, 112 + dy); c.fillStyle = '#c0392b'; c.fillRect(256, 168 + dy, 14, 12);
      Puzzles.UI.txt(c, p.pulled < 0 ? 'Pasa otra estación.' : 'Tiraste.', 140, 185, '#d9d9e3', 10, 'center');
    };
    return p;
  }

  return { cars, ENDINGS };
})();
