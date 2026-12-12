// Chapter 3, level 3: grind the grain into flour.
// Carry grain sacks to the hopper (trechter): not too full, never empty.
// The mill grinds while it faces the wind. Carry each flour bag to the store.
// 6 bags of flour to win. The wind shifts twice.
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;
  const SPEED = 230, TURN_SPEED = 0.75;
  const MILL = { x: 520, scale: 0.62 };
  const WHEEL_X = 300;
  const SACKS_X = 392;
  const HOPPER_X = 628;
  const OUT_X = 706;
  const STORE_X = 786;
  const KID_MIN = 285, KID_MAX = 815;
  const GOAL = 6;
  const SACK = 0.4;                // one sack fills the hopper this much
  const FULL = 0.65;               // above this a new sack does not fit
  const GRIND = 0.085;             // hopper units per second at full wind
  const MAX_WAITING = 2;
  const SHIFT_AT = [2, 4];
  const COMPASS = { x: M.W - 112, y: 172, r: 62 };

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 430, facing: 1, walk: 0, moving: false, state: 'play', carry: null };
    let t = 0, wind = -0.5, windTarget = -0.5, cap = -0.5, wheelAngle = 0;
    let spin = 0, angle = 0, eff = 1;
    let hopper = 0, flour = 0, waiting = 0, stored = 0, shiftIdx = 0, flash = 0, winT = 0, completed = false;
    let emptyT = 0;
    let told = { start: false, first: false, full: false, bag: false, waiting: false };

    function efficiency() {
      const d = Math.abs(M.angleDiff(cap, wind));
      if (d < 0.12) return 1;
      return Math.max(0, Math.cos(Math.min(Math.PI / 2, (d - 0.12) * 2.2)));
    }
    function aligned() { return Math.abs(M.angleDiff(cap, wind)) < 0.12; }
    function steady() { return Math.abs(windTarget - wind) < 0.01; }
    function near(x, r) { return Math.abs(p.x - x) < (r || 50); }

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
        api.hint('De trechter is leeg. Pak een zak graan met ' + M.k('spatie', '✋') + ' en breng hem naar de trechter.', 5);
      }

      const dw = windTarget - wind;
      wind += Math.sign(dw) * Math.min(Math.abs(dw), 1.1 * dt);
      eff = efficiency();
      spin = M.lerp(spin, 2.4 * eff + 0.1, Math.min(1, dt * 1.5));
      angle -= spin * dt;

      // grinding: needs grain, wind and room for the bag
      if (p.state !== 'win' && waiting < MAX_WAITING && hopper > 0.001) {
        const g = Math.min(hopper, GRIND * eff * dt);
        hopper -= g;
        flour += g / SACK;
        if (eff > 0.3 && Math.random() < dt * 10 * eff) {
          parts.burst(HOPPER_X, GROUND - 40, 1, ['#ffffff', '#f5efe0'], { shape: 'circle', speed: 40, up: 30, life: 0.7, size: 6 });
        }
        if (flour >= 1) {
          flour -= 1;
          waiting++;
          api.sound('fix');
          if (!told.bag) {
            told.bag = true;
            api.hint('Een zak meel! Breng hem naar de meelzolder.', 4);
          }
        }
      }
      if (waiting >= MAX_WAITING && !told.waiting) {
        told.waiting = true;
        api.hint('Er staan zakken meel klaar. Breng ze eerst weg!', 3.5);
      }
      if (waiting < MAX_WAITING) told.waiting = false;
      // remind when the hopper runs empty
      if (hopper < 0.01 && told.first && p.state !== 'win' && p.carry !== 'grain') {
        emptyT += dt;
        if (emptyT > 4) { emptyT = 0; api.hint('De trechter is leeg! Breng een zak graan.', 3.5); }
      } else emptyT = 0;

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
        if (Math.abs(M.angleDiff(cap, wind)) < 0.06 && steady()) {
          cap = wind;
          p.state = 'play';
          api.sound('pickup');
          parts.burst(COMPASS.x, COMPASS.y, 14, ['#43a047', '#ffd52e', '#ffffff'], { shape: 'star', speed: 170, life: 0.9, size: 6 });
          api.hint('Goed zo! De molen draait weer en maalt het graan.', 3);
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

      if (!I.pressed('action')) return;
      if (near(WHEEL_X, 55)) {
        p.state = 'turn';
        p.x = WHEEL_X + 46;
        p.facing = -1;
        if (aligned() && steady()) api.hint('De molen staat al goed in de wind!', 2.5);
        else api.hint('Draai met ' + M.k('← →', '◀ ▶') + ' tot de rode neus naar het wolkje wijst.', 4);
      } else if (p.carry === 'grain' && near(HOPPER_X, 55)) {
        if (hopper > FULL) {
          api.sound('oops');
          api.hint('Te vol! Wacht tot er wat graan gemalen is.', 3);
        } else {
          hopper = Math.min(1, hopper + SACK);
          p.carry = null;
          told.first = true;
          api.sound('splash');
          parts.burst(HOPPER_X, GROUND - 150, 14, ['#e8c15a', '#c99522'], { shape: 'circle', speed: 100, life: 0.6, size: 5 });
          if (!told.full) {
            told.full = true;
            api.hint('Het graan zit in de trechter. De molenstenen malen het tot meel!', 4);
          }
        }
      } else if (p.carry === 'flour' && near(STORE_X, 50)) {
        p.carry = null;
        stored++;
        api.sound('thud');
        parts.burst(STORE_X, GROUND - 60, 12, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 150, life: 0.8, size: 6 });
        if (stored >= GOAL) {
          p.state = 'win';
          winT = 0;
          api.hint('Zes zakken meel! Daar kun je heel veel mee bakken.', 3);
        } else if (shiftIdx < SHIFT_AT.length && stored >= SHIFT_AT[shiftIdx]) {
          shiftIdx++;
          shiftWind();
        }
      } else if (!p.carry && near(SACKS_X, 50)) {
        p.carry = 'grain';
        api.sound('pickup');
      } else if (!p.carry && near(OUT_X, 40) && waiting > 0) {
        waiting--;
        p.carry = 'flour';
        api.sound('pickup');
      } else if (p.carry === 'grain') {
        api.hint('Breng het graan naar de trechter.', 2.5);
      } else if (p.carry === 'flour') {
        api.hint('Breng het meel naar de meelzolder.', 2.5);
      } else if (near(OUT_X, 40)) {
        api.hint(hopper > 0.01 ? (eff > 0.5 ? 'Even wachten, de molen maalt!' : 'De molen staat niet in de wind!') : 'Eerst graan in de trechter doen!', 3);
      }
    }

    // ---------- drawing ----------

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

    function label(ctx, text, x) {
      ui.text(ctx, text, x, GROUND + 30, { size: 17, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
    }

    function drawHud(ctx) {
      ui.panel(ctx, 90, 14, 190, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      D.icon(ctx, 'flourbag', 128, 47, 46);
      ui.text(ctx, stored + ' / ' + GOAL, 216, 49, { size: 28, color: '#5a3a00' });

      // hopper gauge: empty = red, good = green, too full = red
      ui.panel(ctx, 292, 14, 230, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      const gx = 312, gw = 190, gy = 34;
      ctx.fillStyle = '#ffcdd2';
      ctx.fillRect(gx, gy, gw * 0.08, 16);
      ctx.fillStyle = '#c8e6c9';
      ctx.fillRect(gx + gw * 0.08, gy, gw * (FULL + SACK - 0.08), 16);
      ctx.fillStyle = '#e8c15a';
      ctx.fillRect(gx, gy + 3, gw * hopper, 10);
      ctx.strokeStyle = '#5a3a00';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx, gy, gw, 16);
      ctx.strokeStyle = '#c62828';
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(gx + gw * FULL, gy - 3); ctx.lineTo(gx + gw * FULL, gy + 19); ctx.stroke();
      ctx.setLineDash([]);
      const msg = hopper < 0.01 ? 'Trechter leeg!' : (hopper > FULL ? 'Trechter vol' : 'Trechter');
      ui.text(ctx, msg, gx + gw / 2, 64, { size: 15, color: hopper < 0.01 ? '#c62828' : '#5a3a00' });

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
      ui.text(ctx, good ? 'Maalt goed!' : 'Draai de molen!', cx, cy + r + 22, {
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
      ctx.fillStyle = '#d9c27a';
      ctx.fillRect(0, 352, M.W, 60);
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 22, M.W, M.H);
      ctx.fillStyle = '#d9b77a';
      ctx.fillRect(0, GROUND - 8, M.W, 32);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 24, M.W, M.H);

      // rope from the wheel up to the gallery
      ctx.strokeStyle = '#6d4520';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(WHEEL_X, GROUND - 70);
      ctx.quadraticCurveTo(WHEEL_X + 60, GROUND - 120, MILL.x - 130 * MILL.scale, GROUND - 14 - 170 * MILL.scale);
      ctx.stroke();
      D.cornmill(ctx, MILL.x, GROUND - 14, { scale: MILL.scale, angle: angle, turn: cap, cloth: [1, 1, 1, 1] });
      D.winch(ctx, WHEEL_X, GROUND + 2, wheelAngle);
      label(ctx, 'Kruirad', WHEEL_X);

      // grain sacks from the harvest
      [[-26, 0], [0, 0], [26, 0], [-13, -40], [13, -40]].forEach(function (o) { D.grainSack(ctx, SACKS_X + o[0], GROUND + o[1], 0.85); });
      label(ctx, 'Graan', SACKS_X);

      D.hopper(ctx, HOPPER_X, GROUND + 2, hopper, t);
      label(ctx, 'Trechter', HOPPER_X);
      for (let i = 0; i < waiting; i++) D.grainSack(ctx, OUT_X + (i ? 10 : -6), GROUND + 2 - i * 8, 0.85, 'MEEL');
      label(ctx, 'Meel', OUT_X);
      // the flour store: a wooden platform with the bags on it
      ctx.fillStyle = '#8a5a32';
      ctx.fillRect(STORE_X - 34, GROUND - 6, 68, 10);
      for (let i = 0; i < stored; i++) {
        D.grainSack(ctx, STORE_X - 18 + (i % 3) * 18, GROUND - 6 - Math.floor(i / 3) * 36, 0.7, 'MEEL');
      }
      label(ctx, 'Zolder', STORE_X);

      if (p.state === 'play') {
        if (!aligned() && steady() && !near(WHEEL_X, 55)) drawArrow(ctx, WHEEL_X, GROUND - 150);
        else if (p.carry === 'grain' && !near(HOPPER_X, 55)) drawArrow(ctx, HOPPER_X, GROUND - 190);
        else if (p.carry === 'flour' && !near(STORE_X, 50)) drawArrow(ctx, STORE_X, GROUND - 120);
        else if (!p.carry && hopper < 0.15 && waiting === 0 && !near(SACKS_X, 50)) drawArrow(ctx, SACKS_X, GROUND - 120);
        else if (!p.carry && waiting > 0 && !near(OUT_X, 40)) drawArrow(ctx, OUT_X, GROUND - 90);
      }

      D.shadow(ctx, p.x, GROUND + 6, 24);
      D.kid(ctx, p.x, GROUND + 4, {
        character: api.character, facing: p.facing, t: t, scale: 0.92,
        moving: p.moving && p.state === 'play', walk: p.walk,
        pose: p.state === 'turn' ? 'work' : (p.state === 'win' || p.carry ? 'cheer' : null)
      });
      if (p.carry) D.grainSack(ctx, p.x, GROUND - 88, 0.85, p.carry === 'flour' ? 'MEEL' : null);

      if (p.state === 'play') {
        const can = near(WHEEL_X, 55) || (p.carry === 'grain' && near(HOPPER_X, 55)) || (p.carry === 'flour' && near(STORE_X, 50)) ||
          (!p.carry && near(SACKS_X, 50)) || (!p.carry && near(OUT_X, 40) && waiting > 0);
        if (can) drawPrompt(ctx, p.x, GROUND - (p.carry ? 160 : 140) + Math.sin(t * 5) * 3);
      }
      parts.draw(ctx);
      drawHud(ctx);
    }

    return {
      update: update, draw: draw,
      debug: {
        p: p,
        get wind() { return wind; }, get windTarget() { return windTarget; }, get cap() { return cap; },
        get hopper() { return hopper; }, get waiting() { return waiting; }, get stored() { return stored; }
      }
    };
  }

  M.registerLevel('koren', 3, {
    title: 'Malen',
    intro: [
      { icon: 'sack', text: 'Breng zakken graan naar de trechter. Niet te vol, en nooit leeg!' },
      { icon: 'compass', text: 'De molen maalt als hij in de wind staat. Draai hem bij het kruirad.' },
      { icon: 'flourbag', text: 'Breng 6 zakken meel naar de zolder.' }
    ],
    doneText: 'Zes zakken meel! Nu kunnen we gaan bakken.',
    create: create
  });
})(window.Molen);
