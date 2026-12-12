// Things for the corn mill chapter: field, birds, harvest, milling and the bakery.
(function (M) {
  const D = M.draw;
  const fillStroke = D.fillStroke;

  // ---------- field ----------

  // A plot of soil, (x, y) = top center, w = width.
  D.plot = function (ctx, x, y, w, wet) {
    D.rr(ctx, x - w / 2, y, w, 26, 10);
    fillStroke(ctx, wet ? '#5d3d22' : '#8a5d36', '#4a2f19', 2);
    ctx.strokeStyle = wet ? 'rgba(30,20,10,0.35)' : 'rgba(60,35,15,0.35)';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + 8, y + 13 + i * 7);
      ctx.lineTo(x + w / 2 - 8, y + 13 + i * 7);
      ctx.stroke();
    }
  };

  // Seeds lying on a plot.
  D.seeds = function (ctx, x, y, w) {
    for (let i = 0; i < 9; i++) {
      D.ellipse(ctx, x - w / 2 + 10 + D.rand(i * 3.1 + x) * (w - 20), y + 6 + D.rand(i * 7.7 + x) * 14, 2.5, 3.5, '#e8c15a');
    }
  };

  // Wheat plants on a plot: grow 0 (sprout) .. 1 (tall), ripe 0 (green) .. 1 (golden).
  D.wheatPlants = function (ctx, x, y, w, grow, ripe, t, cut) {
    const n = Math.max(3, Math.round(w / 14));
    const h = 14 + grow * 96;
    const stem = ripe > 0.5 ? '#c99522' : '#5fae3c';
    const ear = ripe > 0.5 ? '#f2c14e' : (ripe > 0 ? '#c8d65a' : '#7cc75a');
    for (let i = 0; i < n; i++) {
      const px = x - w / 2 + 8 + (i + 0.5) * (w - 16) / n;
      const sway = Math.sin((t || 0) * 2 + px * 0.05) * (3 + grow * 4);
      const ph = cut ? 10 : h * (0.85 + D.rand(px) * 0.25);
      ctx.strokeStyle = stem;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, y + 4);
      ctx.quadraticCurveTo(px, y - ph * 0.5, px + sway, y - ph);
      ctx.stroke();
      if (cut) continue;
      if (grow < 0.45) {
        // young leaves
        D.ellipse(ctx, px + sway - 4, y - ph + 4, 4, 7, '#7cc75a');
        D.ellipse(ctx, px + sway + 4, y - ph + 6, 4, 7, '#6cbb4a');
      } else {
        for (let k = 0; k < 4; k++) {
          D.ellipse(ctx, px + sway - 3, y - ph - k * 6 + 6, 2.6, 4.5, ear);
          D.ellipse(ctx, px + sway + 3, y - ph - k * 6 + 4, 2.6, 4.5, ear);
        }
      }
    }
  };

  // Crow, (x, y) = feet. pose: 'sit', 'peck', 'fly'.
  D.crow = function (ctx, x, y, facing, t, pose) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing || 1, 1);
    const flap = Math.sin((t || 0) * 18);
    if (pose === 'fly') {
      ctx.fillStyle = '#2b2b38';
      ctx.beginPath();
      ctx.moveTo(-10, -14); ctx.lineTo(-30, -14 - flap * 16); ctx.lineTo(4, -12);
      ctx.moveTo(-6, -14); ctx.lineTo(10, -14 - flap * 20); ctx.lineTo(6, -10);
      ctx.fill();
    }
    const peck = pose === 'peck' ? Math.max(0, Math.sin((t || 0) * 10)) * 8 : 0;
    D.ellipse(ctx, 0, -14, 16, 11, '#2b2b38');
    ctx.fillStyle = '#2b2b38';
    ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(-26, -22); ctx.lineTo(-24, -10); ctx.fill();
    D.circle(ctx, 13, -22 + peck, 8, '#2b2b38');
    D.circle(ctx, 16, -24 + peck, 2.2, '#ffffff');
    ctx.fillStyle = '#ffb300';
    ctx.beginPath(); ctx.moveTo(20, -24 + peck); ctx.lineTo(30, -20 + peck); ctx.lineTo(20, -18 + peck); ctx.fill();
    if (pose !== 'fly') {
      ctx.strokeStyle = '#ffb300';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-3, -4); ctx.lineTo(-3, 0); ctx.moveTo(4, -4); ctx.lineTo(4, 0); ctx.stroke();
    }
    ctx.restore();
  };

  // Water pump, (x, y) = foot.
  D.waterPump = function (ctx, x, y, t) {
    D.rr(ctx, x - 12, y - 90, 24, 90, 6);
    fillStroke(ctx, '#3f7d4a', '#24502c', 3);
    ctx.fillStyle = '#24502c';
    ctx.fillRect(x + 10, y - 70, 22, 8);
    ctx.save();
    ctx.translate(x, y - 88);
    ctx.rotate(-0.4 + Math.sin((t || 0) * 0) * 0);
    ctx.fillStyle = '#5e3e20';
    ctx.fillRect(-36, -4, 40, 7);
    ctx.restore();
    D.circle(ctx, x, y - 92, 7, '#d9b04a');
    D.rr(ctx, x + 18, y - 20, 36, 20, 4);
    fillStroke(ctx, '#9e9e9e', '#616161', 2);
  };

  // ---------- harvest ----------

  // A standing sheaf (schoof) of wheat, (x, y) = foot.
  D.sheaf = function (ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s || 1, s || 1);
    ctx.fillStyle = '#d9a52e';
    ctx.beginPath();
    ctx.moveTo(-16, 0); ctx.lineTo(-6, -30); ctx.lineTo(-14, -56); ctx.lineTo(14, -56);
    ctx.lineTo(6, -30); ctx.lineTo(16, 0);
    ctx.closePath();
    fillStroke(ctx, '#e0ad3a', '#a77a17', 2);
    for (let i = -12; i <= 12; i += 6) D.ellipse(ctx, i, -60, 4, 7, '#f2c14e');
    ctx.fillStyle = '#a0522d';
    ctx.fillRect(-8, -34, 16, 6);
    ctx.restore();
  };

  // Hay cart with a number of sheaves on it, (x, y) = ground under the wheels.
  D.hayCart = function (ctx, x, y, sheaves) {
    ctx.strokeStyle = '#6d4520';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x + 70, y - 40); ctx.lineTo(x + 120, y - 20); ctx.stroke();
    for (let i = 0; i < (sheaves || 0); i++) {
      const row = Math.floor(i / 4), col = i % 4;
      ctx.save();
      ctx.translate(x - 48 + col * 32 + row * 14, y - 54 - row * 30);
      ctx.rotate(-1.4);
      D.sheaf(ctx, 0, 0, 0.62);
      ctx.restore();
    }
    D.rr(ctx, x - 80, y - 60, 160, 24, 4);
    fillStroke(ctx, '#b07a43', '#6d4520', 3);
    ctx.fillStyle = '#6d4520';
    for (let i = -76; i <= 70; i += 36) ctx.fillRect(i + x, y - 82, 5, 24);
    [-48, 48].forEach(function (wx) {
      D.circle(ctx, x + wx, y - 22, 22, '#8a5a32');
      ctx.strokeStyle = '#5e3e20';
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(x + wx + Math.cos(k * Math.PI / 4) * 20, y - 22 + Math.sin(k * Math.PI / 4) * 20);
        ctx.lineTo(x + wx - Math.cos(k * Math.PI / 4) * 20, y - 22 - Math.sin(k * Math.PI / 4) * 20);
        ctx.stroke();
      }
      D.circle(ctx, x + wx, y - 22, 5, '#5e3e20');
    });
  };

  // Scythe held by the child: origin at the hands. swing 0..1.
  D.scythe = function (ctx, x, y, facing, swing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing || 1, 1);
    ctx.rotate(-0.9 + (swing || 0) * 1.9);
    ctx.fillStyle = '#9a6b3f';
    ctx.fillRect(-3, -40, 6, 70);
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.quadraticCurveTo(30, 40, 54, 22);
    ctx.quadraticCurveTo(30, 32, 2, 24);
    ctx.closePath();
    fillStroke(ctx, '#cfd8dc', '#78909c', 2);
    ctx.restore();
  };

  // ---------- milling ----------

  // Grain sack, (x, y) = foot center.
  D.grainSack = function (ctx, x, y, s, label) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s || 1, s || 1);
    ctx.beginPath();
    ctx.moveTo(-18, 0); ctx.quadraticCurveTo(-24, -26, -14, -40); ctx.lineTo(-8, -48);
    ctx.lineTo(8, -48); ctx.lineTo(14, -40); ctx.quadraticCurveTo(24, -26, 18, 0);
    ctx.closePath();
    fillStroke(ctx, label === 'MEEL' ? '#f5efe0' : '#d9c08a', '#8a7448', 2);
    ctx.fillStyle = '#8a7448';
    ctx.fillRect(-9, -46, 18, 4);
    ctx.fillStyle = label === 'MEEL' ? '#c99522' : '#8a7448';
    ctx.font = M.font(10);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label || 'GRAAN', 0, -20);
    ctx.restore();
  };

  // Hopper (trechter) on legs with a fill level 0..1, (x, y) = foot center.
  D.hopper = function (ctx, x, y, level, t) {
    ctx.fillStyle = '#6d4520';
    ctx.fillRect(x - 34, y - 70, 8, 70);
    ctx.fillRect(x + 26, y - 70, 8, 70);
    // millstones underneath
    D.rr(ctx, x - 40, y - 64, 80, 14, 5);
    fillStroke(ctx, '#9e9e9e', '#616161', 2);
    D.rr(ctx, x - 40, y - 50, 80, 14, 5);
    fillStroke(ctx, '#8d8d8d', '#616161', 2);
    // funnel
    ctx.beginPath();
    ctx.moveTo(x - 46, y - 140); ctx.lineTo(x + 46, y - 140); ctx.lineTo(x + 10, y - 74); ctx.lineTo(x - 10, y - 74);
    ctx.closePath();
    fillStroke(ctx, '#b07a43', '#6d4520', 3);
    if (level > 0.01) {
      // grain inside, seen through the open top
      const top = y - 76 - level * 60;
      const half = 10 + (y - 74 - top) * 36 / 66;
      ctx.beginPath();
      ctx.moveTo(x - half, top); ctx.lineTo(x + half, top); ctx.lineTo(x + 10, y - 76); ctx.lineTo(x - 10, y - 76);
      ctx.closePath();
      ctx.fillStyle = '#e8c15a';
      ctx.fill();
      ctx.fillStyle = '#c99522';
      for (let i = 0; i < 6; i++) D.circle(ctx, x - half * 0.7 + i * half * 0.28, top + 3, 2, '#c99522');
    }
  };

  // ---------- bakery ----------

  D.bowl = function (ctx, x, y, s, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s || 1, s || 1);
    if (fill) {
      ctx.beginPath();
      ctx.ellipse(0, -36, 46, 14 + fill * 8, 0, Math.PI, 0);
      ctx.fillStyle = '#e9c48a';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-56, -38); ctx.quadraticCurveTo(-50, 0, 0, 0); ctx.quadraticCurveTo(50, 0, 56, -38);
    ctx.closePath();
    fillStroke(ctx, '#5c8fd6', '#2c5aa0', 3);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-40, -22); ctx.lineTo(40, -22); ctx.stroke();
    ctx.restore();
  };

  D.butter = function (ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s || 1, s || 1);
    D.rr(ctx, -22, -18, 44, 18, 4);
    fillStroke(ctx, '#fff3a6', '#c9b24a', 2);
    D.rr(ctx, -22, -18, 18, 18, 4);
    fillStroke(ctx, '#e0e0e0', '#9e9e9e', 2);
    ctx.restore();
  };

  D.sugar = function (ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s || 1, s || 1);
    D.rr(ctx, -16, -40, 32, 40, 4);
    fillStroke(ctx, '#ffffff', '#90a4ae', 2);
    ctx.fillStyle = '#e53935';
    ctx.fillRect(-16, -28, 32, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = M.font(8);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SUIKER', 0, -22);
    ctx.restore();
  };

  // Jar of speculaas spices (kaneel, kruidnagel...).
  D.spices = function (ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s || 1, s || 1);
    D.rr(ctx, -14, -36, 28, 36, 6);
    fillStroke(ctx, 'rgba(220,240,255,0.9)', '#78909c', 2);
    ctx.fillStyle = '#a0522d';
    ctx.fillRect(-12, -24, 24, 22);
    D.rr(ctx, -15, -44, 30, 10, 3);
    fillStroke(ctx, '#e53935', '#8e1f1c', 2);
    // cinnamon sticks
    ctx.fillStyle = '#7b3f1d';
    ctx.fillRect(-6, -30, 4, 18);
    ctx.fillRect(2, -28, 4, 16);
    ctx.restore();
  };

  // The shape pressed into a speculaas: 'molen', 'poppetje' or 'paard'. Line drawing around (0,0), size ~40.
  D.speculaasShape = function (ctx, shape, color, w) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w || 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (shape === 'molen') {
      ctx.moveTo(-8, 22); ctx.lineTo(-5, -4); ctx.lineTo(5, -4); ctx.lineTo(8, 22);
      ctx.moveTo(-18, -20); ctx.lineTo(18, 12);
      ctx.moveTo(18, -20); ctx.lineTo(-18, 12);
      ctx.moveTo(-3, 22); ctx.lineTo(-3, 14); ctx.lineTo(3, 14); ctx.lineTo(3, 22);
    } else if (shape === 'poppetje') {
      ctx.arc(0, -14, 7, 0, Math.PI * 2);
      ctx.moveTo(0, -7); ctx.lineTo(0, 10);
      ctx.moveTo(-12, -2); ctx.lineTo(12, -2);
      ctx.moveTo(0, 10); ctx.lineTo(-8, 24);
      ctx.moveTo(0, 10); ctx.lineTo(8, 24);
    } else {
      // horse
      ctx.moveTo(-14, -2); ctx.lineTo(10, -2); ctx.lineTo(14, -14); ctx.lineTo(22, -10);
      ctx.moveTo(14, -14); ctx.lineTo(12, -20);
      ctx.moveTo(-14, -2); ctx.lineTo(-14, 8); ctx.lineTo(10, 8); ctx.lineTo(10, -2);
      ctx.moveTo(-12, 8); ctx.lineTo(-14, 22);
      ctx.moveTo(-4, 8); ctx.lineTo(-4, 22);
      ctx.moveTo(4, 8); ctx.lineTo(4, 22);
      ctx.moveTo(10, 8); ctx.lineTo(12, 22);
      ctx.moveTo(-14, -2); ctx.lineTo(-22, 6);
    }
    ctx.stroke();
  };

  // A speculaas biscuit. bake 0 (raw dough) .. 1 (golden) .. 2 (burnt).
  D.speculaas = function (ctx, x, y, s, shape, bake) {
    const b = bake === undefined ? 1 : bake;
    let col;
    if (b <= 1) col = mixColor('#efd2a0', '#c68642', b);
    else col = mixColor('#c68642', '#3e2312', Math.min(1, (b - 1) * 2));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s || 1, s || 1);
    D.rr(ctx, -26, -34, 52, 68, 10);
    fillStroke(ctx, col, 'rgba(70,40,15,0.6)', 3);
    D.speculaasShape(ctx, shape, 'rgba(70,40,15,0.55)', 3.5);
    ctx.restore();
  };

  function mixColor(a, b, k) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(M.lerp(pa >> 16, pb >> 16, k));
    const g = Math.round(M.lerp((pa >> 8) & 255, (pb >> 8) & 255, k));
    const bl = Math.round(M.lerp(pa & 255, pb & 255, k));
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  D.mixColor = mixColor;

  // Wooden speculaas board with three carved shapes; sel = highlighted index.
  D.speculaasBoard = function (ctx, x, y, shapes, sel, t) {
    D.rr(ctx, x - 150, y - 60, 300, 120, 14);
    fillStroke(ctx, '#9a6b3f', '#5e3e20', 4);
    ctx.strokeStyle = 'rgba(60,35,15,0.25)';
    ctx.lineWidth = 2;
    for (let i = -40; i <= 40; i += 20) { ctx.beginPath(); ctx.moveTo(x - 140, y + i); ctx.lineTo(x + 140, y + i + 4); ctx.stroke(); }
    shapes.forEach(function (sh, i) {
      const cx = x - 96 + i * 96;
      D.rr(ctx, cx - 30, y - 42, 60, 84, 10);
      fillStroke(ctx, '#7a5230', i === sel ? '#ffd52e' : '#4a2f19', i === sel ? 5 : 2);
      ctx.save();
      ctx.translate(cx, y);
      D.speculaasShape(ctx, sh, '#d9b07a', 4);
      ctx.restore();
    });
  };

  // Oven with a window, (x, y) = foot. glow when on.
  D.oven = function (ctx, x, y, on, t) {
    D.rr(ctx, x - 90, y - 190, 180, 190, 14);
    fillStroke(ctx, '#b5523b', '#7c3324', 4);
    ctx.strokeStyle = 'rgba(90,30,20,0.3)';
    ctx.lineWidth = 1.5;
    for (let r = y - 176; r < y; r += 14) { ctx.beginPath(); ctx.moveTo(x - 88, r); ctx.lineTo(x + 88, r); ctx.stroke(); }
    ctx.beginPath();
    ctx.arc(x, y - 70, 56, Math.PI, 0);
    ctx.lineTo(x + 56, y - 30);
    ctx.lineTo(x - 56, y - 30);
    ctx.closePath();
    const flick = on ? 0.75 + Math.sin((t || 0) * 12) * 0.1 : 0;
    ctx.fillStyle = on ? 'rgba(255,140,40,' + flick + ')' : '#2b1d12';
    ctx.fill();
    ctx.strokeStyle = '#4a2f19';
    ctx.lineWidth = 4;
    ctx.stroke();
  };

  // ---------- icons ----------

  D.icons.crow = function (ctx) { D.crow(ctx, -4, 18, 1, 0, 'sit'); };
  D.icons.can = function (ctx) {
    D.rr(ctx, -14, -10, 28, 26, 5);
    fillStroke(ctx, '#78a9d6', '#3d6f9e', 2);
    ctx.strokeStyle = '#3d6f9e';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(26, -16); ctx.stroke();
    ctx.beginPath(); ctx.arc(-2, -12, 10, Math.PI, 0); ctx.stroke();
  };
  D.icons.sheaf = function (ctx) { D.sheaf(ctx, 0, 24, 0.75); };
  D.icons.scythe = function (ctx) { D.scythe(ctx, -6, -6, 1, 0.3); };
  D.icons.sack = function (ctx) { D.grainSack(ctx, 0, 22, 0.9); };
  D.icons.flourbag = function (ctx) { D.grainSack(ctx, 0, 22, 0.9, 'MEEL'); };
  D.icons.butter = function (ctx) { D.butter(ctx, 0, 10, 1); };
  D.icons.sugar = function (ctx) { D.sugar(ctx, 0, 20, 1); };
  D.icons.spices = function (ctx) { D.spices(ctx, 0, 22, 1); };
  D.icons.bowl = function (ctx) { D.bowl(ctx, 0, 18, 0.45, 1); };
  D.icons.oven = function (ctx) { ctx.scale(0.22, 0.22); D.oven(ctx, 0, 100, true, 0); };
})(window.Molen);
