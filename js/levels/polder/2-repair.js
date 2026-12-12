// Level 2: repair the mill.
// A yard with depth: walk in 4 directions, pick up planks and sail cloth,
// then press action at a broken part (stairs, door, fallen sail) to fix it.
(function (M) {
  const D = M.draw, ui = M.ui;

  const TOP = 348, BOTTOM = 512;          // walkable y range
  const MILL = { x: 560, y: 344, scale: 0.56, angle: 0.3 };
  const HUB = { x: MILL.x, y: MILL.y - 262 * MILL.scale };
  const SPEED_X = 210, SPEED_Y = 150;

  // Things lying around the yard. 'place' is used for hints.
  // Nothing important sits in the bottom corners, where the touch buttons are.
  const PICKUPS = [
    { type: 'plank', x: 520, y: 470, place: 'op het pad' },
    { type: 'plank', x: 772, y: 404, place: 'achter de hooiberg' },
    { type: 'plank', x: 500, y: 398, place: 'bij de kruiwagen' },
    { type: 'plank', x: 690, y: 506, place: 'bij de sloot' },
    { type: 'plank', x: 662, y: 372, place: 'naast de molen' },
    { type: 'plank', x: 878, y: 372, place: 'bij de boom' },
    { type: 'cloth', x: 272, y: 378, place: 'bij het schuurtje' }
  ];

  // Repairs, in order per spot. Needs: planks / cloth.
  const PARTS = {
    stairs: { name: 'de trap', short: 'Trap', planks: 2, cloth: 0, done: 'De trap is weer heel!' },
    door: { name: 'de deur', short: 'Deur', planks: 2, cloth: 0, done: 'De deur zit er weer in. Je smeert de scharnieren met het oliekannetje.' },
    sail: { name: 'de wiek', short: 'Wiek', planks: 1, cloth: 1, done: 'De wiek is gemaakt! Hup, terug op de molen!' }
  };

  // Spots where you can repair something.
  const SPOTS = [
    { x: MILL.x, y: 368, parts: ['stairs', 'door'], bubble: { x: MILL.x + 110, y: 296 } },
    { x: 360, y: 470, parts: ['sail'], bubble: { x: 360, y: 404 } }
  ];

  // Areas you cannot walk through (ground plane rectangles).
  const BLOCKS = [
    { x1: 515, x2: 605, y1: 0, y2: 356 },  // mill base
    { x1: 20, x2: 216, y1: 0, y2: 370 },   // shed
    { x1: 670, x2: 770, y1: 418, y2: 446 }, // haystack
    { x1: 892, x2: 928, y1: 0, y2: 362 }   // tree trunk
  ];

  function blocked(x, y) {
    return BLOCKS.some(function (b) { return x > b.x1 && x < b.x2 && y > b.y1 && y < b.y2; });
  }

  // ---------- local scenery ----------

  function drawShed(ctx, x, y) {
    ctx.fillStyle = '#9a6b3f';
    ctx.fillRect(x, y - 110, 180, 110);
    ctx.strokeStyle = 'rgba(70,40,20,0.35)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 20, y - 110);
      ctx.lineTo(x + i * 20, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 104);
    ctx.lineTo(x + 90, y - 170);
    ctx.lineTo(x + 194, y - 104);
    ctx.closePath();
    D.fillStroke(ctx, '#4f6b3a', '#2f4422', 3);
    // open door with dark inside
    ctx.fillStyle = '#3a2716';
    ctx.fillRect(x + 66, y - 80, 52, 80);
    ctx.save();
    ctx.translate(x + 118, y - 80);
    ctx.transform(1, 0.12, 0, 1, 0, 0);
    ctx.fillStyle = '#2e7d32';
    ctx.fillRect(0, 0, 26, 80);
    ctx.restore();
  }

  function drawHaystack(ctx, x, y) {
    D.shadow(ctx, x, y + 4, 70, 0.15);
    ctx.beginPath();
    ctx.moveTo(x - 66, y);
    ctx.quadraticCurveTo(x - 70, y - 100, x, y - 112);
    ctx.quadraticCurveTo(x + 70, y - 100, x + 66, y);
    ctx.closePath();
    D.fillStroke(ctx, '#f2c14e', '#c99522', 3);
    ctx.strokeStyle = 'rgba(160,110,20,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const sx = x - 48 + i * 12;
      ctx.beginPath();
      ctx.moveTo(sx, y - 6);
      ctx.lineTo(sx + 4, y - 30 - (i % 3) * 14);
      ctx.stroke();
    }
  }

  function drawWheelbarrow(ctx, x, y) {
    D.shadow(ctx, x, y + 2, 40, 0.15);
    ctx.strokeStyle = '#6d4520';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 26);
    ctx.lineTo(x + 52, y - 40);
    ctx.moveTo(x - 4, y - 18);
    ctx.lineTo(x - 2, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 46, y - 42);
    ctx.lineTo(x + 14, y - 42);
    ctx.lineTo(x + 4, y - 16);
    ctx.lineTo(x - 36, y - 16);
    ctx.closePath();
    D.fillStroke(ctx, '#e53935', '#8e1f1c', 3);
    D.circle(ctx, x - 38, y - 10, 11, '#424242');
    D.circle(ctx, x - 38, y - 10, 4, '#bdbdbd');
  }

  // The fallen sail lying in the grass (broken until repaired).
  function drawFallenSail(ctx, x, y, broken) {
    D.shadow(ctx, x, y + 2, 100, 0.15);
    ctx.save();
    ctx.translate(x - 100, y - 6);
    ctx.scale(0.7, 0.5);
    ctx.rotate(Math.PI / 2);
    D.sail(ctx, false, !broken, false);
    ctx.restore();
    if (broken) {
      // loose and missing laths
      ctx.strokeStyle = '#c58b4f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 20, y + 10); ctx.lineTo(x + 20, y + 22);
      ctx.moveTo(x + 40, y + 6); ctx.lineTo(x + 62, y + 24);
      ctx.stroke();
      ctx.fillStyle = 'rgba(122,170,80,0.9)';
      ctx.fillRect(x - 6, y - 22, 26, 12);
    }
  }

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 560, y: 440, facing: 1, walk: 0, moving: false, state: 'play', timer: 0, workPart: null };
    const pickups = PICKUPS.map(function (d) { return Object.assign({ got: false }, d); });
    const fixed = { stairs: false, door: false, sail: false };
    const inv = { plank: 0, cloth: 0 };
    const chickens = [
      { x: 700, y: 470, tx: 700, ty: 470, peck: 0, t: 0, dir: 1 },
      { x: 300, y: 500, tx: 300, ty: 500, peck: 0, t: 2, dir: -1 }
    ];
    let t = 0, idle = 0, started = false, nudge = 0, winT = 0, completed = false;
    let flyT = -1; // fallen sail flying back to the mill

    function nextPart(spot) {
      for (let i = 0; i < spot.parts.length; i++) {
        if (!fixed[spot.parts[i]]) return spot.parts[i];
      }
      return null;
    }

    function canFix(id) {
      const need = PARTS[id];
      return inv.plank >= need.planks && inv.cloth >= need.cloth;
    }

    function nearSpot() {
      for (let i = 0; i < SPOTS.length; i++) {
        const s = SPOTS[i];
        if (nextPart(s) && Math.abs(p.x - s.x) < 80 && Math.abs(p.y - s.y) < 44) return s;
      }
      return null;
    }

    function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

    function needText(id) {
      const need = PARTS[id];
      const bits = [];
      if (need.planks) bits.push(plural(need.planks, 'plank', 'planken'));
      if (need.cloth) bits.push(plural(need.cloth, 'zeildoek', 'zeildoeken'));
      return bits.join(' en ');
    }

    function missingText(id) {
      const need = PARTS[id];
      const bits = [];
      if (inv.plank < need.planks) bits.push(plural(need.planks - inv.plank, 'plank', 'planken'));
      if (inv.cloth < need.cloth) bits.push(plural(need.cloth - inv.cloth, 'zeildoek', 'zeildoeken'));
      return bits.join(' en ');
    }

    function tryAction() {
      const spot = nearSpot();
      if (!spot) {
        nudge++;
        if (nudge % 2 === 1) api.hint('Loop naar iets dat kapot is en druk dan op ' + M.k('spatie', '✋') + '.', 3.5);
        return;
      }
      const id = nextPart(spot);
      if (!canFix(id)) {
        api.sound('oops');
        api.hint('Voor ' + PARTS[id].name + ' heb je ' + needText(id) + ' nodig. Zoek nog ' + missingText(id) + '!', 4.5);
        return;
      }
      inv.plank -= PARTS[id].planks;
      inv.cloth -= PARTS[id].cloth;
      p.state = 'work';
      p.timer = 1.4;
      p.workPart = id;
      p.facing = spot.x >= p.x ? 1 : -1;
      ui.clearHint();
    }

    function finishWork() {
      const id = p.workPart;
      fixed[id] = true;
      p.state = 'play';
      idle = 0;
      api.sound('fix');
      const spot = SPOTS.find(function (s) { return s.parts.indexOf(id) >= 0; });
      parts.burst(spot.x, spot.y - 50, 18, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 200, life: 1, size: 7 });
      if (id === 'sail') flyT = 0;
      const left = Object.keys(fixed).filter(function (k) { return !fixed[k]; }).length;
      api.hint(PARTS[id].done + (left ? '' : ' Alles is gemaakt!'), 4);
      if (!left) {
        p.state = 'win';
        winT = 0;
      }
    }

    // A helpful tip when nothing happened for a while.
    function idleTip() {
      const ready = Object.keys(PARTS).find(function (id) { return !fixed[id] && canFix(id) && (id !== 'door' || fixed.stairs); });
      if (ready) {
        api.hint('Je hebt genoeg spullen voor ' + PARTS[ready].name + '. Loop erheen en druk op ' + M.k('spatie', '✋') + '!', 5);
        return;
      }
      const next = pickups.find(function (it) { return !it.got; });
      if (next) api.hint('Tip: kijk eens ' + next.place + '!', 4.5);
    }

    function update(dt) {
      t += dt;
      parts.update(dt);
      updateChickens(dt);
      if (!started) {
        started = true;
        api.hint('Oei! De trap en de deur zijn kapot en er is een wiek gevallen.', 4);
      }
      if (flyT >= 0 && flyT < 1) flyT = Math.min(1, flyT + dt / 1.3);

      if (p.state === 'work') {
        p.timer -= dt;
        if (Math.floor(p.timer * 3.5) !== Math.floor((p.timer + dt) * 3.5)) api.sound('click');
        if (p.timer <= 0) finishWork();
        return;
      }
      if (p.state === 'win') {
        winT += dt;
        if (Math.random() < dt * 5) {
          parts.burst(200 + Math.random() * 560, 100 + Math.random() * 120, 12, ui.CONFETTI, { speed: 160 });
        }
        if (winT > 1.4 && flyT >= 1 && !completed) {
          completed = true;
          api.sound('win');
          api.complete();
        }
        return;
      }

      const I = M.input;
      const dx = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      const dy = (I.down('down') ? 1 : 0) - (I.down('up') ? 1 : 0);
      if (dx) p.facing = dx;
      p.moving = dx !== 0 || dy !== 0;
      const nx = M.clamp(p.x + dx * SPEED_X * dt, 30, 930);
      const ny = M.clamp(p.y + dy * SPEED_Y * dt, TOP, BOTTOM);
      if (!blocked(nx, p.y)) p.x = nx;
      if (!blocked(p.x, ny)) p.y = ny;
      if (p.moving) p.walk += dt * 12;

      // automatic pick up
      pickups.forEach(function (it) {
        if (!it.got && Math.abs(p.x - it.x) < 42 && Math.abs(p.y - it.y) < 30) {
          it.got = true;
          inv[it.type]++;
          idle = 0;
          api.sound('pickup');
          parts.burst(it.x, it.y - 20, 14, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 160, life: 0.8, size: 6 });
          api.hint(it.type === 'plank' ? 'Een plank! Je hebt er nu ' + inv.plank + '.' : 'Zeildoek gevonden! Daarmee maak je de wiek.', 2.5);
        }
      });

      if (I.pressed('action')) tryAction();

      idle += dt;
      if (idle > 16) { idle = 0; idleTip(); }
    }

    function updateChickens(dt) {
      chickens.forEach(function (c) {
        c.t += dt;
        if (c.peck > 0) { c.peck -= dt; return; }
        const dx = c.tx - c.x, dy = c.ty - c.y;
        const d = Math.hypot(dx, dy);
        if (d < 4) {
          c.peck = 0.6 + Math.random();
          c.tx = M.clamp(c.x + (Math.random() - 0.5) * 300, 290, 860);
          c.ty = M.clamp(c.y + (Math.random() - 0.5) * 100, 450, BOTTOM);
          return;
        }
        c.dir = dx > 0 ? 1 : -1;
        c.x += dx / d * 50 * dt;
        c.y += dy / d * 50 * dt;
      });
    }

    // ---------- drawing ----------

    function drawBackground(ctx) {
      D.sky(ctx);
      D.sun(ctx, 860, 80, 34, t);
      D.cloud(ctx, ((t * 10) % 1260) - 150, 70, 0.8);
      D.cloud(ctx, ((t * 6 + 600) % 1260) - 150, 130, 0.55);
      D.hills(ctx, 40, 300, '#9bd77a', 10, 160);
      D.miniMill(ctx, 80, 308, 0.45, t * 0.6, '#7fb565');
      D.miniMill(ctx, 850, 304, 0.4, -t * 0.5, '#7fb565');
      // the yard
      const g = ctx.createLinearGradient(0, 320, 0, M.H);
      g.addColorStop(0, '#79c95a');
      g.addColorStop(1, '#4caf45');
      ctx.fillStyle = g;
      ctx.fillRect(0, 322, M.W, M.H - 322);
      D.fence(ctx, 230, 480, 344);
      D.fence(ctx, 650, 860, 344);
      // sandy path to the mill door
      ctx.fillStyle = '#e0c48f';
      ctx.beginPath();
      ctx.moveTo(MILL.x - 30, 352);
      ctx.lineTo(MILL.x + 30, 352);
      ctx.quadraticCurveTo(MILL.x + 40, 450, MILL.x - 60, M.H);
      ctx.lineTo(MILL.x - 190, M.H);
      ctx.quadraticCurveTo(MILL.x - 40, 450, MILL.x - 30, 352);
      ctx.fill();
      // ditch at the front
      ctx.fillStyle = '#5aa9e6';
      ctx.beginPath();
      ctx.moveTo(600, M.H);
      ctx.quadraticCurveTo(760, 518, M.W, 516);
      ctx.lineTo(M.W, M.H);
      ctx.fill();
      D.reeds(ctx, 760, 528, 8, t);
    }

    // Floating bubble showing what a repair needs.
    function drawBubble(ctx, spot) {
      const id = nextPart(spot);
      if (!id || p.state === 'work') return;
      const need = PARTS[id];
      const ok = canFix(id);
      const bx = spot.bubble.x, by = spot.bubble.y + Math.sin(t * 3) * 4;
      const items = [];
      for (let i = 0; i < need.planks; i++) items.push('plank');
      for (let i = 0; i < need.cloth; i++) items.push('cloth');
      const w = 30 + items.length * 46;
      // see-through when the child walks behind it
      const ks = 0.82 + (p.y - TOP) / (BOTTOM - TOP) * 0.25;
      const overlap = Math.abs(p.x - bx) < w / 2 + 20 && p.y - 120 * ks < by + 34 && p.y > by - 50;
      ctx.save();
      if (overlap) ctx.globalAlpha = 0.3;
      D.rr(ctx, bx - w / 2, by - 50, w, 70, 18);
      D.fillStroke(ctx, ok ? '#e8f8e0' : '#ffffff', ok ? '#43a047' : '#f2b705', 4);
      ctx.beginPath();
      ctx.moveTo(bx - 10, by + 20);
      ctx.lineTo(bx, by + 34);
      ctx.lineTo(bx + 10, by + 20);
      ctx.fillStyle = ok ? '#43a047' : '#f2b705';
      ctx.fill();
      ui.text(ctx, need.short, bx, by - 36, { size: 18, color: '#5a3a00' });
      items.forEach(function (it, i) {
        D.icon(ctx, it, bx - (items.length - 1) * 23 + i * 46, by - 4, 38);
      });
      ctx.restore();
    }

    function drawSpotGlow(ctx, spot) {
      if (!nextPart(spot)) return;
      const near = nearSpot() === spot;
      const a = 0.35 + Math.sin(t * 4) * 0.15 + (near ? 0.3 : 0);
      ctx.strokeStyle = 'rgba(255,243,107,' + a + ')';
      ctx.lineWidth = near ? 6 : 4;
      D.ellipse(ctx, spot.x, spot.y + 4, 70, 18);
      ctx.stroke();
    }

    function drawKid(ctx) {
      const s = 0.82 + (p.y - TOP) / (BOTTOM - TOP) * 0.25;
      D.shadow(ctx, p.x, p.y + 2, 26 * s);
      D.kid(ctx, p.x, p.y, {
        character: api.character, facing: p.facing, scale: s,
        moving: p.moving && p.state === 'play', walk: p.walk, t: t,
        pose: p.state === 'work' ? 'work' : (p.state === 'win' ? 'cheer' : null)
      });
      if (p.state === 'work') {
        const swing = Math.sin(t * 14) * 0.6;
        ctx.save();
        ctx.translate(p.x + p.facing * 26 * s, p.y - 78 * s);
        ctx.rotate(p.facing * (swing - 0.3));
        D.icon(ctx, 'hammer', 0, 0, 34 * s);
        ctx.restore();
      }
      // action prompt above the head
      if (p.state === 'play' && nearSpot()) {
        const hy = p.y - 128 * s + Math.sin(t * 5) * 3;
        if (M.input.isTouch) {
          D.circle(ctx, p.x, hy, 18, 'rgba(230,80,60,0.9)');
          ui.text(ctx, '✋', p.x, hy + 1, { size: 20, color: '#fff' });
        } else {
          D.keycap(ctx, p.x, hy, 'spatie', 26);
        }
      }
    }

    function drawMill(ctx) {
      const sailHome = flyT >= 1;
      D.windmill(ctx, MILL.x, MILL.y, {
        scale: MILL.scale, angle: MILL.angle,
        doorBroken: !fixed.door, stairsBroken: !fixed.stairs,
        sailsMissing: sailHome ? [] : [1]
      });
      // repaired sail flying up to the hub
      if (flyT >= 0 && flyT < 1) {
        const e = 1 - Math.pow(1 - flyT, 3);
        const startX = 360 + 100, startY = 464;
        const x = M.lerp(startX, HUB.x, e);
        const y = M.lerp(startY, HUB.y, e) - Math.sin(e * Math.PI) * 80;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(MILL.scale, MILL.scale);
        ctx.rotate(M.lerp(-Math.PI / 2, MILL.angle + Math.PI / 2, e));
        D.sail(ctx, false, false, true);
        ctx.restore();
      }
    }

    function drawHud(ctx) {
      // backpack
      ui.panel(ctx, 90, 14, 200, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      D.icon(ctx, 'plank', 126, 47, 44);
      ui.text(ctx, '× ' + inv.plank, 176, 49, { size: 28, color: '#5a3a00' });
      D.icon(ctx, 'cloth', 222, 47, 38);
      ui.text(ctx, '× ' + inv.cloth, 262, 49, { size: 28, color: '#5a3a00' });
      // checklist
      ui.panel(ctx, 330, 14, 400, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      ['stairs', 'door', 'sail'].forEach(function (id, i) {
        const x = 372 + i * 128;
        if (fixed[id]) {
          D.icon(ctx, 'check', x, 47, 34);
        } else {
          D.circle(ctx, x, 47, 15, '#ffffff');
          ctx.strokeStyle = '#bdbdbd';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        ui.text(ctx, PARTS[id].short, x + 50, 49, { size: 24, color: fixed[id] ? '#2e7d32' : '#5a3a00' });
      });
    }

    function draw(ctx) {
      drawBackground(ctx);
      drawShed(ctx, 30, 368);
      drawMill(ctx);
      SPOTS.forEach(function (s) { drawSpotGlow(ctx, s); });

      // depth-sorted objects
      const list = [];
      list.push({ y: 436, fn: function () { drawHaystack(ctx, 720, 436); } });
      list.push({ y: 360, fn: function () { D.tree(ctx, 910, 362, 0.9); } });
      list.push({ y: 386, fn: function () { drawWheelbarrow(ctx, 470, 386); } });
      if (flyT < 0) list.push({ y: 468, fn: function () { drawFallenSail(ctx, 360, 470, !fixed.sail); } });
      pickups.forEach(function (it) {
        if (it.got) return;
        list.push({ y: it.y, fn: function () {
          D.shadow(ctx, it.x, it.y + 2, 22, 0.15);
          D.icon(ctx, it.type, it.x, it.y - 10, it.type === 'plank' ? 56 : 44);
          // twinkle so children can spot them
          const tw = (t * 0.7 + it.x * 0.01) % 2.5;
          if (tw < 0.5) D.icon(ctx, 'star', it.x + 16, it.y - 28, 22 * Math.sin(tw / 0.5 * Math.PI));
        } });
      });
      chickens.forEach(function (c) {
        list.push({ y: c.y, fn: function () { D.chicken(ctx, c.x, c.y, c.dir, c.peck > 0 ? 0 : c.t, c.peck > 0); } });
      });
      list.push({ y: p.y, fn: function () { drawKid(ctx); } });
      list.sort(function (a, b) { return a.y - b.y; });
      list.forEach(function (o) { o.fn(); });

      SPOTS.forEach(function (s) { drawBubble(ctx, s); });
      parts.draw(ctx);
      drawHud(ctx);
    }

    return { update: update, draw: draw, debug: { p: p, inv: inv, fixed: fixed, pickups: pickups } };
  }

  M.registerLevel('polder', 2, {
    title: 'Molen repareren',
    intro: [
      { icon: 'plank', text: 'Zoek planken en zeildoek op het erf.' },
      { icon: 'hammer', text: function () { return 'Loop naar iets dat kapot is en druk op ' + M.k('spatie', '✋') + '.'; } },
      { icon: 'mill', text: 'Maak de trap, de deur en de wiek.' },
      { keys: function () { return M.k(['←', '→', '↑', '↓'], ['◀', '▶', '▲', '▼']); }, text: 'Lopen' }
    ],
    doneText: 'De molen is weer heel! Nu nog klaarmaken, dan kan hij draaien.',
    create: create
  });
})(window.Molen);
