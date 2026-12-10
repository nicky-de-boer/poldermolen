// Title screen: pick a boy or girl, then play (or continue).
(function (M) {
  const D = M.draw, ui = M.ui;

  // Shared countryside backdrop for menu screens.
  M.drawMenuBackground = function (ctx, t, millAngle) {
    D.sky(ctx);
    D.sun(ctx, M.W - 190, 92, 40, t);
    D.cloud(ctx, ((t * 12) % (M.W + 300)) - 150, 90, 0.9);
    D.cloud(ctx, ((t * 7 + 500) % (M.W + 300)) - 150, 160, 0.6);
    D.hills(ctx, t * 3, 360, '#8fd16a', 14, 140);
    D.miniMill(ctx, 120, 372, 0.7, t * 0.8, '#5f8f4a');
    D.miniMill(ctx, 420, 366, 0.5, -t * 0.6, '#6f9f55');
    D.hills(ctx, 200, 420, '#6cc04a', 10, 200);
    // ditch
    ctx.fillStyle = '#5aa9e6';
    ctx.fillRect(0, 468, M.W, 12);
    ctx.fillStyle = '#4caf45';
    ctx.fillRect(0, 480, M.W, M.H - 480);
    D.windmill(ctx, 760, 470, { scale: 0.86, angle: millAngle, cloth: [1, 1, 1, 1] });
    D.tulips(ctx, 20, 530, 66, 3);
  };

  let menu, confirmReset = 0;

  function kidButton(character, x, label) {
    return {
      x: x, y: 176, w: 180, h: 196, color: '#5aa0e6',
      character: character,
      onPress: function () {
        M.save.data.character = character;
        M.save.write();
        menu.focus = 2; // jump to the play button
      },
      draw: function (ctx, bx, by, focused, t) {
        const chosen = M.save.data.character === character;
        if (chosen) {
          D.rr(ctx, bx + 8, by + 8, 164, 140, 14);
          ctx.fillStyle = 'rgba(255,243,107,0.55)';
          ctx.fill();
        }
        D.shadow(ctx, 0, 52, 30);
        D.kid(ctx, 0, 52, {
          character: character, scale: 1.05,
          pose: chosen ? 'cheer' : null
        });
        ui.text(ctx, label, 0, by + 172, { size: 26, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 5 });
        if (chosen) D.icon(ctx, 'check', bx + 156, by + 22, 34);
      }
    };
  }

  M.screens.start = {
    enter: function () {
      confirmReset = 0;
      const buttons = [
        kidButton('boy', 100, 'Jongen'),
        kidButton('girl', 310, 'Meisje'),
        {
          x: 115, y: 394, w: 360, h: 76, size: 32, color: '#43a047',
          label: M.save.hasProgress() ? 'Verder spelen ▶' : 'Spelen ▶',
          onPress: function () {
            if (!M.save.data.character) {
              ui.hint('Kies eerst: ben je een jongen of een meisje?');
              menu.focus = 0;
              return;
            }
            M.setScreen(M.screens.levelselect);
          }
        }
      ];
      if (M.save.hasProgress()) {
        buttons.push({
          x: 165, y: 482, w: 260, h: 44, size: 20, color: '#8d6e63',
          label: 'Opnieuw beginnen',
          onPress: function (b) {
            if (confirmReset > 0) {
              M.save.reset();
              ui.hint('Alles staat weer op het begin!');
              M.screens.start.enter();
            } else {
              confirmReset = 3;
              b.label = 'Zeker weten? Druk nog eens';
              b.color = '#e53935';
            }
          }
        });
      }
      menu = new ui.Menu(buttons, M.save.data.character ? 2 : 0);
    },

    update: function (dt) {
      menu.update(dt);
      if (confirmReset > 0) {
        confirmReset -= dt;
        if (confirmReset <= 0) {
          const b = menu.buttons[3];
          b.label = 'Opnieuw beginnen';
          b.color = '#8d6e63';
        }
      }
    },

    draw: function (ctx) {
      const t = M.time;
      M.drawMenuBackground(ctx, t, t * 0.9);
      ui.text(ctx, 'Ik word molenaar!', 300, 72, {
        size: 60, color: '#ffdd33', stroke: '#7a3e00', strokeWidth: 10
      });
      ui.text(ctx, 'Wie wil er molenaar worden?', 300, 140, {
        size: 26, color: '#ffffff', stroke: 'rgba(30,60,110,0.6)', strokeWidth: 6
      });
      menu.draw(ctx);
    }
  };
})(window.Molen);
