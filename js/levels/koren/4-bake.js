// Chapter 3, level 4: bake speculaas with the flour.
// 1. Collect flour, butter, sugar and spices and put them in the bowl.
// 2. Knead the dough: press left and right in turn.
// 3. Press the dough into the wooden board: pick a shape, three biscuits.
// 4. Bake: take them out when they are golden brown. Too early? Wait a bit.
//    Too late? A new tray, try again.
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;
  const SPEED = 230;
  const KID_MIN = 285, KID_MAX = 815;
  const TABLE_X = 566;
  const ITEMS = [
    { id: 'meel', name: 'het meel', x: 322, y: GROUND, icon: 'flourbag' },
    { id: 'boter', name: 'de boter', x: 430, y: GROUND - 92, icon: 'butter' },
    { id: 'suiker', name: 'de suiker', x: 700, y: GROUND - 132, icon: 'sugar' },
    { id: 'kruiden', name: 'de speculaaskruiden', x: 792, y: GROUND - 132, icon: 'spices' }
  ];
  const KNEADS = 14;
  const SHAPES = ['molen', 'poppetje', 'paard'];
  const COOKIES = 3;
  const BAKE_RATE = 0.16;
  const GOLD = [0.85, 1.3];
  const BURNT = 1.5;
  const PANEL = { x: 270, y: 196, w: 530, h: 300 };

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 380, facing: 1, walk: 0, moving: false };
    const items = ITEMS.map(function (it) { return Object.assign({ state: 'there' }, it); });
    let phase = 'collect';            // collect | knead | shape | bake | win
    let carry = null, inBowl = 0, t = 0, phaseT = 0, winT = 0, completed = false;
    let knead = 0, nextKey = 'left', squish = 0;
    let sel = 0, press = 0;
    const tray = [];                  // shapes on the baking tray
    let bake = 0, burntT = 0;
    let told = { start: false, knead: false, shape: false, bake: false, early: 0 };

    function nearItem() {
      let best = null;
      items.forEach(function (it) {
        if (it.state === 'there' && Math.abs(it.x - p.x) < 50 && (!best || Math.abs(it.x - p.x) < Math.abs(best.x - p.x))) best = it;
      });
      return best;
    }
    function nearTable() { return Math.abs(p.x - TABLE_X) < 60; }

    function setPhase(ph) {
      phase = ph;
      phaseT = 0;
    }

    function update(dt) {
      t += dt;
      phaseT += dt;
      parts.update(dt);
      if (squish > 0) squish -= dt;
      if (press > 0) press -= dt;
      if (!told.start) {
        told.start = true;
        api.hint('Verzamel alles voor het recept. Pak het met ' + M.k('spatie', '✋') + ' en doe het in de kom op tafel.', 5);
      }
      const I = M.input;

      if (phase === 'win') {
        winT += dt;
        if (Math.random() < dt * 6) parts.burst(100 + Math.random() * 760, 100 + Math.random() * 120, 12, ui.CONFETTI, { speed: 160 });
        if (winT > 3 && !completed) { completed = true; api.sound('win'); api.complete(); }
        return;
      }

      if (phase === 'knead') {
        if (!told.knead) {
          told.knead = true;
          api.hint('Kneed het deeg: druk om de beurt op ' + M.k('←', '◀') + ' en ' + M.k('→', '▶') + '.', 5);
        }
        const l = I.pressed('left'), r = I.pressed('right');
        if ((l && nextKey === 'left') || (r && nextKey === 'right')) {
          knead++;
          squish = 0.25;
          api.sound('click');
          nextKey = nextKey === 'left' ? 'right' : 'left';
          if (knead >= KNEADS) {
            api.sound('fix');
            parts.burst(PANEL.x + PANEL.w / 2, PANEL.y + 150, 16, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 170, life: 0.9, size: 7 });
            setPhase('shape');
          }
        } else if (l || r) {
          api.hint('Om de beurt! Nu ' + (nextKey === 'left' ? M.k('←', '◀') : M.k('→', '▶')) + '.', 2);
        }
        return;
      }

      if (phase === 'shape') {
        if (!told.shape) {
          told.shape = true;
          api.hint('Kies een vorm met ' + M.k('← →', '◀ ▶') + ' en druk het deeg in de plank met ' + M.k('spatie', '✋') + '.', 5);
        }
        if (press > 0) return;
        if (I.pressed('left')) { sel = (sel + SHAPES.length - 1) % SHAPES.length; api.sound('click'); }
        if (I.pressed('right')) { sel = (sel + 1) % SHAPES.length; api.sound('click'); }
        if (I.pressed('action')) {
          press = 0.6;
          tray.push(SHAPES[sel]);
          api.sound('thud');
        }
        if (tray.length >= COOKIES && press <= 0) setPhase('bake');
        return;
      }

      if (phase === 'bake') {
        if (!told.bake) {
          told.bake = true;
          api.hint('De koekjes zitten in de oven. Druk op ' + M.k('spatie', '✋') + ' als ze mooi bruin zijn!', 5);
        }
        if (burntT > 0) {
          burntT -= dt;
          if (burntT <= 0) bake = 0;
          return;
        }
        bake += BAKE_RATE * dt;
        if (bake >= BURNT) {
          burntT = 1.8;
          api.sound('oops');
          api.hint('Oei, te donker! Gelukkig is er nog deeg. We bakken een nieuwe plaat.', 4);
          return;
        }
        if (I.pressed('action')) {
          if (bake < GOLD[0]) {
            told.early++;
            api.hint(bake < 0.5 ? 'Ze zijn nog wit! Nog even wachten.' : 'Bijna! Nog een klein beetje wachten.', 2.5);
          } else {
            setPhase('win');
            winT = 0;
            api.sound('fix');
            api.hint('Mmm, precies goed! Heerlijke speculaas.', 3.5);
          }
        }
        return;
      }

      // collect phase: walk around the kitchen
      const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      if (dir) p.facing = dir;
      p.moving = dir !== 0;
      p.x = M.clamp(p.x + dir * SPEED * dt, KID_MIN, KID_MAX);
      if (p.moving) p.walk += dt * 13;
      if (!I.pressed('action')) return;
      const it = nearItem();
      if (carry && nearTable()) {
        carry.state = 'bowl';
        carry = null;
        inBowl++;
        api.sound('splash');
        parts.burst(TABLE_X, GROUND - 110, 12, ['#f5efe0', '#e9c48a', '#ffffff'], { shape: 'circle', speed: 100, life: 0.6, size: 6 });
        if (inBowl >= items.length) {
          api.sound('fix');
          api.hint('Alles zit in de kom!', 2.5);
          setPhase('knead');
        } else {
          api.hint('In de kom! Nog ' + (items.length - inBowl) + ' dingen.', 2.5);
        }
      } else if (!carry && it) {
        it.state = 'carry';
        carry = it;
        api.sound('pickup');
      } else if (carry && it) {
        api.hint('Breng eerst ' + carry.name + ' naar de kom.', 2.5);
      } else if (carry) {
        api.hint('Breng ' + carry.name + ' naar de kom op tafel.', 2.5);
      } else if (nearTable()) {
        api.hint('Zoek de dingen van het recept bovenin het scherm.', 3);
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

    function drawItem(ctx, it, x, y, s) {
      if (it.id === 'meel') D.grainSack(ctx, x, y, 0.9 * s, 'MEEL');
      else if (it.id === 'boter') D.butter(ctx, x, y, 1.1 * s);
      else if (it.id === 'suiker') D.sugar(ctx, x, y, 1.1 * s);
      else D.spices(ctx, x, y, 1.1 * s);
    }

    function drawKitchen(ctx) {
      ctx.fillStyle = '#f7e3c3';
      ctx.fillRect(0, 0, M.W, M.H);
      // tiles along the bottom of the wall
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 300, M.W, GROUND - 300);
      ctx.strokeStyle = '#7fb3d5';
      ctx.lineWidth = 2;
      for (let x = 0; x < M.W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, GROUND); ctx.stroke(); }
      for (let y = 300; y < GROUND; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(M.W, y); ctx.stroke(); }
      // window with a mill outside
      D.rr(ctx, 470, 120, 190, 130, 10);
      D.fillStroke(ctx, '#bfe3ff', '#8a5a32', 8);
      ctx.save();
      D.rr(ctx, 474, 124, 182, 122, 8);
      ctx.clip();
      ctx.fillStyle = '#7cc75a';
      ctx.fillRect(470, 220, 190, 40);
      D.cornmill(ctx, 600, 236, { scale: 0.22, angle: -t * 0.8, cloth: [1, 1, 1, 1] });
      ctx.restore();
      ctx.strokeStyle = '#8a5a32';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(565, 120); ctx.lineTo(565, 250); ctx.moveTo(470, 185); ctx.lineTo(660, 185); ctx.stroke();
      // oven in the back corner
      D.oven(ctx, 150, GROUND, phase === 'bake', t);
      // floor
      ctx.fillStyle = '#b07a43';
      ctx.fillRect(0, GROUND - 4, M.W, M.H);
      ctx.strokeStyle = 'rgba(90,50,20,0.3)';
      for (let x = 0; x < M.W; x += 80) { ctx.beginPath(); ctx.moveTo(x, GROUND - 4); ctx.lineTo(x - 30, M.H); ctx.stroke(); }
      // cupboard for the butter
      D.rr(ctx, 390, GROUND - 92, 80, 92, 6);
      D.fillStroke(ctx, '#7fb3d5', '#3d6f9e', 3);
      D.circle(ctx, 455, GROUND - 50, 4, '#3d6f9e');
      // shelf for sugar and spices
      ctx.fillStyle = '#8a5a32';
      ctx.fillRect(660, GROUND - 132, 180, 10);
      ctx.fillStyle = '#6d4520';
      ctx.fillRect(670, GROUND - 122, 8, 30);
      ctx.fillRect(822, GROUND - 122, 8, 30);
      // table with the bowl
      ctx.fillStyle = '#9a6b3f';
      ctx.fillRect(TABLE_X - 80, GROUND - 82, 160, 14);
      ctx.fillStyle = '#6d4520';
      ctx.fillRect(TABLE_X - 72, GROUND - 68, 10, 68);
      ctx.fillRect(TABLE_X + 62, GROUND - 68, 10, 68);
      D.bowl(ctx, TABLE_X, GROUND - 82, 0.8, inBowl / items.length);
    }

    function drawRecipe(ctx) {
      ui.panel(ctx, 90, 14, 300, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      items.forEach(function (it, i) {
        const x = 130 + i * 62;
        ctx.save();
        if (it.state !== 'bowl') ctx.globalAlpha = it.state === 'carry' ? 0.8 : 0.4;
        D.icon(ctx, it.icon, x, 47, 42);
        ctx.restore();
        if (it.state === 'bowl') D.icon(ctx, 'check', x + 16, 32, 22);
      });
    }

    function drawPanel(ctx) {
      ctx.fillStyle = 'rgba(40,25,10,0.35)';
      ctx.fillRect(0, 0, M.W, M.H);
      ui.panel(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, { radius: 24, fill: '#fff8ea', lineWidth: 5 });
      const cx = PANEL.x + PANEL.w / 2;
      if (phase === 'knead') {
        ui.text(ctx, 'Kneden', cx, PANEL.y + 30, { size: 28, color: '#8a5a32' });
        D.bowl(ctx, cx, PANEL.y + 210, 1.5, 0);
        // dough ball that squishes to the side of the last press
        const side = nextKey === 'left' ? 1 : -1; // last press was the other key
        const sq = squish > 0 ? squish / 0.25 : 0;
        D.ellipse(ctx, cx + side * sq * 12, PANEL.y + 150, 62 + sq * 18, 40 - sq * 10, '#e9c48a');
        ctx.strokeStyle = '#c99a5a';
        ctx.lineWidth = 3;
        ctx.stroke();
        // the two keys, the next one glowing
        [['left', -1], ['right', 1]].forEach(function (k) {
          const kx = cx + k[1] * 190, ky = PANEL.y + 150;
          const on = nextKey === k[0];
          if (on) D.circle(ctx, kx, ky, 40 + Math.sin(t * 8) * 4, 'rgba(255,213,46,0.6)');
          D.keycap(ctx, kx, ky, k[1] < 0 ? M.k('←', '◀') : M.k('→', '▶'), 52);
        });
        // progress
        ctx.fillStyle = '#efe2c8';
        ctx.fillRect(cx - 150, PANEL.y + 250, 300, 18);
        ctx.fillStyle = '#c68642';
        ctx.fillRect(cx - 150, PANEL.y + 250, 300 * knead / KNEADS, 18);
        ctx.strokeStyle = '#8a5a32';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 150, PANEL.y + 250, 300, 18);
      } else if (phase === 'shape') {
        ui.text(ctx, 'Speculaasplank', cx, PANEL.y + 30, { size: 28, color: '#8a5a32' });
        D.speculaasBoard(ctx, cx, PANEL.y + 120, SHAPES, sel, t);
        // the hands pressing dough into the chosen shape
        if (press > 0) {
          const k = Math.sin((0.6 - press) / 0.6 * Math.PI);
          D.ellipse(ctx, cx - 96 + sel * 96, PANEL.y + 120 - 30 * (1 - k), 34, 26, 'rgba(233,196,138,0.95)');
        } else {
          const bob = Math.sin(t * 5) * 4;
          ctx.fillStyle = '#ff9800';
          ctx.beginPath();
          const ax = cx - 96 + sel * 96;
          ctx.moveTo(ax - 12, PANEL.y + 50 + bob); ctx.lineTo(ax + 12, PANEL.y + 50 + bob); ctx.lineTo(ax, PANEL.y + 64 + bob);
          ctx.fill();
        }
        // baking tray
        D.rr(ctx, cx - 150, PANEL.y + 200, 300, 86, 10);
        D.fillStroke(ctx, '#b0bec5', '#607d8b', 3);
        for (let i = 0; i < COOKIES; i++) {
          const x = cx - 96 + i * 96;
          if (tray[i]) D.speculaas(ctx, x, PANEL.y + 243, 0.95, tray[i], 0);
          else {
            ctx.save();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = '#78909c';
            ctx.lineWidth = 2;
            D.rr(ctx, x - 24, PANEL.y + 213, 48, 60, 8);
            ctx.stroke();
            ctx.restore();
          }
        }
      } else {
        // bake or win
        ui.text(ctx, phase === 'win' ? 'Klaar!' : 'In de oven', cx, PANEL.y + 30, { size: 28, color: '#8a5a32' });
        const b = burntT > 0 ? BURNT : bake;
        if (phase === 'bake') {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, PANEL.y + 180, 120, Math.PI, 0);
          ctx.lineTo(cx + 120, PANEL.y + 210);
          ctx.lineTo(cx - 120, PANEL.y + 210);
          ctx.closePath();
          ctx.fillStyle = 'rgba(255,140,40,' + (0.75 + Math.sin(t * 12) * 0.08) + ')';
          ctx.fill();
          ctx.strokeStyle = '#4a2f19';
          ctx.lineWidth = 6;
          ctx.stroke();
          ctx.clip();
          tray.forEach(function (sh, i) { D.speculaas(ctx, cx - 80 + i * 80, PANEL.y + 160, 0.9, sh, b); });
          if (burntT > 0) {
            for (let i = 0; i < 3; i++) D.circle(ctx, cx - 60 + i * 60, PANEL.y + 100 - ((t * 40 + i * 20) % 50), 14, 'rgba(80,80,80,0.5)');
          }
          ctx.restore();
          // colour bar: light -> golden -> dark
          const bx = cx - 170, bw = 340, by = PANEL.y + 236;
          const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
          g.addColorStop(0, '#efd2a0');
          g.addColorStop(GOLD[0] / BURNT, '#d59a52');
          g.addColorStop(GOLD[1] / BURNT, '#b5733a');
          g.addColorStop(1, '#3e2312');
          ctx.fillStyle = g;
          ctx.fillRect(bx, by, bw, 22);
          ctx.strokeStyle = '#43a047';
          ctx.lineWidth = 4;
          ctx.strokeRect(bx + bw * GOLD[0] / BURNT, by - 3, bw * (GOLD[1] - GOLD[0]) / BURNT, 28);
          ctx.strokeStyle = '#5a3a00';
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, bw, 22);
          const mx = bx + bw * Math.min(1, b / BURNT);
          ctx.fillStyle = '#2c3e75';
          ctx.beginPath(); ctx.moveTo(mx, by - 2); ctx.lineTo(mx - 9, by - 14); ctx.lineTo(mx + 9, by - 14); ctx.fill();
          ui.text(ctx, 'Mooi bruin', bx + bw * (GOLD[0] + GOLD[1]) / 2 / BURNT, by + 42, { size: 16, color: '#2e7d32' });
          if (b >= GOLD[0] && b < GOLD[1] && burntT <= 0) drawPrompt(ctx, cx + 200, PANEL.y + 120);
        } else {
          // a plate of golden speculaas
          D.ellipse(ctx, cx, PANEL.y + 200, 170, 40, '#ffffff');
          ctx.strokeStyle = '#7fb3d5';
          ctx.lineWidth = 4;
          ctx.stroke();
          tray.forEach(function (sh, i) {
            const hop = Math.abs(Math.sin(winT * 4 + i)) * 10;
            D.speculaas(ctx, cx - 90 + i * 90, PANEL.y + 160 - hop, 1.2, sh, 1);
          });
        }
      }
    }

    function draw(ctx) {
      drawKitchen(ctx);
      items.forEach(function (it) { if (it.state === 'there') drawItem(ctx, it, it.x, it.y, 1); });
      D.shadow(ctx, p.x, GROUND + 6, 24);
      D.kid(ctx, p.x, GROUND + 4, {
        character: api.character, facing: p.facing, t: t, scale: 0.92,
        moving: p.moving && phase === 'collect', walk: p.walk,
        pose: phase === 'win' ? 'cheer' : (carry ? 'cheer' : null)
      });
      if (carry) drawItem(ctx, carry, p.x, GROUND - 88, 0.9);
      if (phase === 'collect') {
        const it = nearItem();
        if ((carry && nearTable()) || (!carry && it)) drawPrompt(ctx, p.x, GROUND - 150 + Math.sin(t * 5) * 3);
        // arrow above the table when carrying
        if (carry && !nearTable()) {
          const by = GROUND - 200 + Math.sin(t * 5) * 8;
          ctx.fillStyle = '#ff9800';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(TABLE_X - 16, by - 22); ctx.lineTo(TABLE_X + 16, by - 22); ctx.lineTo(TABLE_X + 16, by - 4);
          ctx.lineTo(TABLE_X + 28, by - 4); ctx.lineTo(TABLE_X, by + 20); ctx.lineTo(TABLE_X - 28, by - 4); ctx.lineTo(TABLE_X - 16, by - 4);
          ctx.closePath();
          ctx.stroke();
          ctx.fill();
        }
      } else {
        drawPanel(ctx);
      }
      parts.draw(ctx);
      drawRecipe(ctx);
    }

    return {
      update: update, draw: draw,
      debug: {
        p: p, items: items, tray: tray,
        get phase() { return phase; }, get bake() { return bake; }, set bake(v) { bake = v; },
        get knead() { return knead; }, get carry() { return carry; }
      }
    };
  }

  M.registerLevel('koren', 4, {
    title: 'Speculaas bakken',
    intro: [
      { icon: 'bowl', text: 'Doe alles van het recept in de kom.' },
      { keys: function () { return M.k(['←', '→'], ['◀', '▶']); }, text: 'Kneed het deeg: om de beurt links en rechts.' },
      { icon: 'oven', text: function () { return 'Druk vormpjes en bak ze. Mooi bruin? Druk op ' + M.k('spatie', '✋') + '!'; } }
    ],
    doneText: 'Heerlijke speculaas, gebakken van je eigen meel!',
    create: create
  });
})(window.Molen);
