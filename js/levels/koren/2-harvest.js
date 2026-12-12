// Chapter 3, level 2: harvest the wheat with a scythe.
// Swing the scythe at the wheat (two swings per patch), pick up the sheaf
// (schoof) and bring it to the cart. You can carry two at a time. 8 sheaves.
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;
  const SPEED = 220;
  const KID_MIN = 290, KID_MAX = 815;
  const CART_X = 330;
  const PATCH_W = 48;
  const PATCHES = [460, 510, 560, 610, 660, 710, 760, 810];
  const HITS = 2;
  const CARRY = 2;

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 420, facing: 1, walk: 0, moving: false, swing: 0 };
    const patches = PATCHES.map(function (x) { return { x: x, hits: 0, state: 'stand', shake: 0 }; });
    let carrying = 0, inCart = 0, t = 0, winT = 0, phase = 'play', completed = false;
    let told = { start: false, sheaf: false, full: false, cart: false };

    function nearCart() { return Math.abs(p.x - CART_X) < 90; }
    function nearest(state, range) {
      let best = null;
      patches.forEach(function (pa) {
        if (pa.state !== state) return;
        const d = Math.abs(pa.x - p.x);
        if (d < range && (!best || d < Math.abs(best.x - p.x))) best = pa;
      });
      return best;
    }
    // The wheat in front of the child (in the direction it faces), or right next to it.
    function wheatInReach() {
      let best = null;
      patches.forEach(function (pa) {
        if (pa.state !== 'stand') return;
        const d = (pa.x - p.x) * p.facing;
        if (d > -20 && d < 70 && (!best || Math.abs(pa.x - p.x) < Math.abs(best.x - p.x))) best = pa;
      });
      return best || nearest('stand', 40);
    }

    function update(dt) {
      t += dt;
      parts.update(dt);
      patches.forEach(function (pa) { if (pa.shake > 0) pa.shake -= dt; });
      if (!told.start) {
        told.start = true;
        api.hint('Maai het graan met de zeis: ga ervoor staan en druk op ' + M.k('spatie', '✋') + '.', 4.5);
      }
      if (phase === 'win') {
        winT += dt;
        if (Math.random() < dt * 6) parts.burst(100 + Math.random() * 760, 100 + Math.random() * 120, 12, ui.CONFETTI, { speed: 160 });
        if (winT > 2.5 && !completed) { completed = true; api.sound('win'); api.complete(); }
        return;
      }
      if (p.swing > 0) { p.swing -= dt; return; }

      const I = M.input;
      const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      if (dir) p.facing = dir;
      p.moving = dir !== 0;
      p.x = M.clamp(p.x + dir * SPEED * dt, KID_MIN, KID_MAX);
      if (p.moving) p.walk += dt * 13;

      if (!I.pressed('action')) return;
      const sheaf = nearest('sheaf', 40);
      if (carrying > 0 && nearCart()) {
        inCart += carrying;
        carrying = 0;
        api.sound('fix');
        parts.burst(CART_X, GROUND - 90, 14, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 160, life: 0.8, size: 6 });
        if (inCart >= PATCHES.length) {
          phase = 'win';
          winT = 0;
          api.hint('De kar is vol! Al het graan is geoogst.', 3);
        } else if (!told.cart) {
          told.cart = true;
          api.hint('Op de kar! Nog ' + (PATCHES.length - inCart) + ' schoven.', 3);
        }
      } else if (sheaf && carrying < CARRY) {
        sheaf.state = 'taken';
        carrying++;
        api.sound('pickup');
        if (carrying === CARRY && !told.full) {
          told.full = true;
          api.hint('Je armen zijn vol. Breng de schoven naar de kar!', 3.5);
        }
      } else if (sheaf && carrying >= CARRY) {
        api.hint('Je kunt er maar twee tegelijk dragen. Breng ze eerst naar de kar.', 3.5);
      } else {
        const pa = wheatInReach();
        if (pa) {
          p.facing = pa.x >= p.x ? 1 : -1;
          p.swing = 0.35;
          pa.hits++;
          pa.shake = 0.3;
          api.sound('chop');
          parts.burst(pa.x, GROUND - 40, 8, ['#f2c14e', '#c99522', '#e8d38a'], { speed: 150, life: 0.6, size: 5 });
          if (pa.hits >= HITS) {
            pa.state = 'sheaf';
            api.sound('fix');
            if (!told.sheaf) {
              told.sheaf = true;
              api.hint('Een schoof! Pak hem op met ' + M.k('spatie', '✋') + ' en breng hem naar de kar.', 4.5);
            }
          }
        } else if (nearCart()) {
          api.hint('Maai eerst het graan, dan breng je de schoven hierheen.', 3);
        } else {
          api.hint('Loop naar het graan en druk op ' + M.k('spatie', '✋') + '.', 3);
        }
      }
    }

    // ---------- drawing ----------

    function drawPrompt(ctx, x, y) {
      if (M.input.isTouch) {
        D.circle(ctx, x, y, 18, 'rgba(230,80,60,0.9)');
        ui.text(ctx, '✋', x, y + 1, { size: 20, color: '#fff' });
      } else {
        D.keycap(ctx, x, y, 'spatie', 26);
      }
    }

    function drawArrow(ctx, x, y) {
      const by = y + Math.sin(t * 5) * 8;
      ctx.fillStyle = '#ff9800';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 16, by - 22); ctx.lineTo(x + 16, by - 22); ctx.lineTo(x + 16, by - 4);
      ctx.lineTo(x + 28, by - 4); ctx.lineTo(x, by + 20); ctx.lineTo(x - 28, by - 4); ctx.lineTo(x - 16, by - 4);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
    }

    function drawHud(ctx) {
      ui.panel(ctx, 90, 14, 230, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      D.icon(ctx, 'sheaf', 130, 47, 46);
      ui.text(ctx, inCart + ' / ' + PATCHES.length, 236, 49, { size: 28, color: '#5a3a00' });
      ui.panel(ctx, 332, 14, 120, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      for (let i = 0; i < CARRY; i++) {
        ctx.save();
        if (i >= carrying) ctx.globalAlpha = 0.25;
        D.icon(ctx, 'sheaf', 370 + i * 44, 47, 40);
        ctx.restore();
      }
    }

    function draw(ctx) {
      D.sky(ctx);
      D.sun(ctx, 860, 90, 34, t);
      for (let i = 0; i < 4; i++) D.cloud(ctx, ((i * 280 + t * 10) % 1200) - 150, 80 + (i % 2) * 40, 0.7);
      D.hills(ctx, 60, 340, '#9bd77a', 12, 150);
      D.cornmill(ctx, 640, 360, { scale: 0.3, angle: -t * 0.8, cloth: [1, 1, 1, 1] });
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 40, M.W, M.H);
      // stubble field behind the wheat
      ctx.fillStyle = '#d9c27a';
      ctx.fillRect(430, GROUND - 40, 420, 36);
      ctx.fillStyle = '#d9b77a';
      ctx.fillRect(0, GROUND - 4, M.W, 28);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 24, M.W, M.H);

      D.hayCart(ctx, CART_X, GROUND + 4, inCart);
      ui.text(ctx, 'Kar', CART_X, GROUND + 30, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });

      patches.forEach(function (pa) {
        const sh = pa.shake > 0 ? Math.sin(t * 60) * 3 : 0;
        if (pa.state === 'stand') {
          D.wheatPlants(ctx, pa.x + sh, GROUND - 6, PATCH_W + 6, pa.hits ? 0.75 : 1, 1, t);
        } else {
          D.wheatPlants(ctx, pa.x, GROUND - 6, PATCH_W + 6, 1, 1, t, true);
          if (pa.state === 'sheaf') D.sheaf(ctx, pa.x, GROUND - 2, 1);
        }
      });

      if (phase === 'play' && p.swing <= 0) {
        if (carrying >= CARRY || (carrying > 0 && !patches.some(function (pa) { return pa.state === 'sheaf'; }) && !nearCart())) {
          if (!nearCart()) drawArrow(ctx, CART_X, GROUND - 170);
        }
      }

      D.shadow(ctx, p.x, GROUND + 6, 24);
      D.kid(ctx, p.x, GROUND + 4, {
        character: api.character, facing: p.facing, t: t, scale: 0.92,
        moving: p.moving && p.swing <= 0, walk: p.walk,
        pose: phase === 'win' ? 'cheer' : (carrying ? 'cheer' : (p.swing > 0 ? 'work' : null))
      });
      if (carrying > 0) {
        for (let i = 0; i < carrying; i++) {
          ctx.save();
          ctx.translate(p.x - 14 + i * 26, GROUND - 92);
          ctx.rotate(-1.45);
          D.sheaf(ctx, 0, 0, 0.6);
          ctx.restore();
        }
      } else if (phase === 'play') {
        const k = p.swing > 0 ? 1 - p.swing / 0.35 : 0;
        D.scythe(ctx, p.x + p.facing * 16, GROUND - 52, p.facing, k);
      }

      if (phase === 'play' && p.swing <= 0) {
        const sheaf = nearest('sheaf', 40);
        if ((carrying > 0 && nearCart()) || (sheaf && carrying < CARRY) || (!sheaf && wheatInReach() && carrying < CARRY)) {
          drawPrompt(ctx, p.x, GROUND - 150 + Math.sin(t * 5) * 3);
        }
      }
      parts.draw(ctx);
      drawHud(ctx);
    }

    return {
      update: update, draw: draw,
      debug: {
        p: p, patches: patches,
        get carrying() { return carrying; }, get inCart() { return inCart; }, get phase() { return phase; }
      }
    };
  }

  M.registerLevel('koren', 2, {
    title: 'Oogsten',
    intro: [
      { icon: 'scythe', text: function () { return 'Maai het graan met de zeis: druk op ' + M.k('spatie', '✋') + '.'; } },
      { icon: 'sheaf', text: 'Pak de schoven op. Je kunt er twee tegelijk dragen.' },
      { icon: 'wheat', text: 'Breng alle 8 schoven naar de kar.' }
    ],
    doneText: 'Wat een mooie oogst! Nu gaat het graan naar de korenmolen.',
    create: create
  });
})(window.Molen);
