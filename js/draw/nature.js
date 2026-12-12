// Village and countryside: houses, trees, animals, puddles, signs.
(function (M) {
  const D = M.draw;
  const fillStroke = D.fillStroke;

  // ---------- village & countryside ----------

  // Dutch house with a stepped gable. (x, y) = bottom-left.
  D.house = function (ctx, x, y, w, h, color, seed) {
    const gh = h * 0.55;
    const n = 3, sw = w * 0.12, sh = gh / (n + 1);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - h);
    for (let k = 0; k < n; k++) {
      ctx.lineTo(x + k * sw, y - h - (k + 1) * sh);
      ctx.lineTo(x + (k + 1) * sw, y - h - (k + 1) * sh);
    }
    ctx.lineTo(x + n * sw, y - h - (n + 1) * sh);
    ctx.lineTo(x + w - n * sw, y - h - (n + 1) * sh);
    for (let k = n - 1; k >= 0; k--) {
      ctx.lineTo(x + w - (k + 1) * sw, y - h - (k + 1) * sh);
      ctx.lineTo(x + w - k * sw, y - h - (k + 1) * sh);
    }
    ctx.lineTo(x + w, y - h);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    fillStroke(ctx, color, 'rgba(60,25,15,0.6)', 3);

    // white top trim
    ctx.fillStyle = '#f5efe0';
    ctx.fillRect(x + n * sw - 2, y - h - (n + 1) * sh - 4, w - 2 * n * sw + 4, 6);

    const shutters = ['#2e7d32', '#c62828', '#1565c0', '#f9a825'];
    const sc = shutters[Math.floor(D.rand(seed) * shutters.length)];
    function win(wx, wy, ww, wh) {
      ctx.fillStyle = sc;
      ctx.fillRect(wx - 8, wy, 8, wh);
      ctx.fillRect(wx + ww, wy, 8, wh);
      D.rr(ctx, wx, wy, ww, wh, 3);
      fillStroke(ctx, '#bfe3ff', '#ffffff', 3);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
      ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
      ctx.stroke();
    }
    const ww = w * 0.2, wh = h * 0.2;
    win(x + w * 0.16, y - h * 0.82, ww, wh);
    win(x + w * 0.64, y - h * 0.82, ww, wh);
    win(x + w * 0.16, y - h * 0.45, ww, wh);
    // attic window
    D.circle(ctx, x + w / 2, y - h - gh * 0.35, Math.min(w, gh) * 0.1, '#bfe3ff');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    // door
    const dw = w * 0.2, dh = h * 0.36;
    D.rr(ctx, x + w * 0.62, y - dh, dw, dh, dw / 2);
    fillStroke(ctx, sc, '#ffffff', 3);
    D.circle(ctx, x + w * 0.62 + dw * 0.75, y - dh * 0.45, 2.5, '#ffd700');
  };

  D.tree = function (ctx, x, y, s) {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x - 7 * s, y - 60 * s, 14 * s, 60 * s);
    D.circle(ctx, x, y - 92 * s, 40 * s, '#3f9a3a');
    D.circle(ctx, x - 28 * s, y - 70 * s, 28 * s, '#4caf45');
    D.circle(ctx, x + 28 * s, y - 72 * s, 30 * s, '#45a33f');
    D.circle(ctx, x + 10 * s, y - 108 * s, 24 * s, '#5cbf50');
  };

  // Pollard willow, typical for ditches.
  D.willow = function (ctx, x, y, s) {
    ctx.fillStyle = '#6d5236';
    D.rr(ctx, x - 9 * s, y - 55 * s, 18 * s, 55 * s, 6 * s);
    ctx.fill();
    ctx.strokeStyle = '#8fbf5a';
    ctx.lineWidth = 3 * s;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x, y - 55 * s);
      ctx.quadraticCurveTo(x + i * 10 * s, y - 100 * s, x + i * 14 * s, y - 70 * s);
      ctx.stroke();
    }
    D.circle(ctx, x, y - 72 * s, 26 * s, 'rgba(140,195,90,0.85)');
  };

  D.fence = function (ctx, x1, x2, y) {
    ctx.fillStyle = '#f2ead8';
    for (let x = x1; x <= x2; x += 46) {
      ctx.fillRect(x - 4, y - 46, 8, 46);
    }
    ctx.fillRect(x1 - 4, y - 38, x2 - x1 + 8, 6);
    ctx.fillRect(x1 - 4, y - 20, x2 - x1 + 8, 6);
  };

  D.tulips = function (ctx, x, y, count, seed) {
    const colors = ['#e53935', '#fdd835', '#ec407a', '#ff7043', '#ab47bc', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const tx = x + i * 14;
      const c = colors[Math.floor(D.rand(seed + i) * colors.length)];
      ctx.strokeStyle = '#2e7d32';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx, y);
      ctx.lineTo(tx, y - 18);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(tx - 6, y - 26);
      ctx.lineTo(tx - 6, y - 17);
      ctx.quadraticCurveTo(tx, y - 12, tx + 6, y - 17);
      ctx.lineTo(tx + 6, y - 26);
      ctx.lineTo(tx + 3, y - 22);
      ctx.lineTo(tx, y - 27);
      ctx.lineTo(tx - 3, y - 22);
      ctx.closePath();
      ctx.fill();
    }
  };

  // Black-and-white cow, (x, y) = feet center.
  D.cow = function (ctx, x, y, s, facing, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * (facing || 1), s);
    ctx.fillStyle = '#2b2b2b';
    [-28, -16, 16, 28].forEach(function (lx) { ctx.fillRect(lx - 3, -22, 7, 22); });
    D.rr(ctx, -38, -56, 76, 38, 16);
    fillStroke(ctx, '#ffffff', '#555', 2);
    D.ellipse(ctx, -14, -44, 12, 9, '#2b2b2b');
    D.ellipse(ctx, 16, -32, 10, 7, '#2b2b2b');
    // head bobbing while grazing
    const bob = Math.sin((t || 0) * 1.5) * 4;
    ctx.save();
    ctx.translate(40, -44 + bob);
    D.rr(ctx, -6, -12, 26, 28, 9);
    fillStroke(ctx, '#ffffff', '#555', 2);
    D.ellipse(ctx, 10, 12, 11, 7, '#f4b6b6');
    D.circle(ctx, 12, -2, 2.4, '#222');
    D.ellipse(ctx, -4, -12, 6, 3, '#2b2b2b');
    ctx.restore();
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-38, -50);
    ctx.quadraticCurveTo(-50, -40, -46, -24);
    ctx.stroke();
    ctx.restore();
  };

  // Chicken, (x, y) = feet center. 'peck' moves the head down.
  D.chicken = function (ctx, x, y, facing, t, peck) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing || 1, 1);
    const step = Math.sin((t || 0) * 12) * 3;
    ctx.strokeStyle = '#f5a623';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-4, -12); ctx.lineTo(-4 + step, 0);
    ctx.moveTo(5, -12); ctx.lineTo(5 - step, 0);
    ctx.stroke();
    // tail
    ctx.beginPath();
    ctx.moveTo(-14, -24);
    ctx.lineTo(-28, -40);
    ctx.lineTo(-24, -18);
    ctx.closePath();
    fillStroke(ctx, '#fafafa', '#bbb', 2);
    D.ellipse(ctx, 0, -22, 19, 14, '#ffffff');
    ctx.strokeStyle = '#bbb';
    ctx.lineWidth = 2;
    ctx.stroke();
    D.ellipse(ctx, -3, -22, 9, 6, '#eeeeee');
    // head
    const hy = peck ? -18 : -36;
    const hx = peck ? 20 : 14;
    D.circle(ctx, hx, hy, 9, '#ffffff');
    ctx.stroke();
    D.circle(ctx, hx - 2, hy - 9, 4, '#e53935');
    D.circle(ctx, hx + 3, hy - 9, 4, '#e53935');
    ctx.fillStyle = '#f5a623';
    ctx.beginPath();
    ctx.moveTo(hx + 8, hy - 2);
    ctx.lineTo(hx + 16, hy + 1);
    ctx.lineTo(hx + 8, hy + 4);
    ctx.fill();
    D.ellipse(ctx, hx + 6, hy + 8, 2.5, 4, '#e53935');
    D.circle(ctx, hx + 3, hy - 2, 2, '#222');
    ctx.restore();
  };

  // Puddle, (x, y) = left edge at ground level.
  D.puddle = function (ctx, x, y, w, t) {
    D.ellipse(ctx, x + w / 2, y + 3, w / 2, 13, '#3d86c9');
    D.ellipse(ctx, x + w / 2, y + 1, w / 2 - 5, 9, '#62a9e6');
    D.ellipse(ctx, x + w * 0.35, y - 1, w * 0.12, 3, 'rgba(255,255,255,0.7)');
    const r = ((t || 0) * 20) % 20;
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 - r / 34) + ')';
    ctx.lineWidth = 1.5;
    D.ellipse(ctx, x + w * 0.62, y + 2, r, r * 0.3);
    ctx.stroke();
  };

  // Wooden signpost with an arrow and text.
  D.sign = function (ctx, x, y, text) {
    ctx.fillStyle = '#8a5a32';
    ctx.fillRect(x - 5, y - 90, 10, 90);
    ctx.beginPath();
    ctx.moveTo(x - 50, y - 100);
    ctx.lineTo(x + 40, y - 100);
    ctx.lineTo(x + 60, y - 82);
    ctx.lineTo(x + 40, y - 64);
    ctx.lineTo(x - 50, y - 64);
    ctx.closePath();
    fillStroke(ctx, '#f2e3c2', '#8a5a32', 3);
    ctx.fillStyle = '#5a3a1e';
    ctx.font = M.font(17);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 2, y - 82);
  };

  // Farmhouse with a big thatched roof. (x, y) = bottom-left.
  D.farm = function (ctx, x, y) {
    ctx.fillStyle = '#b5482f';
    ctx.fillRect(x, y - 110, 320, 110);
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 105);
    ctx.lineTo(x + 70, y - 230);
    ctx.lineTo(x + 250, y - 230);
    ctx.lineTo(x + 340, y - 105);
    ctx.closePath();
    fillStroke(ctx, '#7d6a4b', '#4e3f2a', 3);
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(40,25,10,0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 20, y - 120 - i * 20);
      ctx.lineTo(x + 340, y - 120 - i * 20);
      ctx.stroke();
    }
    ctx.restore();
    // big barn doors
    D.rr(ctx, x + 120, y - 90, 80, 90, 10);
    fillStroke(ctx, '#2e7d32', '#f5efe0', 4);
    ctx.strokeStyle = '#f5efe0';
    ctx.beginPath();
    ctx.moveTo(x + 160, y - 90); ctx.lineTo(x + 160, y);
    ctx.moveTo(x + 120, y - 90); ctx.lineTo(x + 200, y);
    ctx.moveTo(x + 200, y - 90); ctx.lineTo(x + 120, y);
    ctx.stroke();
    [x + 30, x + 240].forEach(function (wx) {
      D.rr(ctx, wx, y - 80, 46, 40, 4);
      fillStroke(ctx, '#bfe3ff', '#ffffff', 4);
    });
  };

  D.reeds = function (ctx, x, y, n, t) {
    ctx.strokeStyle = '#6d8f3a';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < n; i++) {
      const rx = x + i * 7;
      const sway = Math.sin((t || 0) * 2 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(rx, y);
      ctx.quadraticCurveTo(rx + sway, y - 20, rx + sway * 1.5, y - 36 - (i % 3) * 6);
      ctx.stroke();
      if (i % 3 === 0) D.ellipse(ctx, rx + sway * 1.5, y - 40 - (i % 3) * 6, 2.5, 7, '#7a4e2a');
    }
  };
})(window.Molen);
