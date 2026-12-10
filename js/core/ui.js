// Canvas UI: text, panels, buttons, keyboard/tap menus and hint balloons.
(function (M) {
  const D = M.draw;
  const ui = M.ui = {};

  // Areas for the always-present corner buttons.
  ui.HOME_BTN = { x: 12, y: 12, w: 64, h: 64 };
  ui.SOUND_BTN = { x: M.W - 76, y: 12, w: 64, h: 64 };

  // Outlined text, easy to read on any background.
  ui.text = function (ctx, str, x, y, o) {
    o = o || {};
    ctx.font = M.font(o.size || 28, o.weight);
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.baseline || 'middle';
    if (o.stroke) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = o.strokeWidth || 6;
      ctx.strokeStyle = o.stroke;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = o.color || '#2b3445';
    ctx.fillText(str, x, y);
  };

  // Split text into lines that fit maxWidth.
  ui.wrap = function (ctx, str, maxWidth, size) {
    ctx.font = M.font(size);
    const words = String(str).split(' ');
    const lines = [];
    let line = '';
    words.forEach(function (w) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  };

  // Draw wrapped text; returns the height used.
  ui.textBlock = function (ctx, str, x, y, maxWidth, o) {
    o = o || {};
    const size = o.size || 26;
    const lh = size * 1.3;
    const lines = ui.wrap(ctx, str, maxWidth, size);
    lines.forEach(function (l, i) {
      ui.text(ctx, l, x, y + i * lh, Object.assign({ baseline: 'top' }, o));
    });
    return lines.length * lh;
  };

  ui.panel = function (ctx, x, y, w, h, o) {
    o = o || {};
    D.rr(ctx, x + 4, y + 8, w, h, o.radius || 26);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fill();
    D.rr(ctx, x, y, w, h, o.radius || 26);
    D.fillStroke(ctx, o.fill || '#fffdf5', o.stroke || '#f2b705', o.lineWidth || 5);
  };

  // Big friendly button. b: {x,y,w,h,label,color,icon,size,disabled}
  ui.button = function (ctx, b, focused, t) {
    const pulse = focused ? 1 + Math.sin(t * 6) * 0.035 : 1;
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
    ctx.scale(pulse, pulse);
    const x = -b.w / 2, y = -b.h / 2;
    const color = b.disabled ? '#9e9e9e' : (b.color || '#43a047');
    D.rr(ctx, x, y + 6, b.w, b.h, 18);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fill();
    D.rr(ctx, x, y, b.w, b.h, 18);
    ctx.fillStyle = color;
    ctx.fill();
    D.rr(ctx, x + 6, y + 5, b.w - 12, b.h * 0.38, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fill();
    D.rr(ctx, x, y, b.w, b.h, 18);
    ctx.lineWidth = focused ? 6 : 3;
    ctx.strokeStyle = focused ? '#fff36b' : 'rgba(255,255,255,0.8)';
    ctx.stroke();

    if (b.draw) {
      b.draw(ctx, x, y, focused, t);
    } else {
      let lx = 0;
      if (b.icon) {
        const isz = b.h * 0.6;
        ctx.font = M.font(b.size || 30);
        const tw = ctx.measureText(b.label).width;
        const total = isz + 12 + tw;
        D.icon(ctx, b.icon, -total / 2 + isz / 2, 0, isz);
        lx = -total / 2 + isz + 12 + tw / 2;
      }
      ui.text(ctx, b.label, lx, 2, {
        size: b.size || 30, color: '#ffffff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 5
      });
    }
    ctx.restore();
  };

  // A row of buttons you can pick with arrows + space, or by tapping.
  ui.Menu = function (buttons, focus) {
    this.buttons = buttons;
    this.focus = focus || 0;
    this.t = 0;
  };

  ui.Menu.prototype.update = function (dt) {
    const I = M.input;
    const n = this.buttons.length;
    this.t += dt;
    if (!n) return;
    if (I.pressed('left') || I.pressed('up')) { this.focus = (this.focus - 1 + n) % n; M.audio.play('click'); }
    if (I.pressed('right') || I.pressed('down')) { this.focus = (this.focus + 1) % n; M.audio.play('click'); }
    for (let i = 0; i < n; i++) {
      if (I.tapIn(this.buttons[i])) {
        this.focus = i;
        this.activate(i);
        return;
      }
    }
    if (I.pressed('action')) this.activate(this.focus);
  };

  ui.Menu.prototype.activate = function (i) {
    const b = this.buttons[i];
    if (!b) return;
    M.audio.play('click');
    if (b.onPress) b.onPress(b);
  };

  ui.Menu.prototype.draw = function (ctx) {
    const self = this;
    this.buttons.forEach(function (b, i) { ui.button(ctx, b, i === self.focus, self.t); });
  };

  // ----- hint balloon -----
  let hint = null;

  ui.hint = function (text, dur) {
    if (hint && hint.text === text && hint.t < hint.dur - 0.5) { hint.t = Math.min(hint.t, 0.3); return; }
    hint = { text: text, t: 0, dur: dur || 4.5 };
  };

  ui.clearHint = function () { hint = null; };

  ui.drawHint = function (ctx, dt) {
    if (!hint) return;
    hint.t += dt;
    if (hint.t > hint.dur) { hint = null; return; }
    const a = Math.min(1, hint.t * 5, (hint.dur - hint.t) * 3);
    const size = 26;
    const lines = ui.wrap(ctx, hint.text, 600, size);
    let w = 0;
    ctx.font = M.font(size);
    lines.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
    const pw = w + 110, ph = lines.length * size * 1.3 + 34;
    const x = (M.W - pw) / 2, y = 92 - (1 - a) * 20;
    ctx.save();
    ctx.globalAlpha = a;
    ui.panel(ctx, x, y, pw, ph, { fill: '#fff7c2', stroke: '#e0a800', radius: 22 });
    D.icon(ctx, 'bulb', x + 44, y + ph / 2, 46);
    lines.forEach(function (l, i) {
      ui.text(ctx, l, x + 82, y + 17 + i * size * 1.3, { size: size, align: 'left', baseline: 'top', color: '#5a3a00' });
    });
    ctx.restore();
  };

  // Round corner button (home / sound).
  ui.cornerButton = function (ctx, r, icon) {
    D.circle(ctx, r.x + r.w / 2, r.y + r.h / 2 + 3, r.w / 2, 'rgba(0,0,0,0.18)');
    D.circle(ctx, r.x + r.w / 2, r.y + r.h / 2, r.w / 2, 'rgba(255,255,255,0.9)');
    ctx.strokeStyle = '#2c3e75';
    ctx.lineWidth = 3;
    ctx.stroke();
    D.icon(ctx, icon, r.x + r.w / 2, r.y + r.h / 2, r.w * 0.68);
  };

  // Home button: tap it or press Escape.
  ui.homePressed = function () {
    return M.input.tapIn(ui.HOME_BTN) || M.input.pressed('back');
  };

  // Confetti / sparkle particles shared by levels.
  ui.Particles = function () { this.list = []; };
  ui.Particles.prototype.burst = function (x, y, n, colors, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (o.speed || 220) * (0.4 + Math.random() * 0.6);
      this.list.push({
        x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 120),
        life: o.life || 1.2, max: o.life || 1.2,
        size: (o.size || 6) * (0.6 + Math.random() * 0.8),
        color: colors[i % colors.length],
        rot: Math.random() * 6, shape: o.shape || 'rect'
      });
    }
  };
  ui.Particles.prototype.update = function (dt) {
    this.list = this.list.filter(function (p) {
      p.life -= dt;
      p.vy += 500 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += dt * 6;
      return p.life > 0;
    });
  };
  ui.Particles.prototype.draw = function (ctx) {
    this.list.forEach(function (p) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life / p.max * 2);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'circle') {
        D.circle(ctx, 0, 0, p.size / 2, p.color);
      } else if (p.shape === 'star') {
        D.icon(ctx, 'star', 0, 0, p.size * 2.5);
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      ctx.restore();
    });
  };

  ui.CONFETTI = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#ec407a', '#ff9800'];
})(window.Molen);
