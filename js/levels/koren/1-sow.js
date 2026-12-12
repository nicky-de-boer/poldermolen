// Chapter 3, level 1: sow the wheat.
// Sow seeds on five plots, fill the watering can at the pump and water every
// plot. Crows come to eat the seeds: walk towards them to chase them away.
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;
  const SPEED = 230;
  const KID_MIN = 290, KID_MAX = 805;
  const PUMP_X = 300;
  const PLOT_Y = GROUND - 30;
  const PLOT_W = 84;
  const PLOTS = [390, 490, 590, 690, 790];
  const CAN_SIZE = 3;               // waterings per full can
  const EAT_TIME = 5;               // seconds before a crow eats the seeds
  const SCARE = 85;

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 330, facing: 1, walk: 0, moving: false, act: 0, actKind: null };
    const plots = PLOTS.map(function (x) { return { x: x, state: 'empty', grow: 0 }; });
    const crows = [];
    let water = 0, t = 0, winT = 0, phase = 'play', completed = false, spawnT = 4, ripe = 0;
    let told = { start: false, water: false, crow: false, empty: false };

    function nearPlot() {
      let best = null;
      plots.forEach(function (pl) {
        if (Math.abs(pl.x - p.x) < PLOT_W / 2 + 6 && (!best || Math.abs(pl.x - p.x) < Math.abs(best.x - p.x))) best = pl;
      });
      return best;
    }
    function nearPump() { return Math.abs(p.x - PUMP_X) < 50; }
    function allWatered() { return plots.every(function (pl) { return pl.state === 'watered'; }); }

    function spawnCrow() {
      const free = plots.filter(function (pl) {
        return pl.state === 'sown' && !crows.some(function (c) { return c.plot === pl; }) && Math.abs(pl.x - p.x) > 160;
      });
      if (!free.length) return;
      const pl = free[Math.floor(Math.random() * free.length)];
      crows.push({ plot: pl, x: M.W + 40, y: 120, sx: M.W + 40, sy: 120, k: 0, state: 'in', eat: 0, facing: -1 });
      api.sound('cluck');
      if (!told.crow) {
        told.crow = true;
        api.hint('Een kraai wil de zaadjes opeten! Loop ernaartoe om hem weg te jagen.', 4.5);
      }
    }

    function update(dt) {
      t += dt;
      parts.update(dt);
      if (!told.start) {
        told.start = true;
        api.hint('Loop naar een akker en druk op ' + M.k('spatie', '✋') + ' om te zaaien.', 4.5);
      }

      plots.forEach(function (pl) { if (pl.state === 'watered') pl.grow = Math.min(0.35, pl.grow + dt * 0.25); });

      // crows fly in, peck, and fly away when the child comes near
      for (let i = crows.length - 1; i >= 0; i--) {
        const c = crows[i];
        if (c.state === 'in') {
          c.k = Math.min(1, c.k + dt / 1.6);
          c.x = M.lerp(c.sx, c.plot.x + 10, c.k);
          c.y = M.lerp(c.sy, PLOT_Y + 8, c.k) - Math.sin(c.k * Math.PI) * 60;
          if (c.k >= 1) c.state = 'eat';
        } else if (c.state === 'eat') {
          c.eat += dt;
          if (c.plot.state !== 'sown') c.state = 'out';
          if (c.eat >= EAT_TIME) {
            c.plot.state = 'empty';
            c.state = 'out';
            api.sound('oops');
            api.hint('Oei, de kraai heeft de zaadjes opgegeten. Zaai nog een keer!', 4);
          }
        } else {
          c.y -= 220 * dt;
          c.x += 260 * dt * c.facing * -1;
          if (c.y < -60) crows.splice(i, 1);
          continue;
        }
        if (Math.abs(p.x - c.x) < SCARE && c.state !== 'out') {
          c.state = 'out';
          c.facing = p.x < c.x ? -1 : 1;
          api.sound('cluck');
          parts.burst(c.x, c.y - 14, 6, ['#2b2b38', '#44445a'], { speed: 120, life: 0.6, size: 5 });
          api.hint('Ksst! Weg jij!', 1.5);
        }
      }

      if (phase === 'grow') {
        winT += dt;
        plots.forEach(function (pl) { pl.grow = Math.min(1, 0.35 + winT / 3); });
        ripe = M.clamp((winT - 2) / 1.5, 0, 1);
        if (winT > 2 && Math.random() < dt * 6) parts.burst(100 + Math.random() * 760, 100 + Math.random() * 120, 12, ui.CONFETTI, { speed: 160 });
        if (winT > 4.5 && !completed) { completed = true; api.sound('win'); api.complete(); }
        return;
      }

      // new crows while there are sown plots
      if (plots.some(function (pl) { return pl.state === 'sown'; })) {
        spawnT -= dt;
        if (spawnT <= 0) {
          spawnT = 4 + Math.random() * 3;
          if (crows.filter(function (c) { return c.state !== 'out'; }).length < 2) spawnCrow();
        }
      }

      if (p.act > 0) { p.act -= dt; return; }

      const I = M.input;
      const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      if (dir) p.facing = dir;
      p.moving = dir !== 0;
      p.x = M.clamp(p.x + dir * SPEED * dt, KID_MIN, KID_MAX);
      if (p.moving) p.walk += dt * 13;

      if (!I.pressed('action')) return;
      const pl = nearPlot();
      if (nearPump()) {
        if (water < CAN_SIZE) {
          water = CAN_SIZE;
          p.act = 0.5;
          p.actKind = 'pump';
          api.sound('splash');
          parts.burst(PUMP_X + 32, GROUND - 60, 12, ['#62a9e6', '#3d86c9', '#ffffff'], { shape: 'circle', speed: 100, life: 0.6 });
          api.hint('De gieter is vol water!', 2);
        } else {
          api.hint('De gieter is al vol.', 2);
        }
      } else if (pl && pl.state === 'empty') {
        pl.state = 'sown';
        p.act = 0.45;
        p.actKind = 'sow';
        p.facing = 1;
        api.sound('pickup');
        parts.burst(pl.x, PLOT_Y, 14, ['#e8c15a', '#c99522'], { shape: 'circle', speed: 120, up: 160, life: 0.7, size: 5 });
        if (!told.water) {
          told.water = true;
          api.hint('Gezaaid! Haal nu water bij de pomp en geef de zaadjes water.', 4.5);
        }
      } else if (pl && pl.state === 'sown') {
        if (water > 0) {
          water--;
          pl.state = 'watered';
          p.act = 0.6;
          p.actKind = 'water';
          api.sound('splash');
          parts.burst(pl.x, PLOT_Y - 30, 16, ['#62a9e6', '#3d86c9', '#ffffff'], { shape: 'circle', speed: 80, up: 0, life: 0.7, size: 5 });
          if (allWatered()) {
            phase = 'grow';
            winT = 0;
            api.sound('fix');
            api.hint('Alle akkers zijn gezaaid en hebben water. Kijk eens hoe het graan groeit!', 4);
          } else if (water === 0 && !told.empty) {
            told.empty = true;
            api.hint('De gieter is leeg. Vul hem weer bij de pomp.', 3.5);
          }
        } else {
          api.hint('Je gieter is leeg. Vul hem bij de pomp!', 3);
        }
      } else if (pl && pl.state === 'watered') {
        api.hint('Deze akker is al klaar. Ga naar een andere!', 2.5);
      } else {
        api.hint('Loop naar een akker of naar de pomp.', 2.5);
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

    function drawHud(ctx) {
      ui.panel(ctx, 90, 14, 360, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      plots.forEach(function (pl, i) {
        const x = 128 + i * 50;
        D.circle(ctx, x, 47, 20, pl.state === 'empty' ? '#e0d6c4' : '#8a5d36');
        if (pl.state === 'sown') D.icon(ctx, 'seed', x, 47, 26);
        if (pl.state === 'watered') {
          ctx.save();
          ctx.beginPath();
          ctx.arc(x, 47, 20, 0, Math.PI * 2);
          ctx.clip();
          D.wheatPlants(ctx, x, 62, 34, 0.2, 0, t);
          ctx.restore();
          D.icon(ctx, 'check', x + 14, 33, 20);
        }
      });
      // watering can with drops
      D.icon(ctx, 'can', 392, 47, 38);
      for (let i = 0; i < CAN_SIZE; i++) {
        D.circle(ctx, 420 + (i % 2) * 0, 30 + i * 14, 5, i < water ? '#1e88e5' : '#cfd8dc');
      }
    }

    function draw(ctx) {
      D.sky(ctx);
      D.sun(ctx, 860, 90, 34, t);
      for (let i = 0; i < 4; i++) D.cloud(ctx, ((i * 280 + t * 10) % 1200) - 150, 80 + (i % 2) * 40, 0.7);
      D.hills(ctx, 20, 340, '#9bd77a', 12, 150);
      D.cornmill(ctx, 640, 372, { scale: 0.32, angle: -t * 0.8, cloth: [1, 1, 1, 1] });
      D.farm(ctx, 120, GROUND - 22);
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 40, M.W, M.H);
      ctx.fillStyle = '#d9b77a';
      ctx.fillRect(0, GROUND - 4, M.W, 28);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 24, M.W, M.H);
      D.fence(ctx, 340, 840, GROUND - 40);

      D.waterPump(ctx, PUMP_X, GROUND + 4, t);
      ui.text(ctx, 'Pomp', PUMP_X, GROUND + 30, { size: 18, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 4 });

      plots.forEach(function (pl) {
        D.plot(ctx, pl.x, PLOT_Y, PLOT_W, pl.state === 'watered');
        if (pl.state === 'sown') D.seeds(ctx, pl.x, PLOT_Y, PLOT_W);
        if (pl.state === 'watered') D.wheatPlants(ctx, pl.x, PLOT_Y + 8, PLOT_W, pl.grow, ripe, t);
      });

      crows.forEach(function (c) {
        D.crow(ctx, c.x, c.y, c.facing, t, c.state === 'eat' ? 'peck' : 'fly');
        if (c.state === 'eat') {
          // how long until the seeds are gone
          const f = 1 - c.eat / EAT_TIME;
          ctx.strokeStyle = 'rgba(255,255,255,0.8)';
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(c.x, c.y - 50, 12, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = f > 0.4 ? '#ff9800' : '#e53935';
          ctx.beginPath(); ctx.arc(c.x, c.y - 50, 12, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
        }
      });

      D.shadow(ctx, p.x, GROUND + 6, 24);
      const working = p.act > 0;
      D.kid(ctx, p.x, GROUND + 4, {
        character: api.character, facing: p.facing, t: t, scale: 0.92,
        moving: p.moving && !working, walk: p.walk,
        pose: phase === 'grow' ? 'cheer' : (working ? (p.actKind === 'water' ? 'reach' : 'work') : null)
      });
      if (water > 0 && phase !== 'grow') {
        ctx.save();
        ctx.translate(p.x + p.facing * 26, GROUND - 46);
        if (p.act > 0 && p.actKind === 'water') ctx.rotate(p.facing * 0.6);
        ctx.scale(p.facing, 1);
        D.icon(ctx, 'can', 0, 0, 34);
        ctx.restore();
      }

      if (phase === 'play' && p.act <= 0) {
        const pl = nearPlot();
        if (nearPump() ? water < CAN_SIZE : (pl && (pl.state === 'empty' || (pl.state === 'sown' && water > 0)))) {
          drawPrompt(ctx, p.x, GROUND - 140 + Math.sin(t * 5) * 3);
        }
      }
      parts.draw(ctx);
      drawHud(ctx);
    }

    return {
      update: update, draw: draw,
      debug: {
        p: p, plots: plots, crows: crows,
        get water() { return water; }, get phase() { return phase; }
      }
    };
  }

  M.registerLevel('koren', 1, {
    title: 'Zaaien',
    intro: [
      { icon: 'seed', text: function () { return 'Zaai op alle vijf de akkers: loop erheen en druk op ' + M.k('spatie', '✋') + '.'; } },
      { icon: 'can', text: 'Vul de gieter bij de pomp en geef de zaadjes water.' },
      { icon: 'crow', text: 'Een kraai? Loop ernaartoe en jaag hem weg!' }
    ],
    doneText: 'Het graan groeit! Straks is het tijd om te oogsten.',
    create: create
  });
})(window.Molen);
