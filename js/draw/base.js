// Basic shapes, sky and landscape helpers. Creates the Molen.draw namespace.
(function (M) {
  const D = M.draw = {};

  // Extra icons drawn in a 48x48 box around (0, 0); filled by other files.
  D.icons = {};

  // ---------- basic shapes ----------

  D.rr = function (ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  D.circle = function (ctx, x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  };

  D.ellipse = function (ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  };

  function fillStroke(ctx, fill, stroke, lw) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
  }
  D.fillStroke = fillStroke;

  // Deterministic pseudo random, so scenery looks the same every frame.
  D.rand = function (seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  // ---------- sky & landscape ----------

  D.sky = function (ctx, top, bottom) {
    const g = ctx.createLinearGradient(0, 0, 0, M.H);
    g.addColorStop(0, top || '#6fc0f0');
    g.addColorStop(1, bottom || '#d8f1ff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, M.W, M.H);
  };

  // A smiling sun with slowly turning rays.
  D.sun = function (ctx, x, y, r, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((t || 0) * 0.2);
    ctx.fillStyle = '#ffd93b';
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.beginPath();
      ctx.moveTo(-6, -r - 4);
      ctx.lineTo(0, -r - 22);
      ctx.lineTo(6, -r - 4);
      ctx.fill();
    }
    ctx.restore();
    D.circle(ctx, x, y, r, '#ffe45c');
    ctx.strokeStyle = '#f2b705';
    ctx.lineWidth = 3;
    ctx.stroke();
    D.circle(ctx, x - r * 0.33, y - r * 0.1, r * 0.09, '#6b4a00');
    D.circle(ctx, x + r * 0.33, y - r * 0.1, r * 0.09, '#6b4a00');
    D.circle(ctx, x - r * 0.5, y + r * 0.22, r * 0.12, 'rgba(255,120,80,0.5)');
    D.circle(ctx, x + r * 0.5, y + r * 0.22, r * 0.12, 'rgba(255,120,80,0.5)');
    ctx.beginPath();
    ctx.arc(x, y + r * 0.1, r * 0.35, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = '#6b4a00';
    ctx.stroke();
  };

  D.cloud = function (ctx, x, y, s, color) {
    ctx.fillStyle = color || '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 24 * s, 0, Math.PI * 2);
    ctx.arc(x + 28 * s, y - 14 * s, 30 * s, 0, Math.PI * 2);
    ctx.arc(x + 62 * s, y - 4 * s, 26 * s, 0, Math.PI * 2);
    ctx.arc(x + 86 * s, y + 6 * s, 18 * s, 0, Math.PI * 2);
    ctx.rect(x, y, 86 * s, 24 * s);
    ctx.fill();
  };

  // Gentle rolling hills across the whole width (offset for parallax).
  D.hills = function (ctx, offset, y, color, amp, wave) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, M.H);
    for (let x = 0; x <= M.W; x += 16) {
      ctx.lineTo(x, y + Math.sin((x + offset) / wave) * amp + Math.sin((x + offset) / (wave * 0.43)) * amp * 0.4);
    }
    ctx.lineTo(M.W, M.H);
    ctx.fill();
  };

  // Small far-away windmill silhouette.
  D.miniMill = function (ctx, x, y, s, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-8, -50);
    ctx.lineTo(8, -50);
    ctx.lineTo(14, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -50, 9, Math.PI, 0);
    ctx.fill();
    ctx.translate(0, -52);
    ctx.rotate(angle);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillRect(-1.5, -44, 3, 44);
      ctx.fillRect(2, -42, 8, 32);
    }
    ctx.restore();
  };
})(window.Molen);
