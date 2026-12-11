// Level map: four cards, locked ones show a padlock.
(function (M) {
  const D = M.draw, ui = M.ui;
  let menu;

  // How the mill looks on each card (it gets better level by level).
  function millLook(n, t) {
    switch (n) {
      case 1: return { doorBroken: true, stairsBroken: true, sailsMissing: [1] };
      case 2: return {};
      case 3: return { cloth: [1, 1, 1, 1], angle: t * 1.2 };
      default: return { cloth: [1, 1, 1, 1], angle: t * 1.8 };
    }
  }

  function card(n) {
    const x = 42 + (n - 1) * 224;
    return {
      x: x, y: 128, w: 200, h: 300, color: '#5aa0e6', n: n,
      onPress: function () {
        if (!M.levels[n - 1]) {
          ui.hint('Dit level komt binnenkort!');
        } else if (n > M.save.data.unlocked) {
          ui.hint('Speel eerst level ' + (n - 1) + ', dan gaat dit level open!');
        } else {
          M.setScreen(M.screens.level, { n: n });
        }
      },
      draw: function (ctx, bx, by, focused, t) {
        const built = !!M.levels[n - 1];
        const locked = n > M.save.data.unlocked;
        const done = !!M.save.data.done[n];
        // card face
        D.rr(ctx, bx + 10, by + 10, 180, 190, 14);
        ctx.fillStyle = n === 4 ? '#bfe3ff' : '#dff3ff';
        ctx.fill();
        ctx.save();
        D.rr(ctx, bx + 10, by + 10, 180, 190, 14);
        ctx.clip();
        ctx.fillStyle = '#7cc75a';
        ctx.fillRect(bx + 10, by + 160, 180, 40);
        if (n === 4) {
          ctx.fillStyle = '#5aa9e6';
          ctx.fillRect(bx + 10, by + 170 + Math.sin(t * 2) * 3, 180, 40);
        }
        D.windmill(ctx, 0, by + 172, Object.assign({ scale: 0.3 }, millLook(n, t)));
        ctx.restore();

        // number badge
        D.circle(ctx, bx + 32, by + 32, 22, '#ffdd33');
        ctx.strokeStyle = '#7a3e00';
        ctx.lineWidth = 3;
        ctx.stroke();
        ui.text(ctx, String(n), bx + 32, by + 34, { size: 26, color: '#7a3e00' });

        // title
        const lines = ui.wrap(ctx, M.LEVEL_NAMES[n - 1], 180, 24);
        lines.forEach(function (l, i) {
          ui.text(ctx, l, 0, by + 228 + i * 28 - (lines.length - 1) * 14, {
            size: 24, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 5
          });
        });

        if (done) D.icon(ctx, 'star', bx + 168, by + 32, 44);
        if (!built || locked) {
          D.rr(ctx, bx, by, 200, 300, 18);
          ctx.fillStyle = 'rgba(60,60,70,0.45)';
          ctx.fill();
          if (!built) {
            ui.text(ctx, 'Binnenkort', 0, by + 110, { size: 26, color: '#fff', stroke: 'rgba(0,0,0,0.5)' });
          } else {
            D.icon(ctx, 'lock', 0, by + 110, 70);
          }
        }
      }
    };
  }

  M.screens.levelselect = {
    enter: function () {
      const buttons = [1, 2, 3, 4].map(card);
      // Focus the newest playable level.
      let focus = 0;
      for (let n = 1; n <= M.LEVEL_COUNT; n++) {
        if (M.levels[n - 1] && n <= M.save.data.unlocked) focus = n - 1;
      }
      menu = new ui.Menu(buttons, focus);
    },

    update: function (dt) {
      if (ui.homePressed()) { M.setScreen(M.screens.start); return; }
      menu.update(dt);
    },

    draw: function (ctx) {
      const t = M.time;
      D.sky(ctx, '#7ccaf5', '#e5f6ff');
      D.cloud(ctx, ((t * 10) % (M.W + 300)) - 150, 70, 0.8);
      D.hills(ctx, t * 2, 430, '#8fd16a', 12, 160);
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, 470, M.W, 70);
      // dotted path connecting the cards
      ctx.strokeStyle = '#f5e2b5';
      ctx.lineWidth = 8;
      ctx.setLineDash([2, 18]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(140, 470);
      ctx.lineTo(820, 470);
      ctx.stroke();
      ctx.setLineDash([]);

      ui.text(ctx, 'Kies een level', M.W / 2, 64, {
        size: 46, color: '#ffdd33', stroke: '#7a3e00', strokeWidth: 9
      });
      ui.cornerButton(ctx, ui.HOME_BTN, 'home');
      menu.draw(ctx);
      ui.text(ctx, M.k('Kies met ← → en druk op spatie', 'Tik op een level'), M.W / 2, 505, {
        size: 22, color: '#fff', stroke: 'rgba(0,0,0,0.3)', strokeWidth: 5
      });
    }
  };
})(window.Molen);
