// Chapter 2, level 1: walk to the forest and cut trees.
// Side-scrolling: pick up the axe, jump over puddles, branches and hedgehogs,
// and chop the 4 trees with a red ribbon (press action a few times).
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;
  const WORLD = 3800;
  const SPEED = 230, JUMP = 640, GRAVITY = 1700;
  const HITS = 4;              // chops per tree
  const FOREST_X = 1700;

  const PUDDLES = [{ x: 640, w: 90 }, { x: 1560, w: 100 }, { x: 3080, w: 90 }];
  const BRANCHES = [{ x: 1350, w: 64 }, { x: 2600, w: 64 }];
  const HEDGEHOGS = [{ min: 900, max: 1120 }, { min: 2080, max: 2330 }, { min: 3250, max: 3370 }];
  const RIBBON_TREES = [1950, 2460, 2950, 3480];
  const PLAIN_TREES = [1800, 2210, 2730, 3200, 3660];
  const AXE_X = 430;

  function create(api) {
    const parts = new ui.Particles();
    const p = { x: 300, y: GROUND, vy: 0, onGround: true, facing: 1, walk: 0, moving: false, state: 'play', timer: 0, invuln: 0, respawnX: 300 };
    const hogs = HEDGEHOGS.map(function (h, i) { return { min: h.min, max: h.max, x: (h.min + h.max) / 2, dir: i % 2 ? -1 : 1, t: i }; });
    const trees = RIBBON_TREES.map(function (x, i) { return { x: x, ribbon: true, hits: 0, fall: -1, dir: 1, kind: i % 2, shake: 0 }; })
      .concat(PLAIN_TREES.map(function (x, i) { return { x: x, ribbon: false, kind: (i + 1) % 2 }; }));
    let hasAxe = false, cut = 0, cam = 0, t = 0, winT = 0, completed = false;
    let told = { ribbon: false, plain: 0 };
    const mistakes = { puddle: 0, hog: 0, branch: 0 };

    function jumpHint() { return M.k('Spring met ↑!', 'Spring met ▲!'); }

    function oops(kind, ob) {
      p.state = 'oops';
      p.timer = 1.1;
      p.vy = 0;
      mistakes[kind]++;
      if (kind === 'puddle') {
        api.sound('splash');
        parts.burst(p.x, GROUND, 16, ['#62a9e6', '#3d86c9', '#ffffff'], { shape: 'circle', speed: 200, life: 0.8 });
        api.hint('Oei, natte voeten! ' + jumpHint(), 3.5);
        p.respawnX = p.facing > 0 ? ob.x - 110 : ob.x + ob.w + 110;
      } else if (kind === 'branch') {
        api.sound('oops');
        api.hint('Struikel niet over de tak! ' + jumpHint(), 3.5);
        p.respawnX = p.facing > 0 ? ob.x - 110 : ob.x + ob.w + 110;
      } else {
        api.sound('oops');
        api.hint('Au, prikkels! Spring over de egel heen.', 3.5);
        p.respawnX = p.facing > 0 ? ob.min - 130 : ob.max + 130;
      }
    }

    function nearTree() {
      let best = null;
      trees.forEach(function (tr) {
        if (tr.fall >= 0) return;
        if (Math.abs(p.x - tr.x) < 58 && (!best || Math.abs(p.x - tr.x) < Math.abs(p.x - best.x))) best = tr;
      });
      return best;
    }

    function chop(tr) {
      if (!hasAxe) { api.hint('Je hebt eerst een bijl nodig. Die ligt bij de zaagmolen!', 3.5); return; }
      p.state = 'chop';
      p.timer = 0.32;
      p.facing = tr.x >= p.x ? 1 : -1;
      tr.hits++;
      tr.shake = 0.3;
      api.sound('chop');
      parts.burst(tr.x - p.facing * 14, GROUND - 40, 8, ['#f2d39b', '#c58b4f', '#e8c48a'], { speed: 150, life: 0.6, size: 6 });
      if (tr.hits >= HITS) {
        tr.fall = 0;
        tr.dir = p.facing;
        api.sound('timber');
        api.hint(cut === 0 ? 'Hout! Pas op, de boom valt om!' : 'Hout!', 2);
      }
    }

    function update(dt) {
      t += dt;
      parts.update(dt);

      hogs.forEach(function (h) {
        h.t += dt;
        h.x += h.dir * 35 * dt;
        if (h.x > h.max) { h.x = h.max; h.dir = -1; }
        if (h.x < h.min) { h.x = h.min; h.dir = 1; }
      });

      trees.forEach(function (tr) {
        if (tr.shake > 0) tr.shake -= dt;
        if (tr.fall >= 0 && tr.fall < 1) {
          tr.fall = Math.min(1, tr.fall + dt / 1.1);
          if (tr.fall >= 1) {
            cut++;
            parts.burst(tr.x + tr.dir * 120, GROUND - 20, 18, ['#8bc34a', '#c58b4f', '#e0c48f'], { speed: 220, life: 0.9, size: 7 });
            api.sound('fix');
            if (cut < RIBBON_TREES.length) api.hint('Nog ' + (RIBBON_TREES.length - cut) + ' bomen met een rood lint.', 3);
            else {
              p.state = 'win';
              winT = 0;
              api.hint('Alle vier de bomen zijn gekapt!', 3);
            }
          }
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
      } else if (p.state === 'chop') {
        p.timer -= dt;
        if (p.timer <= 0) p.state = 'play';
      } else if (p.state === 'win') {
        winT += dt;
        if (Math.random() < dt * 6) {
          parts.burst(cam + 100 + Math.random() * 760, 100 + Math.random() * 120, 12, ui.CONFETTI, { speed: 160 });
        }
        if (winT > 2.2 && !completed) { completed = true; api.sound('win'); api.complete(); }
      } else {
        playUpdate(dt);
      }
      cam = M.clamp(p.x - 360, 0, WORLD - M.W);
    }

    function playUpdate(dt) {
      const I = M.input;
      const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
      if (dir) p.facing = dir;
      p.moving = dir !== 0;
      p.x = M.clamp(p.x + dir * SPEED * dt, 40, WORLD - 40);
      const tree = p.onGround ? nearTree() : null;

      if (I.pressed('action') && tree) {
        if (tree.ribbon) chop(tree);
        else {
          told.plain++;
          api.hint('Deze boom heeft geen rood lint. Die laten we lekker staan!', 3);
        }
      } else if ((I.pressed('up') || I.pressed('action')) && p.onGround) {
        p.vy = -JUMP;
        p.onGround = false;
        api.sound('jump');
      }
      p.vy += GRAVITY * dt;
      p.y += p.vy * dt;
      if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; p.onGround = true; }
      if (p.moving && p.onGround) p.walk += dt * 13;
      if (p.invuln > 0) p.invuln -= dt;

      if (!hasAxe && Math.abs(p.x - AXE_X) < 42) {
        hasAxe = true;
        api.sound('pickup');
        parts.burst(AXE_X, GROUND - 60, 14, ['#ffd52e', '#fff36b', '#ffffff'], { shape: 'star', speed: 170, life: 0.9, size: 7 });
        api.hint('Je hebt de bijl! Op naar het bos.', 3);
      }
      if (tree && tree.ribbon && !told.ribbon && hasAxe) {
        told.ribbon = true;
        api.hint('Een boom met een rood lint! Druk een paar keer op ' + M.k('spatie', '✋') + ' om te hakken.', 4.5);
      }

      if (p.invuln <= 0) {
        for (let i = 0; i < PUDDLES.length; i++) {
          const pd = PUDDLES[i];
          if (p.onGround && p.x > pd.x + 14 && p.x < pd.x + pd.w - 14) { oops('puddle', pd); return; }
        }
        for (let i = 0; i < BRANCHES.length; i++) {
          const b = BRANCHES[i];
          if (p.x > b.x + 8 && p.x < b.x + b.w - 8 && p.y > GROUND - 20) { oops('branch', b); return; }
        }
        for (let i = 0; i < hogs.length; i++) {
          const h = hogs[i];
          if (Math.abs(p.x - h.x) < 26 && p.y > GROUND - 26) { oops('hog', h); return; }
        }
      }
    }

    // ---------- drawing ----------

    function visible(x, w) { return x + w > cam - 60 && x < cam + M.W + 60; }

    function drawBackground(ctx) {
      D.sky(ctx);
      D.sun(ctx, 820 - cam * 0.02, 90, 34, t);
      for (let i = 0; i < 7; i++) {
        const cx = ((i * 560 - cam * 0.15 + t * 8) % 4000 + 4000) % 4000 - 200;
        if (cx < M.W + 50) D.cloud(ctx, cx, 70 + (i % 3) * 36, 0.6 + (i % 2) * 0.3);
      }
      D.hills(ctx, cam * 0.25, 330, '#9bd77a', 12, 150);
      // far forest on the hills
      for (let i = 0; i < 40; i++) {
        const fx = i * 70 + 900 - cam * 0.35;
        if (fx > -60 && fx < M.W + 60) D.forestTree(ctx, fx, 360, 0.32, i % 2, false, t);
      }
      D.hills(ctx, cam * 0.45 + 100, 380, '#7cc75a', 8, 220);
    }

    function drawGround(ctx) {
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 22, M.W, M.H);
      // forest floor is darker
      const fx = FOREST_X - 100 - cam;
      if (fx < M.W) {
        ctx.fillStyle = '#4f9a3c';
        ctx.fillRect(Math.max(0, fx), GROUND - 22, M.W, M.H);
      }
      ctx.fillStyle = '#d9b77a';
      ctx.fillRect(0, GROUND - 10, M.W, 44);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 34, M.W, M.H);
    }

    function drawTree(ctx, tr) {
      if (tr.fall < 0) {
        const sh = tr.shake > 0 ? Math.sin(t * 60) * 3 : 0;
        D.forestTree(ctx, tr.x + sh, GROUND - 14, 1, tr.kind, tr.ribbon, t);
        if (tr.ribbon) D.notch(ctx, tr.x + sh, GROUND - 14, 1, tr.hits / HITS);
        return;
      }
      D.stump(ctx, tr.x, GROUND - 12, 1);
      const e = tr.fall * tr.fall;
      ctx.save();
      ctx.translate(tr.x, GROUND - 30);
      ctx.rotate(tr.dir * e * Math.PI / 2 * 0.96);
      ctx.translate(-tr.x, -(GROUND - 30));
      if (tr.fall >= 1) {
        // fallen tree: show it as a log behind the path
        ctx.restore();
        D.log(ctx, tr.x + tr.dir * 110, GROUND - 16, 190, 15);
        return;
      }
      D.forestTree(ctx, tr.x, GROUND - 30, 1, tr.kind, false, t);
      ctx.restore();
    }

    function drawHud(ctx) {
      ui.panel(ctx, 90, 14, 250, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      ctx.save();
      if (!hasAxe) ctx.globalAlpha = 0.3;
      D.icon(ctx, 'axe', 128, 47, 46);
      ctx.restore();
      if (!hasAxe) ui.text(ctx, '?', 128, 49, { size: 28, color: '#8a6d1e' });
      D.icon(ctx, 'log', 190, 47, 46);
      ui.text(ctx, cut + ' / ' + RIBBON_TREES.length, 268, 49, { size: 28, color: '#5a3a00' });
      // progress track with the ribbon trees
      const x1 = 380, x2 = 830, y = 47;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
      trees.forEach(function (tr) {
        if (!tr.ribbon) return;
        const tx = x1 + (x2 - x1) * tr.x / WORLD;
        D.circle(ctx, tx, y, 7, tr.fall >= 1 ? '#43a047' : '#e53935');
      });
      const fx = x1 + (x2 - x1) * p.x / WORLD;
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

      // start: the sawmill, waiting for wood
      if (visible(0, 420)) {
        D.sawmill(ctx, 170, GROUND - 12, { scale: 0.62, angle: 0.3 });
        D.sign(ctx, 560, GROUND - 10, 'Bos');
      }
      // forest decoration
      for (let x = FOREST_X; x < WORLD + 100; x += 130) {
        if (!visible(x, 40)) continue;
        if (D.rand(x) < 0.5) D.fern(ctx, x + 30, GROUND - 14, 1);
        else D.mushroom(ctx, x + 40, GROUND - 14, 1.2);
      }
      // a dense wall of trees at the end
      for (let x = WORLD - 120; x < WORLD + 200; x += 60) {
        if (visible(x, 60)) D.forestTree(ctx, x, GROUND - 14, 1.05, (x / 60) % 2, false, t);
      }
      trees.forEach(function (tr) { if (visible(tr.x - 150, 300)) drawTree(ctx, tr); });

      PUDDLES.forEach(function (pd) { if (visible(pd.x, pd.w)) D.puddle(ctx, pd.x, GROUND + 6, pd.w, t); });
      BRANCHES.forEach(function (b) {
        if (!visible(b.x, b.w)) return;
        D.log(ctx, b.x + b.w / 2, GROUND + 8, b.w, 9, '#7a5230');
        ctx.strokeStyle = '#7a5230';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(b.x + 20, GROUND - 6); ctx.lineTo(b.x + 30, GROUND - 22); ctx.stroke();
      });
      hogs.forEach(function (h) { if (visible(h.x - 40, 80)) D.hedgehog(ctx, h.x, GROUND + 6, h.dir, h.t); });

      if (!hasAxe) {
        const bob = Math.sin(t * 3) * 6;
        D.circle(ctx, AXE_X, GROUND - 60 + bob, 32, 'rgba(255,255,200,0.55)');
        D.icon(ctx, 'axe', AXE_X, GROUND - 60 + bob, 52);
        D.shadow(ctx, AXE_X, GROUND + 6, 18, 0.12);
      }

      // the child
      if (!(p.invuln > 0 && Math.floor(p.invuln * 10) % 2 === 0)) {
        D.shadow(ctx, p.x, GROUND + 6, 26 * (1 - (GROUND - p.y) / 300));
        D.kid(ctx, p.x, p.y + 4, {
          character: api.character, facing: p.facing, t: t,
          moving: p.moving && p.onGround && p.state === 'play', walk: p.walk,
          air: !p.onGround && p.state === 'play',
          mood: p.state === 'oops' ? 'oops' : null,
          pose: p.state === 'chop' ? 'work' : (p.state === 'win' ? 'cheer' : null)
        });
        if (p.state === 'chop' || (hasAxe && p.state === 'play' && nearTree() && nearTree().ribbon)) {
          const swing = p.state === 'chop' ? Math.sin((0.32 - p.timer) / 0.32 * Math.PI) * 1.2 : 0;
          ctx.save();
          ctx.translate(p.x + p.facing * 22, p.y - 62);
          ctx.rotate(p.facing * (swing - 0.6));
          D.icon(ctx, 'axe', p.facing * 6, -10, 40);
          ctx.restore();
        }
      }
      // action prompt at a ribbon tree
      const near = p.state === 'play' && p.onGround ? nearTree() : null;
      if (near && near.ribbon && hasAxe) {
        const hy = GROUND - 132 + Math.sin(t * 5) * 3;
        if (M.input.isTouch) {
          D.circle(ctx, p.x, hy, 18, 'rgba(230,80,60,0.9)');
          ui.text(ctx, '✋', p.x, hy + 1, { size: 20, color: '#fff' });
        } else {
          D.keycap(ctx, p.x, hy, 'spatie', 26);
        }
      }
      parts.draw(ctx);
      ctx.restore();
      drawHud(ctx);
    }

    return { update: update, draw: draw, debug: { p: p, trees: trees, get cut() { return cut; }, get hasAxe() { return hasAxe; } } };
  }

  M.registerLevel('zaag', 1, {
    title: 'Naar het bos',
    intro: [
      { icon: 'axe', text: 'Pak de bijl bij de zaagmolen en loop naar het bos.' },
      { icon: 'tree', text: function () { return 'Kap de 4 bomen met een rood lint: ' + M.k('spatie', '✋') + '.'; } },
      { keys: function () { return M.k(['←', '→', '↑'], ['◀', '▶', '▲']); }, text: 'Lopen, en springen over plassen en egels' }
    ],
    doneText: 'Vier mooie boomstammen! Nu moeten ze naar de zaagmolen.',
    create: create
  });
})(window.Molen);
