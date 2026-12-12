// Chapter 2, level 4: saw the logs into planks.
// The sawmill only saws while it faces the wind: turn the whole mill at the
// winch wheel (kruirad). Carry each new plank to the stack. 12 planks to win.
// Now and then the wind shifts.
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;
  const SPEED = 230, TURN_SPEED = 0.75;
  const MILL = { x: 520, scale: 0.8 };
  const WHEEL_X = 300;
  const OUT_X = 650;               // where new planks come out
  const STACK_X = 772;             // the plank stack
  const KID_MIN = 280, KID_MAX = 815;
  const GOAL = 12;
  const MAX_WAITING = 3;
  const SAW_TIME = 2.4;            // seconds per plank at full wind
  const SHIFT_AT = [3, 6, 9];      // the wind shifts after this many stacked planks
  const COMPASS = { x: M.W - 112, y: 172, r: 62 };

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 380, facing: 1, walk: 0, moving: false, state: 'play', carrying: false };
    let t = 0, wind = 0.9, windTarget = 0.9, cap = -0.3, wheelAngle = 0;
    let spin = 0, angle = 0, eff = 0, saw = 0, sawPos = 0;
    let waiting = 0, stacked = 0, shiftIdx = 0, flash = 0, idle = 0, winT = 0, completed = false;
    let told = { start: false, full: false, carry: false, stack: false };

    function efficiency() {
      const d = Math.abs(M.angleDiff(cap, wind));
      if (d < 0.12) return 1;
      return Math.max(0, Math.cos(Math.min(Math.PI / 2, (d - 0.12) * 2.2)));
    }
    function aligned() { return Math.abs(M.angleDiff(cap, wind)) < 0.12; }
    function nearWheel() { return Math.abs(p.x - WHEEL_X) < 60; }
    function nearOut() { return Math.abs(p.x - OUT_X) < 55; }
    function nearStack() { return Math.abs(p.x - STACK_X) < 60; }

    function shiftWind() {
      let next;
      do { next = (Math.random() * 2 - 1) * 1.0; } while (Math.abs(next - windTarget) < 0.6);
      windTarget = next;
      flash = 3;
      api.sound('oops');
      api.hint('De wind draait! Ga naar het kruirad en zet de molen weer in de wind.', 4.5);
    }

    function update(dt) {
      t += dt;
      parts.update(dt);
      if (flash > 0) flash -= dt;
      if (!told.start) {
        told.start = true;
        api.hint('De molen staat niet in de wind. Loop naar het kruirad en druk op ' + M.k('spatie', '✋') + '.', 5);
      }

      const dw = windTarget - wind;
      wind += Math.sign(dw) * Math.min(Math.abs(dw), 1.1 * dt);
      eff = efficiency();
      spin = M.lerp(spin, 2.4 * eff + 0.1, Math.min(1, dt * 1.5));
      angle -= spin * dt;

      // sawing: only with wind, and only if there is room for the plank
      if (p.state !== 'win') {
        if (waiting < MAX_WAITING) {
          sawPos += spin * dt * 3;
          saw += eff * dt / SAW_TIME;
          if (eff > 0.3 && Math.random() < dt * 12 * eff) {
            parts.burst(MILL.x + (Math.random() * 30 - 15), GROUND - 60, 1, ['#f2d39b', '#e8c48a'], { speed: 70, up: 40, life: 0.6, size: 5 });
          }
          if (Math.random() < dt * 2.2 * eff) api.sound('saw');
          if (saw >= 1) {
            saw = 0;
            waiting++;
            api.sound('fix');
            parts.burst(OUT_X, GROUND - 30, 10, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 140, life: 0.7, size: 6 });
            if (!told.carry) {
              told.carry = true;
              api.hint('Een plank! Pak hem met ' + M.k('spatie', '✋') + ' en breng hem naar de stapel.', 4.5);
            }
          }
        } else if (!told.full) {
          told.full = true;
          api.hint('Er liggen te veel planken. Breng ze eerst naar de stapel!', 4);
        }
      }
      if (waiting < MAX_WAITING) told.full = false;

      if (p.state === 'win') {
        winT += dt;
        if (Math.random() < dt * 6) parts.burst(100 + Math.random() * 760, 100 + Math.random() * 120, 12, ui.CONFETTI, { speed: 160 });
        if (winT > 2.5 && !completed) { completed = true; api.sound('win'); api.complete(); }
        return;
      }

      const I = M.input;
      if (p.state === 'turn') {
        const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
        cap = M.angleDiff(cap - dir * TURN_SPEED * dt, 0);
        wheelAngle += dir * 3 * dt;
        if (Math.abs(M.angleDiff(cap, wind)) < 0.06 && Math.abs(windTarget - wind) < 0.01) {
          cap = wind;
          p.state = 'play';
          idle = 0;
          api.sound('pickup');
          parts.burst(COMPASS.x, COMPASS.y, 14, ['#43a047', '#ffd52e', '#ffffff'], { shape: 'star', speed: 170, life: 0.9, size: 6 });
          api.hint('Goed zo! De molen draait en de zaag gaat op en neer.', 3);
        } else if (I.pressed('action') || I.pressed('up') || I.pressed('down')) {
          p.state = 'play';
        }
        return;
      }

      const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      if (dir) p.facing = dir;
      p.moving = dir !== 0;
      p.x = M.clamp(p.x + dir * SPEED * dt, KID_MIN, KID_MAX);
      if (p.moving) p.walk += dt * 13;

      if (I.pressed('action')) {
        if (nearWheel()) {
          p.state = 'turn';
          p.x = WHEEL_X + 46;
          p.facing = -1;
          if (aligned() && Math.abs(windTarget - wind) < 0.01) api.hint('De molen staat al goed in de wind!', 2.5);
          else api.hint('Draai met ' + M.k('← →', '◀ ▶') + ' tot de rode neus naar het wolkje wijst.', 4);
        } else if (p.carrying && nearStack()) {
          p.carrying = false;
          stacked++;
          api.sound('thud');
          parts.burst(STACK_X, GROUND - 20 - stacked * 9, 10, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 140, life: 0.7, size: 6 });
          if (stacked >= GOAL) {
            p.state = 'win';
            winT = 0;
            api.hint('Twaalf planken! Wat een mooie stapel.', 3);
          } else if (shiftIdx < SHIFT_AT.length && stacked >= SHIFT_AT[shiftIdx]) {
            shiftIdx++;
            shiftWind();
          } else if (!told.stack) {
            told.stack = true;
            api.hint('Netjes gestapeld! Nog ' + (GOAL - stacked) + ' planken.', 3);
          }
        } else if (!p.carrying && nearOut() && waiting > 0) {
          waiting--;
          p.carrying = true;
          api.sound('pickup');
        } else if (p.carrying) {
          api.hint('Breng de plank naar de stapel.', 2.5);
        } else if (nearOut()) {
          api.hint(eff > 0.5 ? 'Even wachten, de zaag is bezig!' : 'De molen zaagt niet. Zet hem in de wind bij het kruirad!', 3);
        }
      }

      idle = aligned() || Math.abs(windTarget - wind) > 0.01 ? 0 : idle + dt;
      if (idle > 9) {
        idle = 0;
        api.hint('De molen staat niet in de wind. Loop naar het kruirad!', 4);
      }
    }

    // ---------- drawing ----------

    function plank(ctx, x, y, len) {
      D.rr(ctx, x - len / 2, y - 10, len, 10, 3);
      D.fillStroke(ctx, '#e0b67a', '#9a6b3f', 2);
      ctx.strokeStyle = 'rgba(150,100,50,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - len / 2 + 8, y - 5); ctx.lineTo(x + len / 2 - 12, y - 5); ctx.stroke();
    }

    function drawSawDoor(ctx) {
      // the saw going up and down in the open door of the mill
      const s = MILL.scale;
      const dx = MILL.x - 30 * s, dy = GROUND - 14 - 118 * s, dw = 60 * s, dh = 68 * s;
      ctx.save();
      ctx.beginPath();
      ctx.rect(dx + 3, dy + 3, dw - 6, dh - 6);
      ctx.clip();
      const off = Math.sin(sawPos) * 8;
      ctx.fillStyle = '#6d4520';
      ctx.fillRect(dx + 4, dy + 10 + off, dw - 8, 6);
      ctx.strokeStyle = '#cfd8dc';
      ctx.lineWidth = 2;
      for (let x = dx + 10; x < dx + dw - 6; x += 7) { ctx.beginPath(); ctx.moveTo(x, dy + 14 + off); ctx.lineTo(x, dy + dh); ctx.stroke(); }
      // a log on the carriage
      D.circle(ctx, dx + dw / 2, dy + dh - 10, 14, '#e8c48a');
      ctx.restore();
    }

    function drawStack(ctx) {
      // two cross bars, then the planks
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(STACK_X - 46, GROUND - 4, 12, 10);
      ctx.fillRect(STACK_X + 34, GROUND - 4, 12, 10);
      for (let i = 0; i < stacked; i++) plank(ctx, STACK_X + (i % 2 ? 3 : -3), GROUND - 4 - i * 10, 104);
      // dotted outline of the goal
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.strokeRect(STACK_X - 54, GROUND - 4 - GOAL * 10, 108, GOAL * 10);
      ctx.restore();
      ui.text(ctx, 'Stapel', STACK_X, GROUND + 30, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
    }

    function drawOut(ctx) {
      for (let i = 0; i < waiting; i++) plank(ctx, OUT_X, GROUND - 4 - i * 10, 90);
      ui.text(ctx, 'Planken', OUT_X, GROUND + 30, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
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

    function drawPrompt(ctx, x, y) {
      if (M.input.isTouch) {
        D.circle(ctx, x, y, 18, 'rgba(230,80,60,0.9)');
        ui.text(ctx, '✋', x, y + 1, { size: 20, color: '#fff' });
      } else {
        D.keycap(ctx, x, y, 'spatie', 26);
      }
    }

    function drawHud(ctx) {
      ui.panel(ctx, 90, 14, 200, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      D.icon(ctx, 'plank', 130, 47, 46);
      ui.text(ctx, stacked + ' / ' + GOAL, 222, 49, { size: 28, color: '#5a3a00' });
      // saw progress for the next plank
      ui.panel(ctx, 302, 14, 210, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      ctx.fillStyle = '#dfe6ee';
      ctx.fillRect(322, 36, 170, 16);
      ctx.fillStyle = waiting >= MAX_WAITING ? '#bdbdbd' : '#c58b4f';
      ctx.fillRect(322, 36, 170 * saw, 16);
      ctx.strokeStyle = '#5a3a00';
      ctx.lineWidth = 2;
      ctx.strokeRect(322, 36, 170, 16);
      ui.text(ctx, waiting >= MAX_WAITING ? 'Vol! Breng planken weg' : 'Zagen', 407, 66, { size: 15, color: waiting >= MAX_WAITING ? '#c62828' : '#5a3a00' });

      const big = p.state === 'turn';
      const r = big ? 84 : COMPASS.r;
      const cx = COMPASS.x - (big ? 10 : 0), cy = big ? COMPASS.y + 24 : COMPASS.y;
      const turnHint = big && !aligned() ? (M.angleDiff(cap, wind) > 0 ? 1 : -1) : 0;
      if (flash > 0 && Math.floor(flash * 4) % 2 === 0) D.circle(ctx, cx, cy, r + 10, 'rgba(255,152,0,0.6)');
      D.compass(ctx, cx, cy, r, wind, cap, aligned(), t, turnHint);
      if (turnHint) {
        ui.text(ctx, turnHint > 0 ? M.k('→', '▶') : M.k('←', '◀'), cx, cy - r - 34, { size: 30, color: '#ff9800', stroke: '#ffffff', strokeWidth: 5 });
      }
      const good = eff > 0.8;
      ui.text(ctx, good ? 'Zaagt goed!' : 'Draai de molen!', cx, cy + r + 22, {
        size: 20, color: good ? '#2e7d32' : '#e65100', stroke: '#ffffff', strokeWidth: 5
      });
    }

    function draw(ctx) {
      D.sky(ctx);
      D.sun(ctx, 120, 90, 32, t);
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 300 + t * 14 * (wind > 0 ? 1 : -1)) % 1200 + 1200) % 1200 - 150;
        D.cloud(ctx, cx, 80 + (i % 2) * 40, 0.7);
      }
      D.hills(ctx, 30, 340, '#9bd77a', 12, 150);
      for (let x = 30; x < 960; x += 110) D.forestTree(ctx, x, 360, 0.3, (x / 110 | 0) % 2, false, t);
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 22, M.W, M.H);
      ctx.fillStyle = '#d9b77a';
      ctx.fillRect(0, GROUND - 8, M.W, 32);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 24, M.W, M.H);

      // a pile of logs waiting behind the mill
      for (let i = 0; i < 3; i++) D.log(ctx, 160 + i * 6, GROUND - 26 - i * 18, 150, 10, i % 2 ? '#946338' : '#8a5a32');

      // rope from the wheel to the mill
      ctx.strokeStyle = '#6d4520';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(WHEEL_X, GROUND - 70);
      ctx.quadraticCurveTo(WHEEL_X + 60, GROUND - 40, MILL.x - 150 * MILL.scale, GROUND - 40);
      ctx.stroke();
      D.sawmill(ctx, MILL.x, GROUND - 14, { scale: MILL.scale, angle: angle, turn: cap, cloth: [1, 1, 1, 1] });
      drawSawDoor(ctx);
      D.winch(ctx, WHEEL_X, GROUND + 2, wheelAngle);
      ui.text(ctx, 'Kruirad', WHEEL_X, GROUND + 30, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
      drawStack(ctx);
      drawOut(ctx);

      if (p.state === 'play') {
        if (!aligned() && Math.abs(windTarget - wind) < 0.01 && !nearWheel()) drawArrow(ctx, WHEEL_X, GROUND - 150);
        else if (p.carrying && !nearStack()) drawArrow(ctx, STACK_X, GROUND - 160);
        else if (!p.carrying && waiting > 0 && !nearOut() && aligned()) drawArrow(ctx, OUT_X, GROUND - 110);
      }

      D.shadow(ctx, p.x, GROUND + 6, 24);
      D.kid(ctx, p.x, GROUND + 4, {
        character: api.character, facing: p.facing, t: t, scale: 0.92,
        moving: p.moving && p.state === 'play', walk: p.walk,
        pose: p.state === 'turn' ? 'work' : (p.state === 'win' ? 'cheer' : (p.carrying ? 'cheer' : null))
      });
      if (p.carrying) plank(ctx, p.x, GROUND - 100, 96);

      if (p.state === 'play') {
        const hy = GROUND - 140 + Math.sin(t * 5) * 3;
        if (nearWheel() || (p.carrying && nearStack()) || (!p.carrying && nearOut() && waiting > 0)) drawPrompt(ctx, p.x, hy);
      }
      parts.draw(ctx);
      drawHud(ctx);
    }

    return {
      update: update, draw: draw,
      debug: {
        p: p,
        get wind() { return wind; }, get windTarget() { return windTarget; }, get cap() { return cap; },
        set cap(v) { cap = v; },
        get waiting() { return waiting; }, get stacked() { return stacked; }
      }
    };
  }

  M.registerLevel('zaag', 4, {
    title: 'Planken zagen',
    intro: [
      { icon: 'compass', text: 'De molen zaagt alleen als hij in de wind staat. Draai hem bij het kruirad.' },
      { icon: 'plank', text: function () { return 'Pak de nieuwe plank met ' + M.k('spatie', '✋') + ' en breng hem naar de stapel.'; } },
      { icon: 'star', text: 'Maak een stapel van 12 planken!' }
    ],
    doneText: 'Twaalf mooie planken! Jij kunt een zaagmolen laten draaien.',
    create: create
  });
})(window.Molen);
