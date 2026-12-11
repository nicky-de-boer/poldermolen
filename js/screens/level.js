// Runs one level: intro card -> play -> "well done" card.
// A level definition looks like:
//   { title, intro: [{ icon | keys, text }], doneText, create(api) -> { update(dt), draw(ctx) } }
(function (M) {
  const D = M.draw, ui = M.ui;

  let def, inst, phase, menu, n, doneT;

  // Touch buttons are only shown while actually playing.
  function showControls(on) {
    document.body.classList.toggle('in-play', on);
    M.input.releaseAll();
  }

  function startPlay() {
    phase = 'play';
    showControls(true);
  }

  function finish() {
    if (phase === 'done') return;
    M.save.completeLevel(n);
    ui.clearHint();
    phase = 'done';
    showControls(false);
    doneT = 0;
    const next = M.levels[n];
    const buttons = [];
    if (next) {
      buttons.push({
        x: M.W / 2 - 250, y: 372, w: 290, h: 70, color: '#43a047', label: 'Volgende level ▶', size: 28,
        onPress: function () { M.setScreen(M.screens.level, { n: n + 1 }); }
      });
      buttons.push({
        x: M.W / 2 + 60, y: 372, w: 190, h: 70, color: '#5aa0e6', label: 'Kaart', icon: 'home', size: 28,
        onPress: function () { M.setScreen(M.screens.levelselect); }
      });
    } else {
      buttons.push({
        x: M.W / 2 - 150, y: 372, w: 300, h: 70, color: '#43a047', label: 'Naar de kaart', size: 28,
        onPress: function () { M.setScreen(M.screens.levelselect); }
      });
    }
    menu = new ui.Menu(buttons, 0);
  }

  M.screens.level = {
    // Current level instance (handy for automated tests).
    current: function () { return inst; },

    enter: function (params) {
      n = params.n;
      def = M.levels[n - 1];
      phase = 'intro';
      const api = {
        character: M.save.data.character || 'girl',
        complete: finish,
        hint: ui.hint,
        sound: M.audio.play
      };
      inst = def.create(api);
      menu = new ui.Menu([{
        x: M.W / 2 - 120, y: 410, w: 240, h: 68, color: '#43a047', label: 'Start! ▶', size: 32,
        onPress: startPlay
      }], 0);
    },

    exit: function () {
      showControls(false);
    },

    update: function (dt) {
      if (ui.homePressed()) { M.setScreen(M.screens.levelselect); return; }
      if (phase === 'intro') {
        menu.update(dt);
      } else if (phase === 'play') {
        inst.update(dt);
      } else {
        doneT += dt;
        inst.update(dt); // keep the celebration animating
        if (doneT > 0.6) menu.update(dt);
      }
    },

    draw: function (ctx) {
      inst.draw(ctx);
      ui.cornerButton(ctx, ui.HOME_BTN, 'home');
      if (phase === 'intro') drawIntro(ctx);
      if (phase === 'done') drawDone(ctx);
    }
  };

  function drawIntro(ctx) {
    ctx.fillStyle = 'rgba(20,50,90,0.45)';
    ctx.fillRect(0, 0, M.W, M.H);
    ui.panel(ctx, 140, 50, 680, 448);
    ui.text(ctx, 'Level ' + n, M.W / 2, 92, { size: 26, color: '#8a6d1e' });
    ui.text(ctx, def.title, M.W / 2, 134, { size: 44, color: '#2c3e75' });
    // Each row is as tall as its (wrapped) text.
    let top = 168;
    def.intro.forEach(function (line) {
      const text = typeof line.text === 'function' ? line.text() : line.text;
      const nLines = ui.wrap(ctx, text, 460, 24).length;
      const h = Math.max(50, nLines * 31 + 16);
      const y = top + h / 2;
      if (line.keys) {
        const keys = typeof line.keys === 'function' ? line.keys() : line.keys;
        const widths = keys.map(function (k) { return k.length > 2 ? 38 * 2.4 : (keys.length > 3 ? 34 : 38); });
        let kx = 230 - (widths.reduce(function (a, b) { return a + b; }, 0) + (keys.length - 1) * 8) / 2;
        keys.forEach(function (k, j) {
          D.keycap(ctx, kx + widths[j] / 2, y, k, Math.min(38, widths[j]));
          kx += widths[j] + 8;
        });
      } else if (line.icon) {
        D.icon(ctx, line.icon, 230, y, 46);
      }
      ui.textBlock(ctx, text, 318, y - 15.5 * nLines + 1, 460, { size: 24, align: 'left', color: '#2b3445' });
      top += h;
    });
    menu.draw(ctx);
  }

  function drawDone(ctx) {
    const a = Math.min(1, doneT * 3);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(20,50,90,0.35)';
    ctx.fillRect(0, 0, M.W, M.H);
    ui.panel(ctx, 190, 70, 580, 400);
    for (let i = 0; i < 3; i++) {
      const pop = Math.max(0, Math.min(1, (doneT - 0.2 - i * 0.2) * 4));
      const bounce = 1 + Math.sin(Math.min(1, pop) * Math.PI) * 0.4;
      if (pop > 0) D.icon(ctx, 'star', M.W / 2 + (i - 1) * 90, 140 - (i === 1 ? 14 : 0), 70 * pop * bounce);
    }
    ui.text(ctx, 'Goed gedaan!', M.W / 2, 226, { size: 48, color: '#43a047', stroke: '#ffffff', strokeWidth: 6 });
    const th = ui.textBlock(ctx, def.doneText || '', M.W / 2, 258, 500, { size: 25, color: '#2b3445' });
    if (!M.levels[n] && n < M.LEVEL_COUNT) {
      ui.text(ctx, 'Level ' + (n + 1) + ' komt binnenkort!', M.W / 2, 258 + th + 12, { size: 22, color: '#8a6d1e' });
    }
    if (doneT > 0.6) menu.draw(ctx);
    ctx.restore();
  }
})(window.Molen);
