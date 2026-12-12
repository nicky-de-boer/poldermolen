// Chapter 2, level 2: drive the logs to the sawmill with a tractor and trailer.
// Right = gas, left = brake / reverse. Drive slowly over bumps or a log falls off
// (drive back and pick it up), wait for crossing sheep and cross the narrow bridge calmly.
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;
  const WORLD = 4800;
  const TS = 0.8;                  // tractor scale
  const FRONT = 124 * TS;          // tractor front, from the rear wheel
  const TRAILER_OFF = 144 * TS;    // trailer wheel behind the rear wheel
  const TRAILER_BACK = TRAILER_OFF + 90 * TS;
  const LOGS = 4;

  const ACC = 210, BRAKE = 520, REV_ACC = 160, FRICTION = 110;
  const MAX = 330, MAX_REV = 150;
  const BUMP_LIMIT = 190;          // faster than this over a bump: a log falls off
  const BRIDGE_LIMIT = BUMP_LIMIT;  // same rule: stay in the green

  const BUMPS = [950, 1550, 2420, 3600, 3950];
  const SHEEP_X = 2000;
  const BRIDGE = { x1: 2800, x2: 3160 };
  const STOP = { x1: 4280, x2: 4430 };  // where the tractor wheel must stop
  const MILL_X = 4620;

  function create(api) {
    const parts = new ui.Particles();
    const tr = { x: 330, speed: 0, wheel: 0 };
    let logs = LOGS, t = 0, cam = 0, winT = 0, state = 'play', completed = false;
    const dropped = [];             // logs that fell off: { x, y, vy, settled }
    const crossed = {};             // bump index -> trailer wheel was before it
    const sheep = [0, 1, 2].map(function (i) { return { p: 0, delay: i * 1.5, done: false }; });
    let sheepStarted = false, sheepHintT = 0, wobble = 0, tooFast = 0;
    let told = { start: false, stop: false, bridge: false, sheep: false, slowBump: 0 };

    function front() { return tr.x + FRONT; }
    function trailerWheel() { return tr.x - TRAILER_OFF; }
    function trailerCenter() { return tr.x - TRAILER_OFF - 10 * TS; }
    function back() { return tr.x - TRAILER_BACK; }

    // Height of the road at x (bumps are little hills).
    function roadH(x) {
      let h = 0;
      BUMPS.forEach(function (b) {
        const d = Math.abs(x - b);
        if (d < 34) h = Math.max(h, 11 * (1 + Math.cos(d / 34 * Math.PI)) / 2);
      });
      return h;
    }

    function sheepBlocking() {
      return sheep.some(function (s) { return s.p > 0.3 && s.p < 0.75; });
    }
    function overSheep() { return front() > SHEEP_X - 40 && back() < SHEEP_X + 40; }

    function dropLog(x) {
      logs--;
      dropped.push({ x: x - 40, y: -70, vy: -120, vx: -80, settled: false });
      api.sound('thud');
      parts.burst(x, GROUND - 30, 10, ['#c58b4f', '#8a5a32', '#e8c48a'], { speed: 160, life: 0.7 });
      api.hint('Oei, te hard over de hobbel! Er viel een stam af. Rij terug met ' + M.k('←', '◀') + ' en haal hem op.', 5);
    }

    function nearDropped() {
      if (Math.abs(tr.speed) > 40) return null;
      for (let i = 0; i < dropped.length; i++) {
        const d = dropped[i];
        if (d.settled && Math.abs(trailerCenter() - d.x) < 80) return d;
      }
      return null;
    }

    function update(dt) {
      t += dt;
      parts.update(dt);
      if (sheepHintT > 0) sheepHintT -= dt;
      if (wobble > 0) wobble -= dt;
      if (!told.start) {
        told.start = true;
        api.hint('Breng de stammen naar de zaagmolen. ' + M.k('→', '▶') + ' is gas geven, ' + M.k('←', '◀') + ' is remmen.', 5);
      }

      // dropped logs fall and roll a little
      dropped.forEach(function (d) {
        if (d.settled) return;
        d.vy += 900 * dt;
        d.y += d.vy * dt;
        d.x += d.vx * dt;
        if (d.y >= 0) { d.y = 0; d.vx *= 0.5; d.vy = -Math.abs(d.vy) * 0.25; if (Math.abs(d.vy) < 40) { d.settled = true; d.vy = 0; } }
      });

      // sheep cross the road when the tractor comes near
      if (!sheepStarted && front() > SHEEP_X - 560 && front() < SHEEP_X - 60) {
        sheepStarted = true;
        api.sound('baa');
      }
      if (sheepStarted) {
        sheep.forEach(function (s) {
          if (s.delay > 0) { s.delay -= dt; return; }
          // wait at the roadside while the tractor is in the way
          if (s.p < 0.3 && s.p + dt / 3.4 >= 0.28 && overSheep()) return;
          s.p = Math.min(1, s.p + dt / 3.4);
        });
      }

      if (state === 'win') {
        winT += dt;
        tr.speed = 0;
        if (Math.random() < dt * 6) parts.burst(cam + 100 + Math.random() * 760, 100 + Math.random() * 120, 12, ui.CONFETTI, { speed: 160 });
        if (winT > 2.5 && !completed) { completed = true; api.sound('win'); api.complete(); }
        return;
      }

      // driving
      const I = M.input;
      const gas = I.down('right'), brake = I.down('left');
      if (gas) tr.speed += (tr.speed < 0 ? BRAKE : ACC) * dt;
      else if (brake) tr.speed -= (tr.speed > 0 ? BRAKE : REV_ACC) * dt;
      else tr.speed -= Math.sign(tr.speed) * Math.min(Math.abs(tr.speed), FRICTION * dt);
      tr.speed = M.clamp(tr.speed, -MAX_REV, MAX);

      const oldWheel = trailerWheel();
      let nx = tr.x + tr.speed * dt;
      nx = M.clamp(nx, 330, STOP.x2 + 10);
      if (nx === STOP.x2 + 10 && tr.speed > 0) tr.speed = 0;
      if (nx === 330 && tr.speed < 0) tr.speed = 0;

      // sheep on the road: stop in front of them
      if (sheepBlocking() && tr.speed > 0 && nx + FRONT > SHEEP_X - 40 && front() <= SHEEP_X - 40) {
        nx = SHEEP_X - 40 - FRONT;
        if (tr.speed > 60 || sheepHintT <= 0) {
          api.sound('baa');
          api.hint('Stop! Wacht tot de schaapjes zijn overgestoken.', 3.5);
          sheepHintT = 3;
        }
        tr.speed = 0;
      }
      tr.x = nx;
      tr.wheel += tr.speed * dt / (40 * TS);

      // bumps: check when the trailer wheel rolls over one
      const wheel = trailerWheel();
      BUMPS.forEach(function (b, i) {
        if (oldWheel < b && wheel >= b) {
          if (tr.speed > BUMP_LIMIT && logs > 0) dropLog(b);
          else if (tr.speed > 0 && told.slowBump < 1) {
            told.slowBump++;
            api.hint('Netjes, rustig over de hobbel!', 2);
          }
        }
        crossed[i] = wheel >= b;
      });

      // the narrow bridge
      const onBridge = front() > BRIDGE.x1 && back() < BRIDGE.x2;
      tooFast = onBridge && tr.speed > BRIDGE_LIMIT ? tooFast + dt : 0;
      if (onBridge && tr.speed > BRIDGE_LIMIT && tooFast < 0.3) wobble = 0.15;
      if (tooFast >= 0.3) {
        tooFast = 0;
        wobble = 0.6;
        api.sound('oops');
        api.hint('Wiebel wiebel! Over de smalle brug rij je heel rustig.', 4);
        tr.x = BRIDGE.x1 - FRONT - 30;
        tr.speed = 0;
      } else if (!told.bridge && front() > BRIDGE.x1 - 260) {
        told.bridge = true;
        api.hint('Een smalle brug. Rij er rustig overheen!', 3.5);
      }

      // picking up a dropped log
      const d = nearDropped();
      if (d && I.pressed('action')) {
        dropped.splice(dropped.indexOf(d), 1);
        logs++;
        api.sound('pickup');
        parts.burst(trailerCenter(), GROUND - 80, 14, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 170, life: 0.9, size: 7 });
        api.hint(logs === LOGS ? 'Alle stammen liggen weer op de aanhanger!' : 'Stam opgehaald!', 3);
      }

      // exhaust puffs
      if (gas && Math.random() < dt * 14) {
        parts.burst(tr.x + 70 * TS, GROUND - 120 * TS - roadH(tr.x), 1, ['rgba(120,120,120,0.5)'], { shape: 'circle', speed: 30, up: 60, life: 0.8, size: 14 });
      }

      // arriving at the mill
      const inStop = tr.x >= STOP.x1 && tr.x <= STOP.x2 + 10;
      if (inStop && Math.abs(tr.speed) < 20) {
        if (logs === LOGS && dropped.length === 0) {
          state = 'win';
          winT = 0;
          api.sound('honk');
          api.hint('Toet toet! Al het hout is bij de zaagmolen.', 3);
        } else if (!told.stop) {
          told.stop = true;
          const n = LOGS - logs;
          api.hint('Je mist nog ' + n + (n === 1 ? ' stam' : ' stammen') + '! Rij terug en haal ' + (n === 1 ? 'hem' : 'ze') + ' op.', 5);
        }
      }
      if (!inStop) told.stop = false;

      cam = M.clamp(tr.x - 460, 0, WORLD - M.W); // keep the trailer clear of the touch buttons
    }

    // ---------- drawing ----------

    function visible(x, w) { return x + w > cam - 60 && x < cam + M.W + 60; }

    function drawBackground(ctx) {
      D.sky(ctx);
      D.sun(ctx, 820 - cam * 0.02, 90, 34, t);
      for (let i = 0; i < 8; i++) {
        const cx = ((i * 560 - cam * 0.15 + t * 8) % 4500 + 4500) % 4500 - 200;
        if (cx < M.W + 50) D.cloud(ctx, cx, 70 + (i % 3) * 36, 0.6 + (i % 2) * 0.3);
      }
      D.hills(ctx, cam * 0.25, 330, '#9bd77a', 12, 150);
      for (let i = 0; i < 12; i++) {
        const mx = i * 420 + 200 - cam * 0.3;
        if (mx > -40 && mx < M.W + 40) D.miniMill(ctx, mx, 340, 0.5, t * 0.8 + i, i % 2 ? '#7d6a4b' : '#3f5e3d');
      }
      D.hills(ctx, cam * 0.45 + 100, 380, '#7cc75a', 8, 220);
    }

    function drawGround(ctx) {
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 22, M.W, M.H);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 34, M.W, M.H);
    }

    function drawRoad(ctx) {
      // dirt road with bumps
      ctx.fillStyle = '#d9b77a';
      ctx.beginPath();
      ctx.moveTo(cam - 20, GROUND + 34);
      for (let x = Math.floor(cam / 8) * 8 - 16; x <= cam + M.W + 20; x += 8) ctx.lineTo(x, GROUND - 10 - roadH(x));
      ctx.lineTo(cam + M.W + 20, GROUND + 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(120,80,40,0.15)';
      for (let x = Math.floor(cam / 90) * 90; x < cam + M.W + 90; x += 90) ctx.fillRect(x + D.rand(x) * 40, GROUND + 10, 26, 4);
      BUMPS.forEach(function (b) {
        if (!visible(b - 40, 80)) return;
        ctx.fillStyle = '#c49a5a';
        ctx.beginPath();
        ctx.moveTo(b - 34, GROUND - 10);
        for (let x = b - 34; x <= b + 34; x += 4) ctx.lineTo(x, GROUND - 10 - roadH(x));
        ctx.closePath();
        ctx.fill();
      });
      // bridge over a ditch
      if (visible(BRIDGE.x1 - 60, BRIDGE.x2 - BRIDGE.x1 + 120)) {
        ctx.fillStyle = '#4f94cf';
        ctx.fillRect(BRIDGE.x1 - 30, GROUND - 22, BRIDGE.x2 - BRIDGE.x1 + 60, M.H);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        for (let i = 0; i < 6; i++) ctx.fillRect(BRIDGE.x1 + ((i * 70 + t * 25) % (BRIDGE.x2 - BRIDGE.x1)), GROUND + 50 + (i % 3) * 18, 30, 3);
        ctx.fillStyle = '#9a6b3f';
        ctx.fillRect(BRIDGE.x1 - 20, GROUND - 10, BRIDGE.x2 - BRIDGE.x1 + 40, 22);
        ctx.strokeStyle = 'rgba(60,30,10,0.35)';
        ctx.lineWidth = 2;
        for (let x = BRIDGE.x1 - 20; x < BRIDGE.x2 + 20; x += 18) { ctx.beginPath(); ctx.moveTo(x, GROUND - 10); ctx.lineTo(x, GROUND + 12); ctx.stroke(); }
        ctx.fillStyle = '#6d4520';
        ctx.fillRect(BRIDGE.x1 - 20, GROUND + 12, BRIDGE.x2 - BRIDGE.x1 + 40, 8);
        // back railing
        ctx.strokeStyle = '#6d4520';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(BRIDGE.x1 - 20, GROUND - 46); ctx.lineTo(BRIDGE.x2 + 20, GROUND - 46);
        for (let x = BRIDGE.x1 - 20; x <= BRIDGE.x2 + 20; x += 60) { ctx.moveTo(x, GROUND - 10); ctx.lineTo(x, GROUND - 50); }
        ctx.stroke();
      }
    }

    function drawFrontRailing(ctx) {
      if (!visible(BRIDGE.x1 - 60, BRIDGE.x2 - BRIDGE.x1 + 120)) return;
      ctx.strokeStyle = '#7a5230';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(BRIDGE.x1 - 20, GROUND - 18); ctx.lineTo(BRIDGE.x2 + 20, GROUND - 18);
      for (let x = BRIDGE.x1 - 20; x <= BRIDGE.x2 + 20; x += 60) { ctx.moveTo(x, GROUND + 14); ctx.lineTo(x, GROUND - 22); }
      ctx.stroke();
    }

    function drawSheep(ctx, inFront) {
      if (!sheepStarted || !visible(SHEEP_X - 80, 160)) return;
      sheep.forEach(function (s, i) {
        if (s.delay > 0 && s.p === 0 && !inFront) {
          D.sheep(ctx, SHEEP_X - 30 + i * 22, GROUND - 40, 0.55, 1, 0);
          return;
        }
        if ((s.p > 0.55) !== inFront) return;
        const y = M.lerp(GROUND - 40, GROUND + 50, s.p);
        const sc = M.lerp(0.55, 0.85, s.p);
        const walking = s.p > 0 && s.p < 1;
        // seen from the side while crossing: face the viewer side a bit
        D.sheep(ctx, SHEEP_X + i * 6 + (s.p >= 1 ? i * 30 : 0), y, sc, i % 2 ? -1 : 1, walking ? t + i : 0);
        if (walking && s.p > 0.25 && s.p < 0.8 && Math.sin(t * 3 + i) > 0.6) {
          ui.text(ctx, 'Bèè!', SHEEP_X + i * 6, y - 70 * sc, { size: 18, color: '#2c3e75', stroke: '#fff', strokeWidth: 4 });
        }
      });
    }

    function drawTractor(ctx) {
      const shake = wobble > 0 ? Math.sin(t * 50) * 4 : 0;
      const vib = Math.abs(tr.speed) > 5 ? Math.sin(t * 40) * 0.8 : Math.sin(t * 25) * 0.4;
      const tw = trailerWheel();
      const ty = GROUND + 6 - roadH(tw);
      D.trailer(ctx, tw + shake, ty + vib, TS, tr.wheel, logs, 1);
      const gy = GROUND + 6 - Math.max(roadH(tr.x), roadH(tr.x + 84 * TS) * 0.7);
      D.tractor(ctx, tr.x + shake, gy + vib, TS, tr.wheel, 1);
      // the child in the cabin
      ctx.save();
      ctx.beginPath();
      ctx.rect(tr.x + shake - 14 * TS, gy + vib - 136 * TS, 48 * TS, 46 * TS);
      ctx.clip();
      D.kid(ctx, tr.x + shake + 12 * TS, gy + vib - 46 * TS, { character: api.character, facing: 1, t: t, scale: 0.6, pose: state === 'win' ? 'cheer' : null });
      ctx.restore();
    }

    function drawHud(ctx) {
      ui.panel(ctx, 90, 14, 180, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      D.icon(ctx, 'log', 128, 47, 46);
      ui.text(ctx, logs + ' / ' + LOGS, 206, 49, { size: 28, color: logs < LOGS ? '#c62828' : '#5a3a00' });

      // speedometer: green = calm, red = too fast for bumps
      ui.panel(ctx, 282, 14, 230, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      const sx = 302, sw = 190, sy = 40;
      const limitX = sx + sw * BUMP_LIMIT / MAX;
      ctx.fillStyle = '#81c784';
      ctx.fillRect(sx, sy, limitX - sx, 16);
      ctx.fillStyle = '#e57373';
      ctx.fillRect(limitX, sy, sx + sw - limitX, 16);
      ctx.strokeStyle = '#5a3a00';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx, sy, sw, 16);
      const nx = sx + sw * Math.max(0, tr.speed) / MAX;
      ctx.fillStyle = '#2c3e75';
      ctx.beginPath();
      ctx.moveTo(nx, sy - 4); ctx.lineTo(nx - 8, sy - 16); ctx.lineTo(nx + 8, sy - 16);
      ctx.fill();
      ctx.fillRect(nx - 2, sy - 4, 4, 24);
      ui.text(ctx, tr.speed > BUMP_LIMIT ? 'Snel!' : (tr.speed < -5 ? 'Achteruit' : 'Rustig'), sx + sw / 2, sy + 30, {
        size: 15, color: tr.speed > BUMP_LIMIT ? '#c62828' : '#2e7d32'
      });

      // progress track: dropped logs in red, the mill at the end
      const x1 = 540, x2 = 830, y = 47;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
      D.circle(ctx, x2, y, 9, '#3f5e3d');
      dropped.forEach(function (d) { D.circle(ctx, x1 + (x2 - x1) * d.x / STOP.x2, y, 7, '#e53935'); });
      const fx = x1 + (x2 - x1) * M.clamp(tr.x / STOP.x2, 0, 1);
      D.circle(ctx, fx, y, 11, '#d32f2f');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    function draw(ctx) {
      drawBackground(ctx);
      drawGround(ctx);
      ctx.save();
      ctx.translate(-cam, 0);

      // forest at the start, sawmill at the end
      for (let x = -40; x < 300; x += 70) if (visible(x, 80)) D.forestTree(ctx, x, GROUND - 16, 0.9, (x / 70 | 0) % 2, false, t);
      if (visible(MILL_X - 260, 520)) D.sawmill(ctx, MILL_X, GROUND - 14, { scale: 0.7, angle: state === 'win' ? -winT * 2 : 0.3 });
      // fences and farms along the road
      for (let x = 500; x < STOP.x1 - 200; x += 700) {
        if (visible(x, 300) && (x < BRIDGE.x1 - 300 || x > BRIDGE.x2 + 100)) D.fence(ctx, x, x + 220, GROUND - 22);
      }
      if (visible(1150, 200)) D.house(ctx, 1150, GROUND - 22, 140, 110, '#c0583f', 2);
      if (visible(3330, 200)) D.farm(ctx, 3400, GROUND - 22);
      // signs
      BUMPS.forEach(function (b) { if (visible(b - 300, 60)) D.roadSign(ctx, b - 280, GROUND - 18, 'bump', t); });
      if (visible(SHEEP_X - 640, 60)) D.roadSign(ctx, SHEEP_X - 620, GROUND - 18, 'sheep', t);
      if (visible(BRIDGE.x1 - 300, 60)) D.roadSign(ctx, BRIDGE.x1 - 280, GROUND - 18, 'slow', t);

      drawRoad(ctx);
      // stop line before the mill
      if (visible(STOP.x1, 300)) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(STOP.x2 + FRONT + 4, GROUND - 10, 10, 34);
        ui.text(ctx, 'STOP', STOP.x2 + FRONT + 9, GROUND + 52, { size: 20, color: '#fff', stroke: 'rgba(0,0,0,0.3)', strokeWidth: 4 });
      }
      drawSheep(ctx, false);
      dropped.forEach(function (d) {
        if (!visible(d.x - 80, 160)) return;
        D.log(ctx, d.x, GROUND + 10 + d.y, 110, 10);
        if (d.settled) {
          const by = GROUND - 50 + Math.sin(t * 5) * 6;
          ctx.fillStyle = '#ff9800';
          ctx.beginPath();
          ctx.moveTo(d.x - 14, by - 14); ctx.lineTo(d.x + 14, by - 14); ctx.lineTo(d.x, by + 4);
          ctx.fill();
        }
      });
      drawTractor(ctx);
      drawFrontRailing(ctx);
      drawSheep(ctx, true);

      // action prompt next to a dropped log
      if (nearDropped()) {
        const px = trailerCenter(), hy = GROUND - 170 + Math.sin(t * 5) * 3;
        if (M.input.isTouch) {
          D.circle(ctx, px, hy, 18, 'rgba(230,80,60,0.9)');
          ui.text(ctx, '✋', px, hy + 1, { size: 20, color: '#fff' });
        } else {
          D.keycap(ctx, px, hy, 'spatie', 26);
        }
      }
      parts.draw(ctx);
      ctx.restore();
      drawHud(ctx);
    }

    return {
      update: update, draw: draw,
      debug: {
        tr: tr, dropped: dropped, sheep: sheep,
        get logs() { return logs; }, get state() { return state; }
      }
    };
  }

  M.registerLevel('zaag', 2, {
    title: 'Hout naar de molen',
    intro: [
      { icon: 'tractor', text: 'Rij de stammen met de tractor naar de zaagmolen.' },
      { keys: function () { return M.k(['→'], ['▶']); }, text: 'Gas geven' },
      { keys: function () { return M.k(['←'], ['◀']); }, text: 'Remmen en achteruit' },
      { icon: 'log', text: function () { return 'Rustig over hobbels! Valt er een stam af? Rij terug en pak hem met ' + M.k('spatie', '✋') + '.'; } }
    ],
    doneText: 'Het hout ligt bij de zaagmolen. Goed gereden!',
    create: create
  });
})(window.Molen);
