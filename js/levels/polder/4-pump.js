// Level 4: pump the water away.
// Rain raises the water in the polder. While the mill faces the wind it turns
// and pumps water out. Now and then the wind shifts and you turn the cap again
// at the winch wheel. Keep the water below the dike until the rain stops.
(function (M) {
  const D = M.draw, ui = M.ui;

  const DIKE_Y = 374;               // top of the dike, where the child walks
  const POLDER_BOTTOM = 540;
  const MILL = { x: 600, scale: 0.62 };
  const HUB_Y = DIKE_Y - 262 * MILL.scale;
  const WHEEL_X = 770;
  const SPEED = 230;
  const TURN_SPEED = 0.75;
  const RAIN_TIME = 75;             // seconds of rain to survive
  const COMPASS = { x: M.W - 112, y: 172, r: 62 };
  const GAUGE = { x: 22, y: 120, w: 44, h: 166 }; // kept above the touch buttons

  // Heavy showers (seconds since start).
  const SHOWERS = [[28, 38], [52, 60]];
  // When the wind shifts (seconds since start).
  const WIND_SHIFTS = [9, 24, 40, 56, 68];

  // Water level 0..1 -> y in the polder (1 = top of the dike).
  function waterY(level) { return POLDER_BOTTOM - level * (POLDER_BOTTOM - DIKE_Y); }

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 520, facing: 1, walk: 0, moving: false, state: 'play' };
    let t = 0, rainLeft = RAIN_TIME, elapsed = 0;
    let water = 0.4;
    let wind = -0.4, windTarget = -0.4, cap = -0.4;
    let spin = 0, angle = 0, wheelAngle = 0, eff = 1;
    let shiftIdx = 0, warned = false, flash = 0, winT = 0, completed = false, started = false;
    let idle = 0;
    const drops = [];
    for (let i = 0; i < 120; i++) drops.push({ x: Math.random() * M.W, y: Math.random() * M.H, s: 0.7 + Math.random() * 0.6 });
    const outflow = [];

    function raining() { return rainLeft > 0; }

    function rainRate() {
      if (!raining()) return 0;
      const heavy = SHOWERS.some(function (s) { return elapsed >= s[0] && elapsed < s[1]; });
      return heavy ? 0.032 : 0.013;
    }

    // How well the mill catches the wind: 1 = perfect, 0 = not at all.
    function efficiency() {
      const d = Math.abs(M.angleDiff(cap, wind));
      if (d < 0.12) return 1;
      return Math.max(0, Math.cos(Math.min(Math.PI / 2, (d - 0.12) * 2.2)));
    }

    function aligned() { return Math.abs(M.angleDiff(cap, wind)) < 0.12; }

    function nearWheel() { return Math.abs(p.x - WHEEL_X) < 60; }

    function shiftWind() {
      let next;
      do { next = (Math.random() * 2 - 1) * 1.0; } while (Math.abs(next - windTarget) < 0.6);
      windTarget = next;
      flash = 3;
      api.sound('oops');
      api.hint('De wind draait! Ga snel naar het kruirad en zet de molen weer in de wind.', 4.5);
    }

    function update(dt) {
      t += dt;
      parts.update(dt);
      if (!started) {
        started = true;
        api.hint('Het regent! Houd de molen in de wind, dan pompt hij het water weg.', 4.5);
      }
      if (flash > 0) flash -= dt;

      // wind slowly swings to its new direction
      const dw = windTarget - wind;
      wind += Math.sign(dw) * Math.min(Math.abs(dw), 1.1 * dt);

      // the mill turns as fast as the wind lets it
      eff = efficiency();
      spin = M.lerp(spin, 2.6 * eff + 0.15, Math.min(1, dt * 1.5));
      angle -= spin * dt;

      if (raining()) {
        elapsed += dt;
        rainLeft -= dt;
        if (shiftIdx < WIND_SHIFTS.length && elapsed >= WIND_SHIFTS[shiftIdx]) {
          shiftIdx++;
          shiftWind();
        }
        water += (rainRate() - 0.026 * eff) * dt;
        water = M.clamp(water, 0.12, 1);

        if (water > 0.78 && !warned) {
          warned = true;
          api.hint('Pas op, het water komt hoog! ' + (aligned() ? 'De molen pompt hard, volhouden!' : 'Zet de molen in de wind!'), 4);
        }
        if (water < 0.6) warned = false;

        // too high: no game over, just a second chance
        if (water >= 0.97) {
          water = 0.68;
          rainLeft = Math.min(RAIN_TIME, rainLeft + 10);
          elapsed = Math.max(0, elapsed - 10);
          shiftIdx = WIND_SHIFTS.filter(function (s) { return s <= elapsed; }).length;
          api.sound('splash');
          api.hint('Oei, het water kwam bijna over de dijk! Kijk naar de windroos: de rode neus moet naar het wolkje wijzen. Probeer het nog eens!', 6);
        }
        if (rainLeft <= 0) {
          rainLeft = 0;
          p.state = p.state === 'turn' ? 'play' : p.state;
          api.hint('Het is droog! De regen is gestopt.', 3);
        }
      } else {
        // after the rain: water drains, then celebrate
        water = Math.max(0.15, water - dt * 0.08);
        winT += dt;
        if (winT > 1 && Math.random() < dt * 5) {
          parts.burst(100 + Math.random() * 760, 90 + Math.random() * 140, 12, ui.CONFETTI, { speed: 160 });
        }
        if (winT > 3.5 && !completed) {
          completed = true;
          api.sound('win');
          api.complete();
        }
      }

      // pumped water pouring out behind the mill
      if (eff > 0.3 && Math.random() < dt * 30 * eff) {
        outflow.push({ x: MILL.x + 46, y: DIKE_Y - 18, vx: 60 + Math.random() * 50, vy: -40 - Math.random() * 30, life: 1 });
      }
      for (let i = outflow.length - 1; i >= 0; i--) {
        const o = outflow[i];
        o.life -= dt;
        o.vy += 300 * dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        if (o.life <= 0 || o.y > DIKE_Y + 4) outflow.splice(i, 1);
      }

      // rain
      const amount = raining() ? (rainRate() > 0.02 ? 1 : 0.55) : 0;
      drops.forEach(function (d, i) {
        d.y += 520 * d.s * dt;
        d.x -= 60 * dt;
        if (d.y > M.H) { d.y = -10; d.x = Math.random() * (M.W + 100); }
        d.on = i < drops.length * amount;
      });

      if (p.state === 'turn') {
        const I = M.input;
        const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
        cap = M.angleDiff(cap - dir * TURN_SPEED * dt, 0);
        wheelAngle += dir * 3 * dt;
        if (Math.abs(M.angleDiff(cap, wind)) < 0.06 && Math.abs(windTarget - wind) < 0.01) {
          cap = wind;
          p.state = 'play';
          idle = 0;
          api.sound('pickup');
          parts.burst(COMPASS.x, COMPASS.y, 14, ['#43a047', '#ffd52e', '#ffffff'], { shape: 'star', speed: 170, life: 0.9, size: 6 });
          api.hint('Goed zo! De molen draait weer hard en pompt het water weg.', 3);
        } else if (I.pressed('action') || I.pressed('up') || I.pressed('down')) {
          p.state = 'play';
        }
        return;
      }
      if (!raining()) return;

      const I = M.input;
      const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      if (dir) p.facing = dir;
      p.moving = dir !== 0;
      p.x = M.clamp(p.x + dir * SPEED * dt, 490, 930);
      if (p.moving) p.walk += dt * 13;
      if (I.pressed('action')) {
        if (nearWheel()) {
          p.state = 'turn';
          p.x = WHEEL_X - 46;
          p.facing = 1;
          if (aligned() && Math.abs(windTarget - wind) < 0.01) api.hint('De molen staat al goed in de wind!', 2.5);
        } else {
          api.hint('Loop naar het kruirad en druk op ' + M.k('spatie', '✋') + '.', 3);
        }
      }
      idle = aligned() ? 0 : idle + dt;
      if (idle > 8) {
        idle = 0;
        api.hint('De molen staat niet in de wind. Loop naar het kruirad en draai!', 4);
      }
    }

    // ---------- drawing ----------

    function drawSky(ctx) {
      const dry = !raining();
      const k = dry ? Math.min(1, winT / 1.5) : 0;
      const g = ctx.createLinearGradient(0, 0, 0, M.H);
      g.addColorStop(0, dry ? mix('#8a9bb0', '#6fc0f0', k) : '#8a9bb0');
      g.addColorStop(1, dry ? mix('#cfd8e0', '#d8f1ff', k) : '#cfd8e0');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, M.W, M.H);
      if (dry) {
        // rainbow
        ctx.save();
        ctx.globalAlpha = k * 0.8;
        ['#e53935', '#ff9800', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'].forEach(function (c, i) {
          ctx.strokeStyle = c;
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.arc(330, 420, 300 - i * 9, Math.PI, Math.PI * 2);
          ctx.stroke();
        });
        ctx.restore();
        D.sun(ctx, 160, 110 - k * 20 + 40, 36, t);
      }
      // rain clouds drift away when it stops
      const off = dry ? k * 700 : 0;
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 190 + t * 8) % 1150) - 150 - off;
        D.cloud(ctx, cx, 70 + (i % 2) * 34, 1.1, '#9aa5b1');
      }
    }

    function mix(a, b, k) {
      const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
      const r = Math.round(M.lerp(pa >> 16, pb >> 16, k));
      const g = Math.round(M.lerp((pa >> 8) & 255, (pb >> 8) & 255, k));
      const bl = Math.round(M.lerp(pa & 255, pb & 255, k));
      return 'rgb(' + r + ',' + g + ',' + bl + ')';
    }

    function drawLand(ctx) {
      D.hills(ctx, 60, 310, '#8cc46e', 8, 170);
      // river (boezem) behind the dike
      ctx.fillStyle = '#4f94cf';
      ctx.fillRect(380, 318, M.W - 380, 40);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 8; i++) {
        const wx = 400 + ((i * 90 + t * 20) % 560);
        ctx.fillRect(wx, 330 + (i % 3) * 8, 30, 3);
      }
      // polder land
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, 466, 420, M.H - 466);
      ctx.fillStyle = '#5aa9e6';
      ctx.fillRect(0, 492, 420, 10); // ditch
      // farm on a mound
      D.ellipse(ctx, 110, 470, 110, 26, '#5fb04a');
      D.house(ctx, 50, 462, 120, 100, '#c0583f', 3);
      const worried = water > 0.62;
      [[250, 1], [340, -1]].forEach(function (c, i) {
        D.cow(ctx, c[0], 478, 0.7, c[1], t + i);
        if (worried) {
          D.rr(ctx, c[0] - 26, 392 - Math.sin(t * 4 + i) * 3, 52, 30, 12);
          D.fillStroke(ctx, '#ffffff', '#2c3e75', 2);
          ui.text(ctx, 'Boe!', c[0], 408 - Math.sin(t * 4 + i) * 3, { size: 16, color: '#2c3e75' });
        }
      });
    }

    function drawWater(ctx) {
      const y = waterY(water);
      ctx.fillStyle = 'rgba(70,140,210,0.72)';
      ctx.fillRect(0, y, 440, M.H - y);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= 440; x += 10) {
        const wy = y + Math.sin(x / 25 + t * 3) * 2.5;
        if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
      // rain rings on the water
      for (let i = 0; i < 6; i++) {
        const r = ((t * 1.3 + i * 0.37) % 1) * 14;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 - r / 30) + ')';
        ctx.lineWidth = 1.5;
        D.ellipse(ctx, 30 + i * 66, y + 8 + (i % 2) * 10, r, r * 0.3);
        if (raining()) ctx.stroke();
      }
    }

    function drawDike(ctx) {
      ctx.beginPath();
      ctx.moveTo(330, M.H);
      ctx.lineTo(420, DIKE_Y);
      ctx.lineTo(M.W, DIKE_Y);
      ctx.lineTo(M.W, M.H);
      ctx.closePath();
      ctx.fillStyle = '#5fb04a';
      ctx.fill();
      ctx.fillStyle = '#e0c48f';
      ctx.fillRect(420, DIKE_Y - 4, M.W - 420, 22);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(400, DIKE_Y + 18, M.W - 400, M.H);
      ui.text(ctx, 'Dijk', 860, 470, { size: 22, color: '#fff', stroke: 'rgba(0,0,0,0.3)', strokeWidth: 4 });
    }

    function drawHud(ctx) {
      // rain timer: cloud -> sun
      ui.panel(ctx, 90, 14, 330, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      D.cloud(ctx, 104, 52, 0.32, '#9aa5b1');
      const x1 = 150, x2 = 370, y = 47;
      ctx.strokeStyle = '#dfe6ee';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
      const f = 1 - rainLeft / RAIN_TIME;
      ctx.strokeStyle = '#ffc928';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x1 + (x2 - x1) * f, y); ctx.stroke();
      D.icon(ctx, 'star', 396, y, 36);

      // water gauge
      ui.panel(ctx, GAUGE.x - 6, GAUGE.y - 34, GAUGE.w + 12, GAUGE.h + 40, { radius: 14, fill: 'rgba(255,253,245,0.92)', lineWidth: 3 });
      ctx.fillStyle = '#e6f4ff';
      ctx.fillRect(GAUGE.x, GAUGE.y, GAUGE.w, GAUGE.h);
      const fh = water * GAUGE.h;
      ctx.fillStyle = water > 0.78 ? '#e53935' : (water > 0.6 ? '#ff9800' : '#1e88e5');
      ctx.fillRect(GAUGE.x, GAUGE.y + GAUGE.h - fh, GAUGE.w, fh);
      ctx.strokeStyle = '#c62828';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(GAUGE.x - 4, GAUGE.y + 4); ctx.lineTo(GAUGE.x + GAUGE.w + 4, GAUGE.y + 4); ctx.stroke();
      ctx.setLineDash([]);
      ui.text(ctx, 'Water', GAUGE.x + GAUGE.w / 2, GAUGE.y - 18, { size: 16, color: '#2c3e75' });

      // compass and pump status
      const big = p.state === 'turn';
      const r = big ? 84 : COMPASS.r;
      const cx = COMPASS.x - (big ? 10 : 0), cy = big ? COMPASS.y + 24 : COMPASS.y;
      const turnHint = big && !aligned() ? (M.angleDiff(cap, wind) > 0 ? 1 : -1) : 0;
      if (flash > 0 && Math.floor(flash * 4) % 2 === 0) {
        D.circle(ctx, cx, cy, r + 10, 'rgba(255,152,0,0.6)');
      }
      D.compass(ctx, cx, cy, r, wind, cap, aligned(), t, turnHint);
      if (turnHint) {
        ui.text(ctx, turnHint > 0 ? M.k('→', '▶') : M.k('←', '◀'), cx, cy - r - 34, { size: 30, color: '#ff9800', stroke: '#ffffff', strokeWidth: 5 });
      }
      if (raining()) {
        const good = eff > 0.8;
        ui.text(ctx, good ? 'Pompt goed!' : 'Draai de molen!', cx, cy + r + 22, {
          size: 20, color: good ? '#2e7d32' : '#e65100', stroke: '#ffffff', strokeWidth: 5
        });
      }
    }

    function draw(ctx) {
      drawSky(ctx);
      drawLand(ctx);
      drawWater(ctx);
      drawDike(ctx);

      // pumped water arcing into the river behind
      ctx.fillStyle = 'rgba(120,180,235,0.9)';
      outflow.forEach(function (o) { D.circle(ctx, o.x, o.y, 4, 'rgba(120,180,235,0.9)'); });

      D.windvane(ctx, 452, DIKE_Y + 2, wind, t);
      // rope from the wheel to the cap
      ctx.strokeStyle = '#6d4520';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(WHEEL_X, DIKE_Y - 110);
      ctx.quadraticCurveTo(WHEEL_X - 50, HUB_Y + 30, MILL.x + 28, HUB_Y - 6);
      ctx.stroke();
      D.winch(ctx, WHEEL_X, DIKE_Y + 2, wheelAngle);
      ui.text(ctx, 'Kruirad', WHEEL_X, DIKE_Y + 30, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
      D.windmill(ctx, MILL.x, DIKE_Y + 4, { scale: MILL.scale, angle: angle, turn: cap, cloth: [1, 1, 1, 1] });

      // bouncing arrow over the wheel when the mill is out of the wind
      if (raining() && !aligned() && p.state === 'play') {
        const by = DIKE_Y - 160 + Math.sin(t * 5) * 8, tx = WHEEL_X;
        ctx.fillStyle = '#ff9800';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tx - 18, by - 22); ctx.lineTo(tx + 18, by - 22); ctx.lineTo(tx + 18, by - 4);
        ctx.lineTo(tx + 30, by - 4); ctx.lineTo(tx, by + 22); ctx.lineTo(tx - 30, by - 4); ctx.lineTo(tx - 18, by - 4);
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
      }

      D.shadow(ctx, p.x, DIKE_Y + 6, 24);
      D.kid(ctx, p.x, DIKE_Y + 4, {
        character: api.character, facing: p.facing, t: t, scale: 0.92,
        moving: p.moving && p.state === 'play', walk: p.walk,
        pose: p.state === 'turn' ? 'work' : (!raining() && winT > 0.5 ? 'cheer' : null)
      });
      if (p.state === 'play' && raining() && nearWheel()) {
        const hy = DIKE_Y - 124 + Math.sin(t * 5) * 3;
        if (M.input.isTouch) {
          D.circle(ctx, p.x, hy, 18, 'rgba(230,80,60,0.9)');
          ui.text(ctx, '✋', p.x, hy + 1, { size: 20, color: '#fff' });
        } else {
          D.keycap(ctx, p.x, hy, 'spatie', 26);
        }
      }

      // rain on top of everything
      ctx.strokeStyle = 'rgba(220,235,255,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      drops.forEach(function (d) {
        if (!d.on) return;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 4, d.y + 14 * d.s);
      });
      ctx.stroke();

      parts.draw(ctx);
      drawHud(ctx);
    }

    return {
      update: update, draw: draw,
      debug: {
        p: p,
        get water() { return water; }, set water(v) { water = v; },
        get rainLeft() { return rainLeft; }, set rainLeft(v) { rainLeft = v; },
        get wind() { return wind; }, get cap() { return cap; }
      }
    };
  }

  M.registerLevel('polder', 4, {
    title: 'Water wegpompen',
    intro: [
      { icon: 'rain', text: 'Het regent. Het water in de polder stijgt!' },
      { icon: 'mill', text: 'Staat de molen in de wind, dan pompt hij het water weg.' },
      { icon: 'compass', text: 'Draait de wind? Zet de molen weer goed bij het kruirad.' },
      { icon: 'star', text: 'Houd het water onder de dijk tot de regen stopt.' }
    ],
    doneText: 'De polder is droog. Jij bent een echte molenaar!',
    create: create
  });
})(window.Molen);
