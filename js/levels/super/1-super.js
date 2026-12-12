// The final level: De Super Molen.
// 1. Decorate: pick the colour of the sails and of the flag (your name is on both).
// 2. Lap of honour: walk past the polder mill, sawmill and corn mill to your own mill.
// 3. Diploma: a miller's diploma with your name and today's date.
// 4. Fireworks!
(function (M) {
  const D = M.draw, ui = M.ui;

  const GROUND = 452;
  const SPEED = 240, JUMP = 600, GRAVITY = 1700;
  const WORLD = 3300;
  const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  const MILLS = [
    { x: 620, id: 'polder', name: 'de poldermolen' },
    { x: 1300, id: 'zaag', name: 'de zaagmolen' },
    { x: 1980, id: 'koren', name: 'de korenmolen' }
  ];
  const SUPER_X = 2800, FLAG_X = 3030;
  const PANEL = { x: 680, y: 196, w: 260, h: 250 };
  const KLAAR = { x: 700, y: 378, w: 150, h: 54 };
  const FW_BTN = { x: M.W / 2 - 120, y: 422, w: 240, h: 62 };
  const FW_TIME = 9;

  function today() {
    const d = new Date();
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function create(api) {
    const name = M.save.data.name || 'Molenaar';
    def.doneText = 'Gefeliciteerd, ' + name + '! Jij bent een echte Super Molenaar!';
    const look0 = M.save.data.superLook || {};
    const choice = { sail: look0.sail || 0, flag: look0.flag === undefined ? 2 : look0.flag };
    const parts = new ui.Particles();
    const fw = new D.Fireworks();
    const p = { x: 320, y: GROUND, vy: 0, onGround: true, facing: 1, walk: 0, moving: false };
    const cheered = MILLS.map(function () { return false; });
    let phase = 'decorate', row = 0, t = 0, phaseT = 0, cam = 0, completed = false, launchT = 0;
    let told = { decorate: false, lap: false, fw: false };

    function look() {
      const s = M.SUPER_COLORS[choice.sail], f = M.SUPER_COLORS[choice.flag];
      return { cloth: s.cloth, text: s.text, flag: f.cloth, flagText: f.text };
    }

    function swatch(r, i) { return { x: PANEL.x + 34 + i * 38 - 16, y: PANEL.y + (r === 0 ? 60 : 140) - 16, w: 32, h: 32 }; }

    function setPhase(ph) {
      phase = ph;
      phaseT = 0;
      ui.clearHint();
    }

    function update(dt) {
      t += dt;
      phaseT += dt;
      parts.update(dt);
      fw.update(dt);
      const I = M.input;

      if (phase === 'decorate') {
        if (!told.decorate) {
          told.decorate = true;
          api.hint('Versier je Super Molen! Kies een kleur voor de wieken en voor de vlag.', 5);
        }
        const n = M.SUPER_COLORS.length;
        if (I.pressed('up')) { row = (row + 2) % 3; api.sound('click'); }
        if (I.pressed('down')) { row = (row + 1) % 3; api.sound('click'); }
        if (row < 2) {
          const key = row === 0 ? 'sail' : 'flag';
          if (I.pressed('left')) { choice[key] = (choice[key] + n - 1) % n; api.sound('click'); }
          if (I.pressed('right')) { choice[key] = (choice[key] + 1) % n; api.sound('click'); }
        }
        for (let r = 0; r < 2; r++) {
          for (let i = 0; i < n; i++) {
            if (I.tapIn(swatch(r, i))) { row = r; choice[r === 0 ? 'sail' : 'flag'] = i; api.sound('click'); }
          }
        }
        const done = I.tapIn(KLAAR) || (I.pressed('action') && row === 2);
        if (I.pressed('action') && row < 2) { row++; api.sound('click'); }
        if (done) {
          M.save.data.superLook = { sail: choice.sail, flag: choice.flag };
          M.save.write();
          api.sound('fix');
          parts.burst(270, 200, 30, ui.CONFETTI, { speed: 220 });
          setPhase('lap');
          p.x = 320;
        }
        return;
      }

      if (phase === 'lap') {
        if (!told.lap) {
          told.lap = true;
          api.hint('Tijd voor een ererondje! Loop langs alle molens naar jouw Super Molen.', 5);
        }
        const dir = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0);
        if (dir) p.facing = dir;
        p.moving = dir !== 0;
        p.x = M.clamp(p.x + dir * SPEED * dt, 60, WORLD - 60);
        if ((I.pressed('up') || I.pressed('action')) && p.onGround) { p.vy = -JUMP; p.onGround = false; api.sound('jump'); }
        p.vy += GRAVITY * dt;
        p.y += p.vy * dt;
        if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; p.onGround = true; }
        if (p.moving && p.onGround) p.walk += dt * 13;
        MILLS.forEach(function (m, i) {
          if (!cheered[i] && p.x > m.x - 20) {
            cheered[i] = true;
            api.sound('pickup');
            parts.burst(m.x, GROUND - 260, 30, ui.CONFETTI, { speed: 200 });
            api.hint('Hoera! ' + m.name.charAt(0).toUpperCase() + m.name.slice(1) + ' draait voor jou!', 3);
          }
        });
        if (p.x >= SUPER_X - 60) {
          api.sound('win');
          setPhase('diploma');
          p.moving = false;
        }
        cam = M.clamp(p.x - 400, 0, WORLD - M.W);
        if (Math.random() < dt * 2) parts.burst(cam + Math.random() * M.W, 60, 6, ui.CONFETTI, { speed: 80, up: 0, life: 2 });
        return;
      }

      if (phase === 'diploma') {
        if (phaseT > 0.8 && (I.pressed('action') || I.tapIn(FW_BTN))) {
          api.sound('click');
          setPhase('fireworks');
        }
        return;
      }

      // fireworks
      if (!told.fw) {
        told.fw = true;
        api.hint('Druk op ' + M.k('spatie', '✋') + ' voor nog meer vuurwerk!', 4);
      }
      launchT -= dt;
      if (launchT <= 0) {
        launchT = 0.45 + Math.random() * 0.5;
        fw.launch(80 + Math.random() * (M.W - 160));
      }
      if (I.pressed('action') || I.pressed('up')) {
        for (let i = 0; i < 3; i++) fw.launch(120 + Math.random() * (M.W - 240));
      }
      if (phaseT > FW_TIME && !completed) { completed = true; api.complete(); }
    }

    // ---------- drawing ----------

    function superMill(ctx, x, y, s, angle) {
      const l = look();
      D.supermill(ctx, x, y, { scale: s, angle: angle, sailText: name, clothColor: l.cloth, textColor: l.text });
    }

    function drawDecorate(ctx) {
      D.sky(ctx);
      D.sun(ctx, 120, 90, 32, t);
      D.cloud(ctx, ((t * 10) % 1200) - 150, 90, 0.8);
      D.hills(ctx, 40, 360, '#9bd77a', 12, 150);
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 22, M.W, M.H);
      D.tulips(ctx, 20, GROUND + 60, 40, 5);
      superMill(ctx, 270, GROUND - 6, 0.7, -t * 0.9);
      const l = look();
      D.flag(ctx, 470, GROUND + 4, name, l.flag, l.flagText, t, 0.85);

      ui.panel(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, { radius: 20 });
      ['Wieken', 'Vlag'].forEach(function (label, r) {
        const ly = PANEL.y + (r === 0 ? 26 : 106);
        ui.text(ctx, label, PANEL.x + PANEL.w / 2, ly, { size: 22, color: row === r ? '#c62828' : '#5a3a00' });
        M.SUPER_COLORS.forEach(function (c, i) {
          const sw = swatch(r, i);
          const sel = choice[r === 0 ? 'sail' : 'flag'] === i;
          D.circle(ctx, sw.x + 16, sw.y + 16, sel ? 17 : 14, c.cloth);
          ctx.strokeStyle = sel ? (row === r ? '#c62828' : '#2c3e75') : 'rgba(0,0,0,0.3)';
          ctx.lineWidth = sel ? 4 : 2;
          ctx.stroke();
        });
        if (row === r) {
          ui.text(ctx, M.k('◀ ▶', '◀ ▶'), PANEL.x + PANEL.w / 2, ly + 66, { size: 14, color: '#8a6d1e' });
        }
      });
      ui.button(ctx, { x: KLAAR.x, y: KLAAR.y, w: KLAAR.w, h: KLAAR.h, label: 'Klaar ✓', size: 24, color: '#43a047' }, row === 2, t);
    }

    function drawLap(ctx) {
      D.sky(ctx);
      D.sun(ctx, 820 - cam * 0.02, 90, 34, t);
      for (let i = 0; i < 7; i++) {
        const cx = ((i * 520 - cam * 0.15 + t * 8) % 3600 + 3600) % 3600 - 200;
        if (cx < M.W + 50) D.cloud(ctx, cx, 70 + (i % 3) * 36, 0.6 + (i % 2) * 0.3);
      }
      D.hills(ctx, cam * 0.25, 330, '#9bd77a', 12, 150);
      D.hills(ctx, cam * 0.45 + 100, 380, '#7cc75a', 8, 220);
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, GROUND - 22, M.W, M.H);
      ctx.fillStyle = '#d9b77a';
      ctx.fillRect(0, GROUND - 10, M.W, 44);
      ctx.fillStyle = '#4caf45';
      ctx.fillRect(0, GROUND + 34, M.W, M.H);

      ctx.save();
      ctx.translate(-cam, 0);
      const vis = function (x, w) { return x + w > cam - 100 && x - w < cam + M.W + 100; };
      // bunting between poles along the path (behind the mills)
      for (let x = 300; x < WORLD; x += 420) {
        if (!vis(x, 440)) continue;
        ctx.fillStyle = '#8a5a32';
        ctx.fillRect(x - 3, GROUND - 200, 6, 190);
        if (x + 420 < WORLD) D.bunting(ctx, x, GROUND - 196, x + 420, GROUND - 196, t);
      }
      // the three mills of the chapters, turning faster once you passed them
      MILLS.forEach(function (m, i) {
        if (!vis(m.x, 260)) return;
        const a = -t * (cheered[i] ? 3 : 0.8);
        if (m.id === 'polder') D.windmill(ctx, m.x, GROUND - 14, { scale: 0.55, angle: a, cloth: [1, 1, 1, 1] });
        else if (m.id === 'zaag') D.sawmill(ctx, m.x, GROUND - 14, { scale: 0.55, angle: a, cloth: [1, 1, 1, 1] });
        else D.cornmill(ctx, m.x, GROUND - 14, { scale: 0.5, angle: a, cloth: [1, 1, 1, 1] });
        if (cheered[i]) D.icon(ctx, 'star', m.x, GROUND - 330 + Math.sin(t * 3 + i) * 6, 44);
      });
      // animals cheering along the way
      if (vis(900, 60)) D.chicken(ctx, 900, GROUND - 6, 1, t, false);
      if (vis(1620, 80)) D.sheep(ctx, 1620, GROUND - 6, 0.7, -1, 0);
      if (vis(2350, 100)) D.cow(ctx, 2350, GROUND - 4, 0.6, 1, t);
      if (vis(SUPER_X, 300)) {
        superMill(ctx, SUPER_X, GROUND - 14, 0.62, -t * 2);
        const l = look();
        D.flag(ctx, FLAG_X, GROUND - 6, name, l.flag, l.flagText, t, 0.8);
      }
      D.shadow(ctx, p.x, GROUND + 6, 26 * (1 - (GROUND - p.y) / 300));
      D.kid(ctx, p.x, p.y + 4, {
        character: api.character, facing: p.facing, t: t,
        moving: p.moving && p.onGround, walk: p.walk, air: !p.onGround,
        pose: phase === 'diploma' ? 'cheer' : null
      });
      parts.draw(ctx);
      ctx.restore();

      // track with the four mills
      ui.panel(ctx, 90, 14, 760, 66, { radius: 20, fill: 'rgba(255,253,245,0.92)', lineWidth: 4 });
      const x1 = 130, x2 = 810;
      ctx.strokeStyle = '#e0d6c4';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, 47); ctx.lineTo(x2, 47); ctx.stroke();
      MILLS.concat([{ x: SUPER_X }]).forEach(function (m, i) {
        const mx = x1 + (x2 - x1) * m.x / SUPER_X;
        D.circle(ctx, mx, 47, 14, i < 3 ? (cheered[i] ? '#43a047' : '#bdbdbd') : '#e53935');
        if (i === 3) D.icon(ctx, 'star', mx, 47, 22);
      });
      D.circle(ctx, x1 + (x2 - x1) * Math.min(1, p.x / SUPER_X), 47, 10, '#2c3e75');
    }

    function drawDiploma(ctx) {
      const a = Math.min(1, phaseT * 2.5);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(20,50,90,0.45)';
      ctx.fillRect(0, 0, M.W, M.H);
      const s = 0.8 + 0.2 * a;
      ctx.translate(M.W / 2, M.H / 2);
      ctx.scale(s, s);
      ctx.translate(-M.W / 2, -M.H / 2);
      // parchment with a double gold border
      D.rr(ctx, 130, 40, 700, 462, 18);
      D.fillStroke(ctx, '#fff8e1', '#c9a227', 6);
      D.rr(ctx, 146, 56, 668, 430, 12);
      ctx.strokeStyle = '#e0c060';
      ctx.lineWidth = 2;
      ctx.stroke();
      ui.text(ctx, 'Molenaarsdiploma', M.W / 2, 104, { size: 46, color: '#8a5a00', stroke: '#ffffff', strokeWidth: 5 });
      ui.text(ctx, 'Hierbij verklaren wij dat', M.W / 2, 154, { size: 22, color: '#5a3a00' });
      ui.text(ctx, name, M.W / 2, 204, { size: 52, color: '#c62828' });
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(300, 236); ctx.lineTo(660, 236); ctx.stroke();
      ui.text(ctx, 'een echte molenaar is!', M.W / 2, 264, { size: 26, color: '#5a3a00' });
      // the four mills, all with a check
      ['polder', 'zaag', 'koren', 'super'].forEach(function (id, i) {
        const x = 270 + i * 140, y = 370;
        D.chapterMill(ctx, id, x, y, 0.2, {
          cloth: [1, 1, 1, 1], angle: -t * 1.5 - i,
          sailText: id === 'super' ? name : '', clothColor: id === 'super' ? look().cloth : undefined, textColor: id === 'super' ? look().text : undefined
        });
        D.icon(ctx, 'check', x + 34, y - 10, 26);
      });
      ui.text(ctx, today(), 250, 412, { size: 18, color: '#5a3a00' });
      // seal
      D.circle(ctx, 720, 410, 34, '#e53935');
      ctx.strokeStyle = '#b71c1c';
      ctx.lineWidth = 3;
      ctx.stroke();
      D.icon(ctx, 'star', 720, 410, 40);
      ctx.restore();
      if (phaseT > 0.8) ui.button(ctx, { x: FW_BTN.x, y: FW_BTN.y, w: FW_BTN.w, h: FW_BTN.h, label: 'Vuurwerk! ▶', size: 28, color: '#8e24aa' }, true, t);
    }

    function drawFireworks(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, M.H);
      g.addColorStop(0, '#0b1340');
      g.addColorStop(1, '#2a3a7a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, M.W, M.H);
      for (let i = 0; i < 60; i++) {
        const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
        D.circle(ctx, D.rand(i) * M.W, D.rand(i + 99) * 300, 1 + tw, 'rgba(255,255,255,' + (0.4 + tw * 0.5) + ')');
      }
      D.circle(ctx, 140, 100, 34, '#fff3c4');
      D.circle(ctx, 154, 92, 30, '#0f1846');
      fw.draw(ctx);
      ctx.fillStyle = '#1f4d2a';
      ctx.fillRect(0, GROUND - 22, M.W, M.H);
      superMill(ctx, 470, GROUND - 6, 0.68, -t * 2);
      const l = look();
      D.flag(ctx, 700, GROUND + 4, name, l.flag, l.flagText, t, 0.8);
      // a soft night tint over the ground and mill
      ctx.fillStyle = 'rgba(10,15,50,0.25)';
      ctx.fillRect(0, 0, M.W, M.H);
      // lights on the gallery
      for (let i = 0; i < 9; i++) {
        D.circle(ctx, 470 - 84 + i * 21, GROUND - 6 - 172 * 0.68 - 18, 4, ui.CONFETTI[(i + Math.floor(t * 4)) % 6]);
      }
      D.shadow(ctx, 600, GROUND + 6, 24);
      D.kid(ctx, 600, GROUND + 4, { character: api.character, facing: -1, t: t, scale: 0.9, pose: 'cheer' });
    }

    function draw(ctx) {
      if (phase === 'decorate') drawDecorate(ctx);
      else if (phase === 'lap' || phase === 'diploma') {
        drawLap(ctx);
        if (phase === 'diploma') drawDiploma(ctx);
      } else drawFireworks(ctx);
    }

    return {
      update: update, draw: draw,
      debug: {
        p: p, choice: choice,
        get phase() { return phase; }, get row() { return row; }
      }
    };
  }

  const def = {
    title: 'De Super Molen',
    intro: [
      { icon: 'flag', text: 'Versier je eigen molen. Je naam staat op de wieken en de vlag!' },
      { icon: 'star', text: 'Maak een ererondje langs alle molens.' },
      { icon: 'fireworks', text: 'Haal je diploma en kijk naar het vuurwerk!' }
    ],
    doneText: 'Gefeliciteerd! Jij bent een echte Super Molenaar!',
    create: create
  };
  M.registerLevel('super', 1, def);
})(window.Molen);
