(function () {
  let ctx = null;

  function ensureCtx() {
    if (!window.BJB?.Storage?.state?.soundEnabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "sine", gainVal = 0.08, endFreq = null, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  window.BJB = window.BJB || {};
  window.BJB.Audio = {
    button() {
      tone(520, 0.06, "triangle", 0.06, 660);
    },
    pickup() {
      tone(340, 0.07, "sine", 0.07, 500);
    },
    place() {
      tone(210, 0.09, "triangle", 0.09, 140);
    },
    clear(combo = 1) {
      const base = 440 + Math.min(combo, 6) * 70;
      tone(base, 0.14, "sine", 0.09, base * 1.25, 0);
      tone(base * 1.5, 0.16, "triangle", 0.07, base * 1.8, 0.06);
    },
    fever() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, "sawtooth", 0.05, f * 1.1, i * 0.05));
    },
    smash() {
      tone(140, 0.2, "sawtooth", 0.12, 45);
    },
    slide() {
      tone(300, 0.04, "sine", 0.04, 340);
    },
    gateMatch() {
      tone(587, 0.11, "sine", 0.08, 880, 0);
      tone(880, 0.15, "triangle", 0.07, 1174, 0.07);
    },
    coin() {
      tone(987, 0.08, "sine", 0.07, null, 0);
      tone(1318, 0.14, "sine", 0.07, null, 0.06);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.08, null, i * 0.08));
    },
    fail() {
      [340, 280, 210].forEach((f, i) => tone(f, 0.2, "sawtooth", 0.06, f * 0.85, i * 0.1));
    },
    tick() {
      tone(740, 0.03, "square", 0.03);
    }
  };
})();
