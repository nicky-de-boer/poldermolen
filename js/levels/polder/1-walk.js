// Level 1: walk through the village and polder to the mill.
// Side-scrolling: collect key, hammer and oil can; jump over puddles and chickens.
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;      // y of the path
  const WORLD = 4500;      // world length in px
  const MILL_X = 4250;     // mill position
  const SPEED = 230;
  const JUMP = 640;
  const GRAVITY = 1700;

  const ITEM_DEFS = [
    { id: 'key', name: 'de sleutel', x: 780 },
    { id: 'hammer', name: 'de hamer', x: 1950 },
    { id: 'oil', name: 'het oliekannetje', x: 3550 }
  ];
  const PUDDLES = [{ x: 520, w: 90 }, { x: 1600, w: 100 }, { x: 2800, w: 90 }, { x: 3800, w: 110 }];
  const CHICKENS = [{ min: 1050, max: 1250 }, { min: 2250, max: 2450 }, { min: 3150, max: 3330 }];
  const HOUSE_COLORS = ['#c0583f', '#9c4a3a', '#d98c5f', '#7f9bb8', '#e3c07a', '#a5624a'];

  function create(api) {
    const parts = new ui.Particles();
    const p = {
      x: 140, y: GROUND, vy: 0, onGround: true, facing: 1, walk: 0,
      moving: false, state: 'play', timer: 0, invuln: 0, respawnX: 140
    };
    const items = ITEM_DEFS.map(function (d) { return Object.assign({ got: false }, d); });
    const chickens = CHICKENS.map(function (c, i) {
      return { min: c.min, max: c.max, x: (c.min + c.max) / 2, dir: i % 2 ? -1 : 1, peck: 0, t: i };
    });
    let cam = 0, t = 0, millHinted = false, winT = 0, completed = false;
    const mistakes = { puddle: 0, chicken: 0 };

    function jumpHint() {
      return M.k('Spring met ↑ of spatie!', 'Tik op ▲ of ✋ om te springen!');
    }

    function oops(kind, obstacle) {
      p.state = 'oops';
      p.timer = 1.2;
      p.vy = 0;
      mistakes[kind]++;
      if (kind === 'puddle') {
        api.sound('splash');
        parts.burst(p.x, GROUND, 18, ['#62a9e6', '#3d86c9', '#ffffff'], { shape: 'circle', speed: 200, life: 0.8 });
        api.hint('Oei, natte voeten! ' + jumpHint(), 4);
        p.respawnX = p.facing > 0 ? obstacle.x - 110 : obstacle.x + obstacle.w + 110;
      } else {
        api.sound('cluck');
        parts.burst(p.x, GROUND - 40, 14, ['#ffffff', '#f0f0f0', '#ffe0b2'], { speed: 160, life: 1.1, size: 9 });
        api.hint(mistakes.chicken > 1
          ? 'Tok tok! Wacht tot de kip dichtbij is en spring dan.'
          : 'Tok tok! Pas op voor de kip. ' + jumpHint(), 4);
        p.respawnX = p.facing > 0 ? obstacle.min - 130 : obstacle.max + 130;
      }
    }

    function missingNames() {
      const names = items.filter(function (it) { return !it.got; }).map(function (it) { return it.name; });
      if (names.length <= 1) return names.join('');
      return names.slice(0, -1).join(', ') + ' en ' + names[names.length - 1];
    }

    function update(dt) {
      t += dt;
      parts.update(dt);

      // chickens wander back and forth and peck now and then
      chickens.forEach(function (c) {
        c.t += dt;
        if (c.peck > 0) {
          c.peck -= dt;
        } else {
          c.x += c.dir * 45 * dt;
          if (c.x > c.max) { c.x = c.max; c.dir = -1; }
          if (c.x < c.min) { c.x = c.min; c.dir = 1; }
          if (Math.random() < dt * 0.4) c.peck = 0.8;
        }
      });

      if (p.state === 'oops') {
        p.timer -= dt;
        if (p.timer <= 0) {
          p.state = 'play';
          p.x = p.respawnX;
          p.y = GROUND;
          p.onGround = true;
          p.invuln = 1.5;
        }
      } else if (p.state === 'win') {
        winT += dt;
        if (Math.random() < dt * 6) {
          parts.burst(MILL_X - 200 + Math.random() * 400, 120 + Math.random() * 100, 12, ui.CONFETTI, { speed: 160 });
        }
        // little happy hops
        if (p.onGround && winT < 2.5) { p.vy = -380; p.onGround = false; }
        physics(dt);
        if (winT > 1.6 && !completed) { completed = true; api.complete(); }
      } else {
        playUpdate(dt);
      }

      cam = M.clamp(p.x - 360, 0, WORLD - M.W);
    }

    function physics(dt) {
      p.vy += GRAVITY * dt;
      p.y += p.vy * dt;
      if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; p.onGround = true; }
    }

    function playUpdate(dt) {
      const I = M.input;
      const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      if (dir) p.facing = dir;
      p.moving = dir !== 0;
      p.x = M.clamp(p.x + dir * SPEED * dt, 40, MILL_X - 120);
      if ((I.pressed('up') || I.pressed('action')) && p.onGround) {
        p.vy = -JUMP;
        p.onGround = false;
        api.sound('jump');
      }
      physics(dt);
      if (p.moving && p.onGround) p.walk += dt * 13;
      if (p.invuln > 0) p.invuln -= dt;

      // pick up items
      items.forEach(function (it) {
        if (!it.got && Math.abs(p.x - it.x) < 42 && p.y > GROUND - 140) {
          it.got = true;
          api.sound('pickup');
          parts.burst(it.x, GROUND - 60, 16, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 180, life: 0.9, size: 7 });
          const left = items.filter(function (i) { return !i.got; }).length;
          api.hint('Je hebt ' + it.name + '! ' + (left ? 'Nog ' + left + ' te gaan.' : 'Alles is binnen. Op naar de molen!'), 3);
        }
      });

      // obstacles (skip while blinking after a mistake)
      if (p.invuln <= 0) {
        for (let i = 0; i < PUDDLES.length; i++) {
          const pd = PUDDLES[i];
          if (p.onGround && p.x > pd.x + 14 && p.x < pd.x + pd.w - 14) { oops('puddle', pd); return; }
        }
        for (let i = 0; i < chickens.length; i++) {
          const c = chickens[i];
          if (Math.abs(p.x - c.x) < 24 && p.y > GROUND - 30) { oops('chicken', c); return; }
        }
      }

      // arriving at the mill
      if (p.x >= MILL_X - 140) {
        if (items.every(function (it) { return it.got; })) {
          p.state = 'win';
          p.moving = false;
          p.facing = 1;
          api.sound('win');
          ui.clearHint();
        } else if (!millHinted) {
          millHinted = true;
          api.hint('Je mist nog ' + missingNames() + '. Loop terug en zoek goed!', 5);
        }
      } else if (p.x < MILL_X - 320) {
        millHinted = false;
      }
    }

    // ---------- drawing ----------

    function drawBackground(ctx) {
      D.sky(ctx);
      D.sun(ctx, 820 - cam * 0.02, 90, 36, t);
      for (let i = 0; i < 8; i++) {
        const cx = ((i * 520 - cam * 0.15 + t * 8) % 4200 + 4200) % 4200 - 200;
        if (cx < M.W + 50) D.cloud(ctx, cx, 70 + (i % 3) * 40, 0.6 + (i % 2) * 0.3);
      }
      D.hills(ctx, cam * 0.25, 330, '#9bd77a', 12, 150);
      // far-away mills
      for (let i = 0; i < 9; i++) {
        const mx = i * 640 + 300 - cam * 0.3;
        if (mx > -60 && mx < M.W + 60) D.miniMill(ctx, mx, 336, 0.5, t * 0.5 + i, '#7fb565');
      }
      D.hills(ctx, cam * 0.45 + 100, 372, '#7cc75a', 8, 220);
    }

    function visible(x, w) { return x + w > cam - 50 && x < cam + M.W + 50; }

    function drawScenery(ctx) {
      // village houses
      for (let i = 0; i < 7; i++) {
        const hx = 40 + i * 205, hw = 160 + (i % 3) * 14, hh = 150 + (i % 2) * 34;
        if (visible(hx, hw)) D.house(ctx, hx, GROUND - 16, hw, hh, HOUSE_COLORS[i % HOUSE_COLORS.length], i + 1);
      }
      [1480, 2120, 2960].forEach(function (x, i) {
        if (visible(x - 60, 120)) D.tree(ctx, x, GROUND - 16, 1 + (i % 2) * 0.15);
      });
      if (visible(1700, 360)) D.farm(ctx, 1700, GROUND - 18);
      if (visible(2150, 900)) D.fence(ctx, 2150, 3050, GROUND - 16);
      [2380, 2720].forEach(function (x, i) {
        if (visible(x - 60, 120)) D.cow(ctx, x, GROUND - 20, 0.9, i ? -1 : 1, t + i);
      });
      // polder ditch with reeds and willows
      if (visible(3050, 1500)) {
        ctx.fillStyle = '#5aa9e6';
        ctx.fillRect(Math.max(3050, cam - 10), GROUND - 34, M.W + 20, 14);
        for (let x = 3080; x < 4500; x += 260) {
          if (visible(x, 50)) D.reeds(ctx, x, GROUND - 22, 6, t);
        }
        [3300, 3700, 4500].forEach(function (x) { if (visible(x - 50, 100)) D.willow(ctx, x, GROUND - 30, 0.9); });
      }
      [1380, 3020].forEach(function (x) {
        if (visible(x - 60, 130)) D.sign(ctx, x, GROUND - 10, 'Molen');
      });
      if (visible(3900, 200)) D.tulips(ctx, 3900, GROUND - 14, 12, 7);
    }

    function drawGround(ctx) {
      // grass behind path
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 22, M.W, M.H - GROUND + 22);
      // path: cobbles in the village, sand outside
      const villageEnd = 1450 - cam;
      ctx.fillStyle = '#e0c48f';
      ctx.fillRect(0, GROUND - 10, M.W, 44);
      if (villageEnd > 0) {
        ctx.fillStyle = '#c9b8a0';
        ctx.fillRect(0, GROUND - 10, Math.min(M.W, villageEnd), 44);
        ctx.fillStyle = 'rgba(120,100,80,0.35)';
        const start = Math.floor(cam / 30) * 30;
        for (let x = start; x < Math.min(cam + M.W, 1450); x += 30) {
          for (let r = 0; r < 3; r++) {
            D.rr(ctx, x - cam + (r % 2) * 15, GROUND - 7 + r * 13, 24, 10, 4);
            ctx.fill();
          }
        }
      }
      // grass edge and tufts in front
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 34, M.W, M.H - GROUND - 34);
      ctx.fillStyle = '#3f9a3a';
      const s0 = Math.floor(cam / 70) * 70;
      for (let x = s0; x < cam + M.W + 70; x += 70) {
        const gx = x - cam + D.rand(x) * 30;
        ctx.beginPath();
        ctx.moveTo(gx, GROUND + 62);
        ctx.lineTo(gx + 5, GROUND + 46);
        ctx.lineTo(gx + 9, GROUND + 62);
        ctx.lineTo(gx + 14, GROUND + 50);
        ctx.lineTo(gx + 18, GROUND + 62);
        ctx.fill();
      }
    }

    function drawHud(ctx) {
      // collected items
      ui.panel(ctx, 90, 14, 214, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      items.forEach(function (it, i) {
        const x = 128 + i * 68, y = 47;
        if (it.got) {
          D.icon(ctx, it.id, x, y, 46);
        } else {
          ctx.save();
          ctx.globalAlpha = 0.25;
          D.icon(ctx, it.id, x, y, 46);
          ctx.restore();
          ui.text(ctx, '?', x, y + 2, { size: 28, color: '#8a6d1e' });
        }
      });
      // progress track to the mill
      const x1 = 340, x2 = 830, y = 47;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
      ctx.strokeStyle = '#ffdd33';
      ctx.lineWidth = 6;
      const fx = x1 + (x2 - x1) * M.clamp(p.x / (MILL_X - 120), 0, 1);
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(fx, y); ctx.stroke();
      items.forEach(function (it) {
        const ix = x1 + (x2 - x1) * it.x / (MILL_X - 120);
        D.circle(ctx, ix, y, 6, it.got ? '#43a047' : '#ff9800');
      });
      D.windmill(ctx, x2 + 18, y + 22, { scale: 0.1, cloth: [1, 1, 1, 1] });
      D.circle(ctx, fx, y, 11, api.character === 'girl' ? '#ffcf3f' : '#e94b3c');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    function draw(ctx) {
      drawBackground(ctx);
      drawGround(ctx);

      ctx.save();
      ctx.translate(-cam, 0);
      drawScenery(ctx);

      // the (broken) mill waiting at the end
      D.windmill(ctx, MILL_X, GROUND + 6, {
        scale: 0.78, doorBroken: true, stairsBroken: true, sailsMissing: [1], angle: 0.3
      });

      PUDDLES.forEach(function (pd) { if (visible(pd.x, pd.w)) D.puddle(ctx, pd.x, GROUND + 6, pd.w, t); });

      items.forEach(function (it) {
        if (it.got || !visible(it.x - 40, 80)) return;
        const bob = Math.sin(t * 3 + it.x) * 6;
        D.circle(ctx, it.x, GROUND - 60 + bob, 32, 'rgba(255,255,200,0.55)');
        D.icon(ctx, it.id, it.x, GROUND - 60 + bob, 52);
        D.shadow(ctx, it.x, GROUND + 6, 18, 0.12);
      });

      chickens.forEach(function (c) {
        if (visible(c.x - 40, 80)) D.chicken(ctx, c.x, GROUND + 4, c.dir, c.peck > 0 ? 0 : c.t, c.peck > 0);
      });

      // player (blinks while invulnerable)
      if (!(p.invuln > 0 && Math.floor(p.invuln * 10) % 2 === 0)) {
        D.shadow(ctx, p.x, GROUND + 6, 26 * (1 - (GROUND - p.y) / 300));
        D.kid(ctx, p.x, p.y + 4, {
          character: api.character, facing: p.facing,
          moving: p.moving && p.onGround, walk: p.walk, air: !p.onGround && p.state === 'play',
          mood: p.state === 'oops' ? 'oops' : null,
          pose: p.state === 'win' ? 'cheer' : null
        });
      }
      parts.draw(ctx);
      ctx.restore();

      drawHud(ctx);
    }

    // 'debug' is only used by automated tests.
    return { update: update, draw: draw, debug: { p: p, chickens: chickens, items: items } };
  }

  M.registerLevel('polder', 1, {
    title: 'Naar de molen',
    intro: [
      { icon: 'mill', text: 'Loop naar de oude molen.' },
      { icon: 'key', text: 'Pak onderweg de sleutel, de hamer en het oliekannetje.' },
      { keys: function () { return M.k(['←', '→'], ['◀', '▶']); }, text: 'Lopen' },
      { keys: function () { return M.k(['↑', 'spatie'], ['▲']); }, text: 'Spring over plassen en kippen' }
    ],
    doneText: 'Je bent bij de molen! Maar oei... hij is kapot. Kun jij hem maken?',
    create: create
  });
})(window.Molen);
