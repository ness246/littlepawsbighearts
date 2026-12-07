/* Ses motoru: tüm efektler ve müzik Web Audio ile anında üretilir (dosya yok). */
(function () {
  let ctx = null, master = null, sfxBus = null, musicBus = null;
  const prefs = { sound: true, music: true };
  try {
    const saved = JSON.parse(localStorage.getItem("lpbh-audio") || "{}");
    Object.assign(prefs, saved);
  } catch (e) {}
  const savePrefs = () => { try { localStorage.setItem("lpbh-audio", JSON.stringify(prefs)); } catch (e) {} };

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = prefs.sound ? 0.8 : 0; sfxBus.connect(master);
      musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // --- yardımcılar ---
  let noiseBuf = null;
  function noise() {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; return s;
  }
  function env(g, t, a, peak, d, end = 0.0001) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(end, t + a + d);
  }
  function tone(type, f0, f1, t, dur, vol, out = sfxBus) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, Math.min(0.02, dur / 4), vol, dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function noiseHit(t, dur, vol, type, f0, f1, q = 1) {
    const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, Math.min(0.03, dur / 3), vol, dur);
    s.connect(f); f.connect(g); g.connect(sfxBus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  // --- efektler ---
  const SFX = {
    flip() {
      const t = ctx.currentTime;
      noiseHit(t, 0.32, 0.5, "bandpass", 900, 3200, 0.8);
      noiseHit(t + 0.22, 0.18, 0.25, "lowpass", 600, 300);
    },
    pop() { tone("sine", 520, 980, ctx.currentTime, 0.12, 0.35); },
    tap() { tone("triangle", 700, 1100, ctx.currentTime, 0.08, 0.25); },
    success() {
      const t = ctx.currentTime;
      [523, 659, 784, 1047].forEach((f, i) => tone("triangle", f, 0, t + i * 0.09, 0.28, 0.32));
      [1568, 2093].forEach((f, i) => tone("sine", f, 0, t + 0.36 + i * 0.07, 0.3, 0.12));
    },
    star() {
      const t = ctx.currentTime;
      [1319, 1568, 1976, 2637].forEach((f, i) => tone("sine", f, 0, t + i * 0.05, 0.22, 0.18));
    },
    wrong() {
      const t = ctx.currentTime;
      const o = tone("sine", 420, 160, t, 0.45, 0.4);
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 14; lg.gain.value = 30; lfo.connect(lg); lg.connect(o.frequency);
      lfo.start(t); lfo.stop(t + 0.5);
    },
    munch() {
      const t = ctx.currentTime;
      for (let i = 0; i < 4; i++) noiseHit(t + i * 0.17, 0.09, 0.45, "lowpass", 1800, 500);
    },
    pour() {
      const t = ctx.currentTime;
      noiseHit(t, 1.1, 0.3, "bandpass", 700, 1900, 2.5);
      for (let i = 0; i < 6; i++) tone("sine", 600 + Math.random() * 500, 1400, t + i * 0.15, 0.06, 0.08);
    },
    whoosh() { noiseHit(ctx.currentTime, 0.35, 0.35, "bandpass", 400, 2400, 1.2); },
    rustle() {
      const t = ctx.currentTime;
      for (let i = 0; i < 5; i++) noiseHit(t + i * 0.06, 0.08, 0.25, "highpass", 2500, 4000);
    },
    sparkle() {
      const t = ctx.currentTime;
      for (let i = 0; i < 6; i++) tone("sine", 1800 + Math.random() * 1600, 0, t + i * 0.05, 0.18, 0.08);
    },
    shiver() {
      const t = ctx.currentTime;
      for (let i = 0; i < 6; i++) tone("square", 180, 150, t + i * 0.07, 0.05, 0.04);
    },
    purr() {
      const t = ctx.currentTime;
      const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain(), am = ctx.createOscillator(), amg = ctx.createGain();
      f.type = "lowpass"; f.frequency.value = 260;
      g.gain.value = 0;
      am.frequency.value = 24; amg.gain.value = 0.35;
      am.connect(amg); amg.connect(g.gain);
      s.connect(f); f.connect(g); g.connect(sfxBus);
      s.start(t); s.stop(t + 1.8); am.start(t); am.stop(t + 1.8);
    },
    // hayvan sesleri
    bonbon() { // hav hav
      const t = ctx.currentTime;
      [0, 0.28].forEach((d) => {
        tone("sawtooth", 360, 170, t + d, 0.16, 0.22);
        noiseHit(t + d, 0.12, 0.35, "bandpass", 900, 400, 1.5);
      });
    },
    kiko() { // tilki "yip"
      const t = ctx.currentTime;
      [0, 0.2].forEach((d, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
        o.type = "sawtooth"; f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 1.2;
        o.frequency.setValueAtTime(900 + i * 80, t + d);
        o.frequency.exponentialRampToValueAtTime(1700, t + d + 0.05);
        o.frequency.exponentialRampToValueAtTime(800, t + d + 0.15);
        env(g, t + d, 0.01, 0.3, 0.15);
        o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t + d); o.stop(t + d + 0.2);
      });
    },
    pamuk() { // miyav
      const t = ctx.currentTime, dur = 0.7;
      const o = ctx.createOscillator(), g = ctx.createGain(), f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(520, t);
      o.frequency.linearRampToValueAtTime(820, t + 0.18);
      o.frequency.linearRampToValueAtTime(620, t + dur);
      f1.type = "bandpass"; f1.Q.value = 3;
      f1.frequency.setValueAtTime(700, t);
      f1.frequency.linearRampToValueAtTime(1600, t + 0.2);
      f1.frequency.linearRampToValueAtTime(900, t + dur);
      f2.type = "bandpass"; f2.Q.value = 5; f2.frequency.value = 2600;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.08);
      g.gain.setValueAtTime(0.5, t + dur - 0.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f1); o.connect(f2); f1.connect(g); f2.connect(g); g.connect(sfxBus);
      o.start(t); o.stop(t + dur + 0.05);
    },
    pip() { // cik cik
      const t = ctx.currentTime;
      [0, 0.12, 0.3].forEach((d, i) => tone("sine", 2900 + i * 200, 4300, t + d, 0.07, 0.25));
    },
    owl() {
      const t = ctx.currentTime;
      tone("sine", 420, 380, t, 0.35, 0.18); tone("sine", 420, 360, t + 0.45, 0.5, 0.18);
    }
  };

  function play(name) {
    if (!prefs.sound || !ensure() || !SFX[name]) return;
    try { SFX[name](); } catch (e) {}
  }

  // --- müzik: yumuşak, döngülü pentatonik bir ninni ---
  const MELODY = [
    [67, 1], [69, 1], [72, 2], [69, 1], [67, 1], [64, 2],
    [67, 1], [64, 1], [62, 1], [64, 1], [67, 4],
    [69, 1], [72, 1], [74, 2], [72, 1], [69, 1], [67, 2],
    [64, 1], [62, 1], [60, 1], [62, 1], [60, 4]
  ];
  const BASS = [48, 43, 45, 43];
  let musicTimer = null, nextNote = 0, step = 0, beat = 0;
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const SPB = 60 / 96; // saniye/vuruş
  function schedule() {
    while (nextNote < ctx.currentTime + 0.4) {
      const [n, len] = MELODY[step % MELODY.length];
      const d = len * SPB * 0.5;
      tone("triangle", midi(n), 0, nextNote, d * 0.95, 0.16, musicBus);
      tone("sine", midi(n + 12), 0, nextNote, d * 0.6, 0.03, musicBus);
      if (beat % 4 === 0) tone("sine", midi(BASS[(beat / 4) % BASS.length]), 0, nextNote, SPB * 1.8, 0.18, musicBus);
      beat += len; nextNote += d; step++;
    }
  }
  function startMusic() {
    if (!prefs.music || !ensure() || musicTimer) return;
    nextNote = ctx.currentTime + 0.1;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setTargetAtTime(0.35, ctx.currentTime, 0.8);
    musicTimer = setInterval(schedule, 120);
    schedule();
  }
  function stopMusic() {
    if (!ctx || !musicTimer) return;
    musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
    clearInterval(musicTimer); musicTimer = null;
  }

  function setSound(on) {
    prefs.sound = on; savePrefs();
    if (ctx) sfxBus.gain.value = on ? 0.8 : 0;
  }
  function setMusic(on) {
    prefs.music = on; savePrefs();
    on ? startMusic() : stopMusic();
  }

  // Tarayıcılar sesi ilk dokunuştan önce başlatmaz
  const unlock = () => { ensure(); if (prefs.music) startMusic(); };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });

  window.AudioFX = { play, setSound, setMusic, prefs };
})();
