// Party things for the Super Molen: a waving flag, bunting and fireworks.
(function (M) {
  const D = M.draw;

  // Flag on a pole with a name on it. (x, y) = foot of the pole.
  D.flag = function (ctx, x, y, text, color, textColor, t, s) {
    s = s || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(-4, -260, 8, 260);
    ctx.strokeStyle = '#9e9e9e';
    ctx.lineWidth = 2;
    ctx.strokeRect(-4, -260, 8, 260);
    D.circle(ctx, 0, -264, 8, '#ffc928');
    // waving cloth: top and bottom edges follow a sine wave
    const w = 170, h = 96, top = -252;
    const wave = function (i) { return Math.sin((t || 0) * 4 - i / 22) * (i / w) * 9; };
    ctx.beginPath();
    ctx.moveTo(4, top);
    for (let i = 0; i <= w; i += 10) ctx.lineTo(4 + i, top + wave(i));
    for (let i = w; i >= 0; i -= 10) ctx.lineTo(4 + i, top + h + wave(i));
    ctx.closePath();
    D.fillStroke(ctx, color, 'rgba(0,0,0,0.25)', 2);
    // a light stripe so the flag looks folded
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    for (let i = 30; i < w; i += 60) ctx.fillRect(4 + i + Math.sin((t || 0) * 4 - i / 22) * 4, top - 20, 20, h + 40);
    ctx.restore();
    if (text) {
      const mid = w / 2;
      ctx.fillStyle = textColor;
      ctx.font = M.font(Math.min(40, 300 / Math.max(3, text.length)));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 4 + mid, top + h / 2 + wave(mid) + 2);
    }
    ctx.restore();
  };

  // A string of little coloured flags from (x1, y1) to (x2, y2), sagging in the middle.
  D.bunting = function (ctx, x1, y1, x2, y2, t) {
    const sag = 30;
    const pt = function (k) {
      return { x: M.lerp(x1, x2, k), y: M.lerp(y1, y2, k) + Math.sin(k * Math.PI) * sag };
    };
    ctx.strokeStyle = '#6d4520';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= 1.001; k += 0.05) {
      const p = pt(k);
      if (k === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
    const n = Math.max(3, Math.round(Math.abs(x2 - x1) / 34));
    for (let i = 0; i < n; i++) {
      const p = pt((i + 0.5) / n);
      const sw = Math.sin((t || 0) * 3 + i) * 3;
      ctx.fillStyle = M.ui.CONFETTI[i % M.ui.CONFETTI.length];
      ctx.beginPath();
      ctx.moveTo(p.x - 11, p.y);
      ctx.lineTo(p.x + 11, p.y);
      ctx.lineTo(p.x + sw, p.y + 24);
      ctx.closePath();
      ctx.fill();
    }
  };

  // Fireworks: rockets that fly up and burst into sparks.
  D.Fireworks = function () { this.rockets = []; this.sparks = []; };
  D.Fireworks.prototype.launch = function (x, targetY, color) {
    this.rockets.push({
      x: x, y: M.H - 40, vx: (Math.random() - 0.5) * 40, vy: -460 - Math.random() * 120,
      target: targetY || 90 + Math.random() * 160,
      color: color || M.ui.CONFETTI[Math.floor(Math.random() * M.ui.CONFETTI.length)],
      big: Math.random() < 0.3
    });
  };
  D.Fireworks.prototype.update = function (dt) {
    const self = this;
    this.rockets = this.rockets.filter(function (r) {
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.vy += 120 * dt;
      if (r.y <= r.target || r.vy > -40) {
        const n = r.big ? 70 : 44;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const sp = (r.big ? 230 : 170) * (0.6 + Math.random() * 0.4);
          self.sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.4, color: i % 5 === 0 ? '#ffffff' : r.color });
        }
        M.audio.play('pop');
        return false;
      }
      return true;
    });
    this.sparks = this.sparks.filter(function (s) {
      s.life -= dt;
      s.vy += 140 * dt;
      s.vx *= 0.985;
      s.vy *= 0.985;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      return s.life > 0;
    });
  };
  D.Fireworks.prototype.draw = function (ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    this.rockets.forEach(function (r) {
      D.circle(ctx, r.x, r.y, 4, '#fff3c4');
      ctx.strokeStyle = 'rgba(255,220,150,0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.vx * 0.06, r.y - r.vy * 0.06); ctx.stroke();
    });
    this.sparks.forEach(function (s) {
      ctx.globalAlpha = Math.min(1, s.life);
      D.circle(ctx, s.x, s.y, 3, s.color);
    });
    ctx.restore();
  };

  D.icons.flag = function (ctx) { D.flag(ctx, -16, 26, '', '#e53935', '#fff', 0, 0.2); };
  D.icons.diploma = function (ctx) {
    D.rr(ctx, -20, -16, 40, 32, 4);
    D.fillStroke(ctx, '#fff8e1', '#c9a227', 2);
    ctx.strokeStyle = '#8a6d1e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(12, -6); ctx.moveTo(-12, 2); ctx.lineTo(6, 2); ctx.stroke();
    D.circle(ctx, 12, 12, 8, '#e53935');
  };
  D.icons.fireworks = function (ctx) {
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      ctx.strokeStyle = M.ui.CONFETTI[i % 6];
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); ctx.stroke();
    }
    D.circle(ctx, 0, 0, 4, '#fff36b');
  };
})(window.Molen);
