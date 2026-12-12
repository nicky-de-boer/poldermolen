// Tiny sound effects generated with WebAudio (no sound files needed).
(function (M) {
  let ac = null;

  function tone(freq, dur, type, vol, delay, slideTo) {
    const t = ac.currentTime + (delay || 0);
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  const SOUNDS = {
    click: function () { tone(660, 0.08, 'triangle', 0.12); },
    jump: function () { tone(320, 0.18, 'square', 0.05, 0, 640); },
    pickup: function () {
      tone(660, 0.1, 'triangle', 0.14);
      tone(880, 0.1, 'triangle', 0.14, 0.08);
      tone(1320, 0.18, 'triangle', 0.14, 0.16);
    },
    oops: function () { tone(420, 0.35, 'sawtooth', 0.06, 0, 160); },
    cluck: function () { tone(900, 0.06, 'square', 0.05); tone(700, 0.08, 'square', 0.05, 0.08); },
    splash: function () { tone(500, 0.25, 'sine', 0.1, 0, 120); },
    fix: function () { tone(220, 0.06, 'square', 0.06); tone(220, 0.06, 'square', 0.06, 0.12); tone(880, 0.2, 'triangle', 0.12, 0.24); },
    chop: function () { tone(180, 0.08, 'square', 0.08, 0, 90); tone(900, 0.04, 'triangle', 0.05, 0.02); },
    timber: function () { tone(500, 0.6, 'sawtooth', 0.05, 0, 90); tone(70, 0.4, 'sine', 0.16, 0.55); },
    baa: function () { tone(330, 0.45, 'sawtooth', 0.05, 0, 300); tone(300, 0.3, 'sawtooth', 0.04, 0.12, 260); },
    honk: function () { tone(392, 0.18, 'square', 0.07); tone(392, 0.25, 'square', 0.07, 0.24); },
    thud: function () { tone(110, 0.25, 'sine', 0.18, 0, 50); },
    saw: function () { tone(700, 0.12, 'sawtooth', 0.03, 0, 900); tone(900, 0.12, 'sawtooth', 0.03, 0.13, 700); },
    pop: function () { tone(160 + Math.random() * 80, 0.35, 'sine', 0.12, 0, 50); tone(1200, 0.25, 'triangle', 0.03, 0.05, 2400); },
    win: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.13, i * 0.13); });
    }
  };

  M.audio = {
    // Browsers only allow audio after a user gesture.
    unlock: function () {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ac = new AC();
      }
      if (ac && ac.state === 'suspended') ac.resume();
    },
    play: function (name) {
      if (!ac || M.save.data.muted || !SOUNDS[name]) return;
      try { SOUNDS[name](); } catch (e) { /* ignore */ }
    }
  };
})(window.Molen);
