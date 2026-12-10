// Level 3: get the mill ready.
// 1) Put cloth on each sail (the lowest sail; the mill then turns a quarter).
// 2) Turn the cap into the wind at the winch wheel (kruien), using the compass.
// 3) Release the brake (vang): the mill starts turning.
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;
  const MILL = { x: 480, scale: 0.8 };
  const HUB_Y = GROUND - 262 * MILL.scale;
  const WHEEL_X = MILL.x + 215;
  const BRAKE_X = MILL.x - 215;
  const WIND = -0.55;          // wind comes from the front-left
  const CAP_START = 0.35;      // cap starts turned the wrong way
  const SPEED = 230;
  const TURN_SPEED = 0.7;      // radians per second while turning the cap

  const COMPASS = { x: M.W - 112, y: 172, r: 62 };

  const STEPS = [
    { id: 'sails', label: 'Zeilen' },
    { id: 'cap', label: 'Kruien' },
    { id: 'brake', label: 'Vang los' }
  ];

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 260, facing: 1, walk: 0, moving: false, state: 'play', timer: 0 };
    const cloth = [false, false, false, false];
    let angle = 0, turnFrom = 0, turnT = -1;      // quarter turn animation after each sail
    let cap = CAP_START, aligned = false, wheelAngle = 0;
    let brakeOff = false, spin = 0, winT = 0, completed = false;
    let t = 0, started = false, idle = 0;
    const streaks = [];
    for (let i = 0; i < 14; i++) streaks.push({ x: Math.random() * M.W, y: 90 + Math.random() * 300, l: 30 + Math.random() * 50 });

    const clothCount = function () { return cloth.filter(Boolean).length; };
    const done = function (id) {
      if (id === 'sails') return clothCount() === 4;
      if (id === 'cap') return aligned;
      return brakeOff;
    };

    // Which sail points down right now?
    function bottomSail() {
      const q = Math.round((Math.PI - angle) / (Math.PI / 2));
      return ((q % 4) + 4) % 4;
    }

    function spotAt(x) {
      if (Math.abs(x - MILL.x) < 60) return 'sail';
      if (Math.abs(x - WHEEL_X) < 55) return 'wheel';
      if (Math.abs(x - BRAKE_X) < 55) return 'brake';
      return null;
    }

    // Where the bouncing arrow points: the next useful thing to do.
    function nextTarget() {
      if (clothCount() < 4) return MILL.x;
      if (!aligned) return WHEEL_X;
      if (!brakeOff) return BRAKE_X;
      return null;
    }

    function act() {
      const spot = spotAt(p.x);
      if (!spot) {
        api.hint('Loop naar de pijl en druk op ' + M.k('spatie', '✋') + '.', 3);
        return;
      }
      if (spot === 'sail') {
        if (clothCount() === 4) { api.hint('Alle zeilen liggen er al op!', 2.5); return; }
        if (turnT >= 0) return;
        p.state = 'work';
        p.timer = 0.9;
        p.facing = 1;
      } else if (spot === 'wheel') {
        if (aligned) { api.hint('De molen staat al goed in de wind!', 2.5); return; }
        p.state = 'turn';
        p.x = WHEEL_X - 46;
        p.facing = 1;
        api.hint(M.k('Draai met ← en →', 'Draai met ◀ en ▶') + ' tot de rode neus van de molen naar het wolkje wijst!', 5);
      } else if (spot === 'brake') {
        if (clothCount() < 4) { api.sound('oops'); api.hint('Wacht! Leg eerst de zeilen op alle wieken.', 4); return; }
        if (!aligned) { api.sound('oops'); api.hint('Zet de molen eerst in de wind. Dat doe je bij het kruirad.', 4); return; }
        brakeOff = true;
        p.state = 'win';
        winT = 0;
        api.sound('fix');
        api.hint('De vang is eraf... kijk, de molen gaat draaien!', 4);
      }
    }

    function update(dt) {
      t += dt;
      parts.update(dt);
      streaks.forEach(function (s) {
        s.x += Math.sign(-Math.sin(WIND)) * 260 * dt;
        if (s.x > M.W + 60) s.x = -60;
        if (s.x < -60) s.x = M.W + 60;
      });
      if (!started) {
        started = true;
        api.hint('De zeilen liggen nog in een rol. Leg ze op de wieken!', 4);
      }

      // quarter turn after a sail got its cloth
      if (turnT >= 0) {
        turnT = Math.min(1, turnT + dt / 1.1);
        const e = turnT < 0.5 ? 2 * turnT * turnT : 1 - Math.pow(-2 * turnT + 2, 2) / 2;
        angle = turnFrom - e * Math.PI / 2;
        if (turnT >= 1) turnT = -1;
      }

      if (brakeOff) {
        spin = Math.min(2.6, spin + dt * 0.9);
        angle -= spin * dt;
      }

      if (p.state === 'work') {
        p.timer -= dt;
        if (p.timer <= 0) {
          const i = bottomSail();
          cloth[i] = true;
          p.state = 'play';
          idle = 0;
          api.sound('fix');
          parts.burst(MILL.x, GROUND - 90, 14, ['#ffffff', '#fbf3e0', '#ffd52e'], { shape: 'star', speed: 160, life: 0.9, size: 6 });
          if (clothCount() < 4) {
            turnFrom = angle;
            turnT = 0;
            api.hint('Mooi! De molen draait een stukje. Nog ' + (4 - clothCount()) + ' zeilen.', 3);
          } else {
            api.hint('Alle zeilen liggen erop! Loop nu naar het kruirad.', 4);
          }
        }
        return;
      }

      if (p.state === 'turn') {
        const I = M.input;
        const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
        // right = clockwise on the compass
        cap -= dir * TURN_SPEED * dt;
        wheelAngle += dir * 3 * dt;
        if (Math.abs(cap - WIND) < 0.07) {
          cap = WIND;
          aligned = true;
          p.state = 'play';
          idle = 0;
          api.sound('pickup');
          parts.burst(COMPASS.x, COMPASS.y, 16, ['#43a047', '#ffd52e', '#ffffff'], { shape: 'star', speed: 180, life: 0.9, size: 6 });
          api.hint('Goed zo! De molen staat recht in de wind. Haal nu de vang eraf.', 4.5);
        } else if (I.pressed('action') || I.pressed('up') || I.pressed('down')) {
          p.state = 'play';
        }
        return;
      }

      if (p.state === 'win') {
        winT += dt;
        if (winT > 1.5 && Math.random() < dt * 5) {
          parts.burst(150 + Math.random() * 660, 90 + Math.random() * 120, 12, ui.CONFETTI, { speed: 160 });
        }
        if (winT > 3.2 && !completed) {
          completed = true;
          api.sound('win');
          api.complete();
        }
        return;
      }

      const I = M.input;
      const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      if (dir) p.facing = dir;
      p.moving = dir !== 0;
      p.x = M.clamp(p.x + dir * SPEED * dt, 40, 920);
      if (p.moving) p.walk += dt * 13;
      if (I.pressed('action')) act();

      idle += dt;
      if (idle > 15) {
        idle = 0;
        if (clothCount() < 4) api.hint('Ga onder de molen staan, bij de onderste wiek, en druk op ' + M.k('spatie', '✋') + '.', 5);
        else if (!aligned) api.hint('Loop naar het kruirad rechts van de molen en druk op ' + M.k('spatie', '✋') + '.', 5);
        else api.hint('Loop naar de vang links van de molen en druk op ' + M.k('spatie', '✋') + '.', 5);
      }
    }

    // ---------- drawing ----------

    function drawWheel(ctx) {
      const x = WHEEL_X, y = GROUND - 70;
      ctx.fillStyle = '#8a5a32';
      ctx.fillRect(x - 6, y, 12, 70);
      // rope / chain up to the cap
      ctx.strokeStyle = '#6d4520';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - 40);
      ctx.quadraticCurveTo(x - 60, HUB_Y + 40, MILL.x + 34, HUB_Y - 6);
      ctx.stroke();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(wheelAngle);
      ctx.strokeStyle = '#9a6b3f';
      ctx.lineWidth = 7;
      D.circle(ctx, 0, 0, 40);
      ctx.stroke();
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -40);
        ctx.stroke();
        D.circle(ctx, 0, -47, 5, '#c58b4f');
      }
      ctx.restore();
      D.circle(ctx, x, y, 8, '#5e3e20');
      ui.text(ctx, 'Kruirad', x, GROUND + 24, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
    }

    function drawBrake(ctx) {
      const x = BRAKE_X, y = GROUND;
      ctx.fillStyle = '#8a5a32';
      ctx.fillRect(x - 7, y - 80, 14, 80);
      // lever: down while braking, up when released
      const a = brakeOff ? -0.9 : 0.35;
      const lx = x + Math.cos(a) * 70, ly = y - 76 + Math.sin(a) * 70;
      ctx.strokeStyle = '#6d4520';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(MILL.x - 34, HUB_Y - 8);
      ctx.stroke();
      ctx.strokeStyle = '#c0392b';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y - 76);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      D.circle(ctx, x, y - 76, 7, '#5e3e20');
      ui.text(ctx, 'Vang', x, GROUND + 24, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
    }

    function drawHud(ctx) {
      ui.panel(ctx, 90, 14, 560, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      STEPS.forEach(function (st, i) {
        const x = 128 + i * 180;
        if (done(st.id)) D.icon(ctx, 'check', x, 47, 34);
        else {
          D.circle(ctx, x, 47, 15, '#ffffff');
          ctx.strokeStyle = '#bdbdbd';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        let label = st.label;
        if (st.id === 'sails') label += ' ' + clothCount() + '/4';
        ui.text(ctx, label, x + 24, 49, { size: 24, align: 'left', color: done(st.id) ? '#2e7d32' : '#5a3a00' });
      });
      // compass, bigger while turning the cap
      const big = p.state === 'turn';
      const r = big ? 84 : COMPASS.r;
      const cy = big ? COMPASS.y + 24 : COMPASS.y;
      let hint = 0;
      if (big) hint = cap > WIND ? 1 : -1;
      D.compass(ctx, COMPASS.x - (big ? 10 : 0), cy, r, WIND, cap, aligned, t, hint);
      if (big) {
        ui.text(ctx, hint > 0 ? M.k('→', '▶') : M.k('←', '◀'), COMPASS.x - 10, cy - r - 34, { size: 30, color: '#ff9800', stroke: '#ffffff', strokeWidth: 5 });
      }
      ui.text(ctx, 'Windroos', COMPASS.x - (big ? 10 : 0), cy + r + 20, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
    }

    function draw(ctx) {
      D.sky(ctx);
      D.sun(ctx, 120, 150, 30, t);
      D.cloud(ctx, ((t * 14) % 1260) - 150, 120, 0.7);
      // wind streaks
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      streaks.forEach(function (s) {
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.l * Math.sign(-Math.sin(WIND)), s.y);
        ctx.stroke();
      });
      D.hills(ctx, 80, 330, '#9bd77a', 10, 150);
      D.miniMill(ctx, 760, 338, 0.45, brakeOff ? -t * 1.5 : 0, '#7fb565');
      D.hills(ctx, 300, 380, '#7cc75a', 8, 220);
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 20, M.W, M.H);
      ctx.fillStyle = '#e0c48f';
      ctx.fillRect(0, GROUND - 6, M.W, 30);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 24, M.W, M.H);

      D.windvane(ctx, 60, GROUND - 6, WIND, t);
      drawBrake(ctx);
      drawWheel(ctx);
      D.windmill(ctx, MILL.x, GROUND + 4, {
        scale: MILL.scale, angle: angle, turn: cap - WIND + 0.0001, cloth: cloth,
        highlightSail: clothCount() < 4 && turnT < 0 && !brakeOff && p.state !== 'work' ? bottomSail() : null
      });

      // bouncing arrow at the next thing to do
      const target = nextTarget();
      if (target !== null && p.state === 'play') {
        const by = GROUND - 150 + Math.sin(t * 5) * 8;
        const tx = target === MILL.x ? MILL.x - 90 : target;
        ctx.fillStyle = '#ff9800';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx - 18, by - 22);
        ctx.lineTo(tx + 18, by - 22);
        ctx.lineTo(tx + 18, by - 4);
        ctx.lineTo(tx + 30, by - 4);
        ctx.lineTo(tx, by + 22);
        ctx.lineTo(tx - 30, by - 4);
        ctx.lineTo(tx - 18, by - 4);
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
      }

      // the child
      D.shadow(ctx, p.x, GROUND + 6, 26);
      let pose = null;
      if (p.state === 'work') pose = 'reach';
      if (p.state === 'turn') pose = 'work';
      if (p.state === 'win' && winT > 1) pose = 'cheer';
      D.kid(ctx, p.x, GROUND + 4, {
        character: api.character, facing: p.facing, t: t,
        moving: p.moving && p.state === 'play', walk: p.walk, pose: pose
      });
      if (p.state === 'play' && spotAt(p.x)) {
        const hy = GROUND - 128 + Math.sin(t * 5) * 3;
        if (M.input.isTouch) {
          D.circle(ctx, p.x, hy, 18, 'rgba(230,80,60,0.9)');
          ui.text(ctx, '✋', p.x, hy + 1, { size: 20, color: '#fff' });
        } else {
          D.keycap(ctx, p.x, hy, 'spatie', 26);
        }
      }

      parts.draw(ctx);
      drawHud(ctx);
    }

    return {
      update: update, draw: draw,
      debug: { p: p, cloth: cloth, get cap() { return cap; }, get aligned() { return aligned; } }
    };
  }

  M.registerLevel(3, {
    title: 'Molen klaarmaken',
    intro: [
      { icon: 'cloth', text: 'Leg de zeilen op de wieken.' },
      { icon: 'compass', text: 'Zet de molen in de wind bij het kruirad.' },
      { icon: 'brake', text: 'Haal de vang eraf.' },
      { keys: function () { return M.k(['←', '→'], ['◀', '▶']); }, text: function () { return 'Lopen en draaien. Doen met ' + M.k('spatie', '✋') + '.'; } }
    ],
    doneText: 'De molen draait! Nu kan hij het water uit de polder pompen.',
    create: create
  });
})(window.Molen);
