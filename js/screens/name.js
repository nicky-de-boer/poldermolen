// Name entry for the Super Molen: big letter buttons (arrows + space, tap,
// or just type on a keyboard). At most 10 letters.
(function (M) {
  const D = M.draw, ui = M.ui;

  const MAX = 10;
  const COLS = 7;
  const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['⌫', 'OK']);
  const BW = 96, BH = 62, GAP = 10;
  const GX = (M.W - (COLS * BW + (COLS - 1) * GAP)) / 2, GY = 228;

  let name = '', focus = 0, t = 0, active = false;
  let typed = [];   // keys typed on a real keyboard since the last frame

  function rect(i) {
    const c = i % COLS, r = Math.floor(i / COLS);
    return { x: GX + c * (BW + GAP), y: GY + r * (BH + GAP), w: BW, h: BH };
  }

  // Names look nicer as "Sam" than "SAM".
  function pretty(s) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }

  function press(key) {
    if (key === '⌫') {
      name = name.slice(0, -1);
      M.audio.play('click');
    } else if (key === 'OK') {
      if (!name) { ui.hint('Typ eerst je naam!', 2.5); M.audio.play('oops'); return; }
      M.save.data.name = pretty(name);
      M.save.write();
      M.audio.play('pickup');
      M.setScreen(M.screens.level, { chapter: M.SUPER.id, n: 1 });
    } else if (name.length < MAX) {
      name += key;
      M.audio.play('click');
    } else {
      ui.hint('Je naam mag 10 letters lang zijn.', 2.5);
    }
  }

  // Typing on a real keyboard (WASD would otherwise also move the focus).
  window.addEventListener('keydown', function (e) {
    if (!active) return;
    if (/^[a-zA-Z]$/.test(e.key)) typed.push(e.key.toUpperCase());
    else if (e.key === 'Backspace') { typed.push('⌫'); e.preventDefault(); }
    else if (e.key === 'Enter') typed.push('OK');
  });

  M.screens.name = {
    enter: function () {
      active = true;
      name = (M.save.data.name || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, MAX);
      focus = name ? KEYS.length - 1 : 0;
      typed = [];
    },
    exit: function () { active = false; },

    update: function (dt) {
      t += dt;
      const I = M.input;
      if (ui.homePressed()) { M.setScreen(M.screens.chapters, { chapter: M.SUPER.id }); return; }
      if (typed.length) {
        const keys = typed;
        typed = [];
        for (let i = 0; i < keys.length && active; i++) {
          if (keys[i] !== 'OK') focus = KEYS.indexOf(keys[i]);
          press(keys[i]);
        }
        return;
      }
      const n = KEYS.length;
      if (I.pressed('left')) { focus = (focus + n - 1) % n; M.audio.play('click'); }
      if (I.pressed('right')) { focus = (focus + 1) % n; M.audio.play('click'); }
      if (I.pressed('up')) { focus = (focus - COLS + n) % n; M.audio.play('click'); }
      if (I.pressed('down')) { focus = (focus + COLS) % n; M.audio.play('click'); }
      for (let i = 0; i < n; i++) {
        if (I.tapIn(rect(i))) { focus = i; press(KEYS[i]); return; }
      }
      if (I.pressed('action')) press(KEYS[focus]);
    },

    draw: function (ctx) {
      M.drawMenuBackground(ctx, t, -t * 0.8);
      ctx.fillStyle = 'rgba(255,253,245,0.55)';
      ctx.fillRect(0, 0, M.W, M.H);
      ui.text(ctx, 'Hoe heet jij?', M.W / 2, 50, { size: 46, color: '#2c3e75', stroke: '#ffffff', strokeWidth: 6 });
      ui.text(ctx, 'Je naam komt op de wieken en op de vlag!', M.W / 2, 96, { size: 22, color: '#5a3a00' });
      // name field
      ui.panel(ctx, M.W / 2 - 220, 120, 440, 84, { radius: 20 });
      const shown = name ? pretty(name) : '';
      const cursor = Math.floor(t * 2) % 2 === 0 && name.length < MAX ? '|' : '';
      ui.text(ctx, shown + cursor, M.W / 2, 164, { size: 44, color: shown ? '#c62828' : '#bdbdbd' });
      if (!shown && !cursor) ui.text(ctx, '...', M.W / 2, 164, { size: 44, color: '#bdbdbd' });
      ui.text(ctx, name.length + ' / ' + MAX, M.W / 2 + 190, 190, { size: 15, color: '#8a6d1e' });

      KEYS.forEach(function (k, i) {
        const r = rect(i);
        const special = k === '⌫' || k === 'OK';
        ui.button(ctx, {
          x: r.x, y: r.y, w: r.w, h: r.h, label: k === 'OK' ? 'Klaar' : k, size: k === 'OK' ? 24 : 30,
          color: k === 'OK' ? '#43a047' : (k === '⌫' ? '#e57373' : '#5aa0e6')
        }, i === focus, t);
        if (special && k === 'OK' && !name) {
          D.rr(ctx, r.x, r.y, r.w, r.h, 18);
          ctx.fillStyle = 'rgba(255,255,255,0.4)';
          ctx.fill();
        }
      });
      ui.cornerButton(ctx, ui.HOME_BTN, 'home');
    }
  };
})(window.Molen);
