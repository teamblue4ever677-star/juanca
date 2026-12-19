// Sonido procedural con Web Audio (traqueteo, drone que se desafina con la cordura, sustos)
const Sfx = (() => {
  let ac = null, master, drone2, droneGain, clackT = 0, started = false;
  function init() {
    if (started) return;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    started = true;
    master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    // rumor del tren
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ns = ac.createBufferSource(); ns.buffer = buf; ns.loop = true;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 140;
    const rg = ac.createGain(); rg.gain.value = 0.35;
    ns.connect(lp); lp.connect(rg); rg.connect(master); ns.start();
    // drone
    const o1 = ac.createOscillator(), o2 = ac.createOscillator();
    o1.type = 'sawtooth'; o2.type = 'sawtooth'; o1.frequency.value = 55; o2.frequency.value = 55.5;
    drone2 = o2; droneGain = ac.createGain(); droneGain.gain.value = 0.04;
    const df = ac.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 220;
    o1.connect(df); o2.connect(df); df.connect(droneGain); droneGain.connect(master);
    o1.start(); o2.start();
  }
  function tone(f, dur, type, vol, slide) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square'; o.frequency.value = f;
    if (slide) o.frequency.linearRampToValueAtTime(Math.max(20, f + slide), ac.currentTime + dur);
    g.gain.value = vol || 0.08; g.gain.linearRampToValueAtTime(0, ac.currentTime + dur);
    o.connect(g); g.connect(master); o.start(); o.stop(ac.currentTime + dur);
  }
  function noise(dur, vol) {
    if (!ac) return;
    const b = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ac.createBufferSource(); s.buffer = b;
    const g = ac.createGain(); g.gain.value = vol; s.connect(g); g.connect(master); s.start();
  }
  function update(sanity, dt) {
    if (!ac) return;
    const k = 1 - sanity / 100;
    drone2.frequency.value = 55 + k * k * 14;   // se desafina cuanto menos cordura
    droneGain.gain.value = 0.04 + k * 0.08;
    clackT -= dt;
    if (clackT <= 0) { clackT = 0.42 + Math.random() * 0.06 * (1 + k * 3); noise(0.05, 0.18); }
  }
  return {
    init, update,
    blip: () => tone(420 + Math.random() * 60, 0.03, 'square', 0.03),
    good: () => { tone(523, 0.12, 'square', 0.07); setTimeout(() => tone(784, 0.2, 'square', 0.07), 110); },
    bad: () => tone(150, 0.3, 'sawtooth', 0.1, -80),
    scare: () => { noise(0.4, 0.5); tone(90, 0.4, 'sawtooth', 0.12, -40); },
    whisper: () => noise(0.25, 0.12)
  };
})();
