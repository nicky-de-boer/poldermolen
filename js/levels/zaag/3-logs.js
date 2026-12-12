// Chapter 2, level 3: get the logs ready for sawing.
// Roll a log from the pile to the slipway (helling), winch it up at the winch
// (lier) and roll it onto the matching spot on the saw carriage (zaagslede).
// Each spot has a colour and a size, like a puzzle.
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 468;
  const SPEED = 210;
  const KID_MIN = 280, KID_MAX = 600;
  const WINCH_X = 488;
  const RAMP = { x1: 548, y1: GROUND, x2: 690, y2: 312 };   // slipway: foot -> top
  const DECK_Y = 312;
  const DECK = { x1: 700, x2: 935 };
  const PULLEY = { x: 712, y: 236 };
  const WINCH_TIME = 3.2;          // seconds of winching for one log

  const COLORS = {
    red: { fill: '#e53935', name: 'rode' },
    blue: { fill: '#1e88e5', name: 'blauwe' },
    yellow: { fill: '#fdd835', name: 'gele' },
    green: { fill: '#43a047', name: 'groene' }
  };
  // The pile: bottom row left to right, then one on top.
  const LOGS = [
    { r: 32, color: 'red', x: 300, y: GROUND - 32 },
    { r: 28, color: 'blue', x: 364, y: GROUND - 28 },
    { r: 24, color: 'yellow', x: 418, y: GROUND - 24 },
    { r: 20, color: 'green', x: 333, y: GROUND - 74 }
  ];
  const SPOTS = [
    { x: 728, color: 'yellow', r: 24 },
    { x: 796, color: 'red', r: 32 },
    { x: 862, color: 'green', r: 20 },
    { x: 922, color: 'blue', r: 28 }
  ];

  // Unit normal pointing up-left, away from the slipway surface.
  const RDX = RAMP.x2 - RAMP.x1, RDY = RAMP.y2 - RAMP.y1, RLEN = Math.hypot(RDX, RDY);
  const NX = RDY / RLEN, NY = -RDX / RLEN;

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 488, facing: -1, walk: 0, moving: false };
    const logs = LOGS.map(function (l) { return { r: l.r, color: l.color, x: l.x, y: l.y, rot: 0, state: 'pile' }; });
    const spots = SPOTS.map(function (s) { return { x: s.x, color: s.color, r: s.r, filled: false }; });
    let phase = 'walk';              // walk | roll | hooked | deck | win
    let cur = null;                  // the log being handled
    let winch = 0, winchAngle = 0, t = 0, winT = 0, completed = false, placed = 0;
    let told = { start: false, hook: false, deck: false };

    // Position of a log along the slipway, k = 0 (foot) .. 1 (top of the deck).
    function rampPos(log, k) {
      const a = Math.min(1, k / 0.85);
      const bx = RAMP.x1 + RDX * a + NX * log.r, by = RAMP.y1 + RDY * a + NY * log.r;
      if (k <= 0.85) return { x: bx, y: by };
      const b = (k - 0.85) / 0.15;
      const top = { x: RAMP.x2 + NX * log.r, y: RAMP.y2 + NY * log.r };
      return { x: M.lerp(top.x, DECK.x1 + log.r * 0.4, b), y: M.lerp(top.y, DECK_Y - log.r, b) };
    }

    function topOfPile() {
      // the log on top must go first
      const pile = logs.filter(function (l) { return l.state === 'pile'; });
      if (!pile.length) return null;
      pile.sort(function (a, b) { return a.y - b.y; });
      const top = pile[0];
      if (top.y < GROUND - 60) return top;
      // otherwise the one nearest to the child
      pile.sort(function (a, b) { return Math.abs(a.x - p.x) - Math.abs(b.x - p.x); });
      return pile[0];
    }

    function nearPile() {
      return logs.some(function (l) { return l.state === 'pile' && Math.abs(l.x - p.x) < l.r + 50; });
    }
    function nearWinch() { return Math.abs(p.x - WINCH_X) < 50; }

    function update(dt) {
      t += dt;
      parts.update(dt);
      if (!told.start) {
        told.start = true;
        api.hint('Pak een stam van de stapel met ' + M.k('spatie', '✋') + ' en rol hem naar de helling.', 5);
      }
      const I = M.input;
      const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);

      if (phase === 'win') {
        winT += dt;
        if (Math.random() < dt * 6) parts.burst(100 + Math.random() * 760, 100 + Math.random() * 120, 12, ui.CONFETTI, { speed: 160 });
        if (winT > 2.5 && !completed) { completed = true; api.sound('win'); api.complete(); }
        return;
      }

      if (phase === 'deck') {
        // roll the log along the saw carriage
        p.moving = false;
        const ox = cur.x;
        cur.x = M.clamp(cur.x + dir * 160 * dt, DECK.x1 + cur.r * 0.4, DECK.x2);
        cur.rot += (cur.x - ox) / cur.r;
        if (I.pressed('action')) {
          let spot = null;
          spots.forEach(function (s) { if (Math.abs(s.x - cur.x) < 20) spot = s; });
          if (!spot) {
            api.hint('Rol de stam precies boven een plek en druk dan op ' + M.k('spatie', '✋') + '.', 3.5);
          } else if (spot.filled) {
            api.hint('Daar ligt al een stam. Zoek een lege plek!', 3);
          } else if (spot.color !== cur.color) {
            api.sound('oops');
            api.hint('Die past niet. Deze stam hoort op de ' + COLORS[cur.color].name + ' plek.', 3.5);
          } else {
            spot.filled = true;
            cur.x = spot.x;
            cur.y = DECK_Y - cur.r + 6;
            cur.state = 'placed';
            cur = null;
            placed++;
            api.sound('fix');
            parts.burst(spot.x, DECK_Y - 30, 16, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 170, life: 0.9, size: 7 });
            if (placed === logs.length) {
              phase = 'win';
              winT = 0;
              api.hint('Alle stammen liggen klaar. Nu kan het zagen beginnen!', 3);
            } else {
              phase = 'walk';
              api.hint('Precies goed! Haal de volgende stam.', 3);
            }
          }
        }
        return;
      }

      // walking (with or without a log)
      if (dir) p.facing = dir;
      p.moving = dir !== 0;
      let maxX = KID_MAX;
      if (phase === 'roll') maxX = Math.min(KID_MAX, RAMP.x1 - cur.r * 2 - 22);
      p.x = M.clamp(p.x + dir * SPEED * dt, KID_MIN, maxX);
      if (p.moving) p.walk += dt * 13;

      if (phase === 'roll') {
        // the log rolls in front of the child
        const tx = p.x + p.facing * (cur.r + 22);
        const ox = cur.x;
        cur.x = M.lerp(cur.x, M.clamp(tx, KID_MIN - 40, RAMP.x1 - cur.r), Math.min(1, dt * 12));
        cur.y = GROUND - cur.r;
        cur.rot += (cur.x - ox) / cur.r;
        if (cur.x >= RAMP.x1 - cur.r - 6) {
          phase = 'hooked';
          winch = 0;
          api.sound('click');
          api.hint('De stam hangt aan het touw. Ga naar de lier en houd ' + M.k('spatie', '✋') + ' ingedrukt.', 4.5);
        }
        if (I.pressed('action') && cur.x < RAMP.x1 - cur.r - 6) {
          api.hint('Rol de stam helemaal naar de helling: loop naar rechts ' + M.k('→', '▶') + '.', 3.5);
        }
        return;
      }

      if (phase === 'hooked') {
        if (nearWinch() && I.down('action')) {
          p.facing = 1;
          p.x = M.lerp(p.x, WINCH_X - 34, Math.min(1, dt * 10));
          winch = Math.min(1, winch + dt / WINCH_TIME);
          winchAngle += dt * 5;
          const pos = rampPos(cur, winch);
          cur.rot += (pos.x - cur.x) / cur.r * 0.5;
          cur.x = pos.x;
          cur.y = pos.y;
          if (Math.random() < dt * 4) api.sound('click');
          if (winch >= 1) {
            phase = 'deck';
            api.sound('pickup');
            if (!told.deck) {
              told.deck = true;
              api.hint('Boven! Rol de stam met ' + M.k('← →', '◀ ▶') + ' naar de plek met dezelfde kleur. Dan ' + M.k('spatie', '✋') + '.', 6);
            } else {
              api.hint('Zoek de ' + COLORS[cur.color].name + ' plek!', 3);
            }
          }
        } else if (I.pressed('action')) {
          api.hint('Loop naar de lier en houd ' + M.k('spatie', '✋') + ' ingedrukt.', 3);
        }
        return;
      }

      // phase walk: pick up the next log from the pile
      if (I.pressed('action')) {
        if (nearPile()) {
          cur = topOfPile();
          cur.state = 'roll';
          phase = 'roll';
          p.facing = 1;
          // a log from the top tumbles down first
          cur.y = GROUND - cur.r;
          api.sound('thud');
          if (!told.hook) {
            told.hook = true;
            api.hint('Rol de stam naar de helling: loop naar rechts ' + M.k('→', '▶') + '.', 3.5);
          }
        } else {
          api.hint('Loop naar de stapel stammen en druk op ' + M.k('spatie', '✋') + '.', 3);
        }
      }
    }

    // ---------- drawing ----------

    // A log seen from its end: a round slice with rings and a colour mark.
    function drawLogEnd(ctx, l) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      D.circle(ctx, 0, 0, l.r, '#7a5230');
      D.circle(ctx, 0, 0, l.r - 5, '#e8c48a');
      ctx.strokeStyle = '#b8894f';
      ctx.lineWidth = 2;
      for (let k = 0.3; k < 0.9; k += 0.25) { D.circle(ctx, 0, 0, (l.r - 5) * k); ctx.stroke(); }
      // paint mark at the edge so you can see it roll
      D.circle(ctx, 0, -(l.r - 12), Math.max(6, l.r * 0.28), COLORS[l.color].fill);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    function drawMill(ctx) {
      // sails turning slowly behind the roof
      ctx.save();
      ctx.translate(800, 64);
      ctx.scale(0.42, 0.42);
      D.drawSails(ctx, { angle: -t * 0.4, cloth: [0, 0, 0, 0] });
      ctx.restore();
      // mill wall behind the saw floor
      ctx.fillStyle = '#3f5e3d';
      ctx.fillRect(686, 96, 300, 220);
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let x = 696; x < 986; x += 16) { ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x, 316); ctx.stroke(); }
      ctx.beginPath();
      ctx.moveTo(670, 104);
      ctx.quadraticCurveTo(820, 30, 990, 60);
      ctx.lineTo(990, 104);
      ctx.closePath();
      D.fillStroke(ctx, '#2f3f2c', '#1a2618', 3);
      // big open door with the saw frame inside
      D.rr(ctx, 760, 150, 150, 162, 8);
      D.fillStroke(ctx, '#2b1d12', '#f5efe0', 3);
      const saw = Math.sin(t * 2) * 6;
      ctx.fillStyle = '#6d4520';
      ctx.fillRect(790, 158 + saw, 8, 150);
      ctx.fillRect(872, 158 + saw, 8, 150);
      ctx.fillRect(790, 158 + saw, 90, 10);
      ctx.strokeStyle = '#cfd8dc';
      ctx.lineWidth = 3;
      for (let x = 806; x <= 866; x += 15) { ctx.beginPath(); ctx.moveTo(x, 168 + saw); ctx.lineTo(x, 300 + saw); ctx.stroke(); }
      // pulley
      D.circle(ctx, PULLEY.x, PULLEY.y, 12, '#5e3e20');
      D.circle(ctx, PULLEY.x, PULLEY.y, 5, '#d9b04a');
    }

    function drawDeck(ctx) {
      // posts and stone base under the saw floor
      ctx.fillStyle = '#6d4c33';
      for (let x = 708; x < 970; x += 64) ctx.fillRect(x, DECK_Y, 14, GROUND - DECK_Y);
      ctx.fillStyle = '#9e9e9e';
      ctx.fillRect(686, GROUND - 26, 300, 30);
      // saw floor and the carriage (zaagslede) on it
      ctx.fillStyle = '#8a5a32';
      ctx.fillRect(680, DECK_Y, 300, 14);
      D.rr(ctx, 700, DECK_Y - 8, 252, 10, 4);
      D.fillStroke(ctx, '#b07a43', '#6d4520', 2);
      spots.forEach(function (s) {
        // V-shaped cradle with a colour block, as wide as its log
        ctx.beginPath();
        ctx.moveTo(s.x - s.r - 4, DECK_Y - 8);
        ctx.lineTo(s.x - s.r, DECK_Y - 26);
        ctx.lineTo(s.x, DECK_Y - 12);
        ctx.lineTo(s.x + s.r, DECK_Y - 26);
        ctx.lineTo(s.x + s.r + 4, DECK_Y - 8);
        ctx.closePath();
        D.fillStroke(ctx, COLORS[s.color].fill, '#5e3e20', 2);
        if (!s.filled) {
          ctx.save();
          ctx.globalAlpha = 0.35 + Math.sin(t * 4) * 0.12;
          ctx.setLineDash([6, 5]);
          ctx.strokeStyle = COLORS[s.color].fill;
          ctx.lineWidth = 3;
          D.circle(ctx, s.x, DECK_Y - s.r + 6, s.r);
          ctx.stroke();
          ctx.restore();
        }
      });
    }

    function drawRamp(ctx) {
      ctx.strokeStyle = '#7a5230';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(RAMP.x1, RAMP.y1 + 2); ctx.lineTo(RAMP.x2 + 4, RAMP.y2); ctx.stroke();
      ctx.strokeStyle = '#5e3e20';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(RAMP.x1 + 30, GROUND); ctx.lineTo(RAMP.x1 + 30, RAMP.y1 + RDY * 0.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(RAMP.x1 + 96, GROUND); ctx.lineTo(RAMP.x1 + 96, RAMP.y1 + RDY * 0.6); ctx.stroke();
      ui.text(ctx, 'Helling', RAMP.x1 + 40, GROUND + 30, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
    }

    function drawWinch(ctx) {
      const x = WINCH_X, y = GROUND;
      ctx.fillStyle = '#6d4520';
      ctx.fillRect(x - 30, y - 70, 8, 70);
      ctx.fillRect(x + 22, y - 70, 8, 70);
      ctx.fillRect(x - 36, y - 6, 72, 8);
      ctx.save();
      ctx.translate(x, y - 58);
      D.circle(ctx, 0, 0, 18, '#9a6b3f');
      ctx.strokeStyle = '#d8c39a';
      ctx.lineWidth = 3;
      for (let i = -12; i <= 12; i += 6) { ctx.beginPath(); ctx.moveTo(i, -16); ctx.lineTo(i, 16); ctx.stroke(); }
      ctx.rotate(winchAngle);
      ctx.strokeStyle = '#424242';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.lineTo(-14, -30); ctx.stroke();
      ctx.restore();
      ui.text(ctx, 'Lier', x, GROUND + 30, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });
    }

    function drawRope(ctx) {
      ctx.strokeStyle = '#c9a66b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(WINCH_X, GROUND - 76);
      ctx.lineTo(PULLEY.x, PULLEY.y - 12);
      if (cur && (phase === 'hooked')) {
        ctx.moveTo(PULLEY.x - 10, PULLEY.y + 6);
        ctx.lineTo(cur.x, cur.y);
      } else {
        ctx.moveTo(PULLEY.x - 10, PULLEY.y + 6);
        ctx.lineTo(RAMP.x2 - 20, RAMP.y2 + 20);
      }
      ctx.stroke();
      if (!(cur && phase === 'hooked')) {
        ctx.strokeStyle = '#616161';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(RAMP.x2 - 20, RAMP.y2 + 28, 7, -Math.PI / 2, Math.PI); ctx.stroke();
      }
    }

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
      ctx.moveTo(x - 14, by - 20); ctx.lineTo(x + 14, by - 20); ctx.lineTo(x + 14, by - 4);
      ctx.lineTo(x + 24, by - 4); ctx.lineTo(x, by + 18); ctx.lineTo(x - 24, by - 4); ctx.lineTo(x - 14, by - 4);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
    }

    function drawHud(ctx) {
      ui.panel(ctx, 90, 14, 300, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      logs.forEach(function (l, i) {
        const x = 130 + i * 52;
        ctx.save();
        if (l.state !== 'placed') ctx.globalAlpha = 0.35;
        D.circle(ctx, x, 47, 20, '#7a5230');
        D.circle(ctx, x, 47, 16, '#e8c48a');
        D.circle(ctx, x, 47, 8, COLORS[l.color].fill);
        ctx.restore();
        if (l.state === 'placed') D.icon(ctx, 'check', x + 14, 33, 22);
      });
      ui.text(ctx, placed + ' / 4', 350, 49, { size: 26, color: '#5a3a00' });
      if (phase === 'hooked' && winch > 0) {
        // winch progress
        ui.panel(ctx, 404, 14, 200, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
        ctx.fillStyle = '#dfe6ee';
        ctx.fillRect(424, 40, 160, 16);
        ctx.fillStyle = '#43a047';
        ctx.fillRect(424, 40, 160 * winch, 16);
        ui.text(ctx, 'Omhoog!', 504, 67, { size: 15, color: '#2e7d32' });
      }
    }

    function draw(ctx) {
      D.sky(ctx);
      D.sun(ctx, 120, 90, 32, t);
      D.cloud(ctx, 330 + Math.sin(t * 0.1) * 30, 80, 0.8);
      D.cloud(ctx, 560, 130, 0.6);
      D.hills(ctx, 40, 360, '#9bd77a', 12, 150);
      for (let x = 20; x < 300; x += 60) D.forestTree(ctx, x, 380, 0.35, (x / 60 | 0) % 2, false, t);
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 20, M.W, M.H);
      ctx.fillStyle = '#d9b77a';
      ctx.fillRect(0, GROUND - 6, M.W, 30);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 24, M.W, M.H);

      drawMill(ctx);
      drawDeck(ctx);
      drawRamp(ctx);
      drawWinch(ctx);
      drawRope(ctx);

      // logs: the pile, then placed ones, then the one being moved
      logs.forEach(function (l) { if (l.state !== 'roll') drawLogEnd(ctx, l); });
      if (cur) drawLogEnd(ctx, cur);

      // where to go next
      if (phase === 'walk' && !nearPile()) drawArrow(ctx, 360, GROUND - 150);
      if (phase === 'hooked' && !nearWinch()) drawArrow(ctx, WINCH_X, GROUND - 130);
      if (phase === 'deck') {
        const target = spots.filter(function (s) { return s.color === cur.color; })[0];
        if (Math.abs(target.x - cur.x) >= 20) {
          ctx.globalAlpha = 0.8;
          drawArrow(ctx, target.x, DECK_Y - 96);
          ctx.globalAlpha = 1;
        } else {
          drawPrompt(ctx, cur.x, DECK_Y - cur.r * 2 - 30);
        }
      }

      D.shadow(ctx, p.x, GROUND + 6, 24);
      D.kid(ctx, p.x, GROUND + 4, {
        character: api.character, facing: p.facing, t: t,
        moving: p.moving, walk: p.walk,
        pose: phase === 'win' ? 'cheer' : (phase === 'roll' ? 'reach' : ((phase === 'hooked' && nearWinch() && M.input.down('action')) || phase === 'deck' ? 'work' : null))
      });
      if (phase === 'walk' && nearPile()) drawPrompt(ctx, p.x, GROUND - 130 + Math.sin(t * 5) * 3);
      if (phase === 'hooked' && nearWinch() && !M.input.down('action')) drawPrompt(ctx, p.x, GROUND - 130 + Math.sin(t * 5) * 3);

      parts.draw(ctx);
      drawHud(ctx);
    }

    return {
      update: update, draw: draw,
      debug: {
        p: p, logs: logs, spots: spots,
        get phase() { return phase; }, get cur() { return cur; }, get placed() { return placed; }
      }
    };
  }

  M.registerLevel('zaag', 3, {
    title: 'Stammen klaarleggen',
    intro: [
      { icon: 'log', text: function () { return 'Pak een stam met ' + M.k('spatie', '✋') + ' en rol hem naar de helling.'; } },
      { icon: 'winch', text: function () { return 'Bij de lier: houd ' + M.k('spatie', '✋') + ' ingedrukt. Zo gaat de stam omhoog.'; } },
      { icon: 'check', text: 'Leg elke stam op de plek met dezelfde kleur.' }
    ],
    doneText: 'Alle stammen liggen klaar op de zaagslede!',
    create: create
  });
})(window.Molen);
