// Things for the sawmill and corn mill chapters: forest, animals, tools, food.
(function (M) {
  const D = M.draw;
  const fillStroke = D.fillStroke;

  // ---------- forest ----------

  // Big forest tree, (x, y) = foot of the trunk. kind 0 = leafy, 1 = pine.
  D.forestTree = function (ctx, x, y, s, kind, ribbon, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(-14, -150, 28, 150);
    ctx.strokeStyle = 'rgba(50,30,15,0.35)';
    ctx.lineWidth = 2;
    for (let i = -8; i <= 8; i += 8) { ctx.beginPath(); ctx.moveTo(i, -2); ctx.lineTo(i + 2, -140); ctx.stroke(); }
    if (kind === 1) {
      [[-150, 70], [-200, 58], [-245, 44]].forEach(function (l) {
        ctx.beginPath();
        ctx.moveTo(-l[1] - 6, l[0] + 40);
        ctx.lineTo(0, l[0] - 50);
        ctx.lineTo(l[1] + 6, l[0] + 40);
        ctx.closePath();
        fillStroke(ctx, '#2e7d4f', '#1f5a37', 2);
      });
    } else {
      D.circle(ctx, 0, -205, 70, '#3f9a3a');
      D.circle(ctx, -50, -170, 48, '#4caf45');
      D.circle(ctx, 52, -172, 50, '#45a33f');
      D.circle(ctx, 14, -248, 44, '#5cbf50');
    }
    if (ribbon) {
      // red ribbon: "this tree may be cut"
      const flap = Math.sin((t || 0) * 6) * 4;
      ctx.fillStyle = '#e53935';
      ctx.fillRect(-15, -86, 30, 12);
      ctx.beginPath();
      ctx.moveTo(14, -82); ctx.lineTo(34, -70 + flap); ctx.lineTo(30, -62 + flap); ctx.lineTo(12, -76);
      ctx.moveTo(14, -80); ctx.lineTo(40, -84 + flap); ctx.lineTo(38, -74 + flap); ctx.lineTo(12, -74);
      ctx.fill();
    }
    ctx.restore();
  };

  // A notch in the trunk while chopping (0..1).
  D.notch = function (ctx, x, y, s, amount) {
    if (amount <= 0) return;
    ctx.fillStyle = '#f2d39b';
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y - 40 * s);
    ctx.lineTo(x - 14 * s + 18 * s * amount, y - 32 * s);
    ctx.lineTo(x - 14 * s, y - 24 * s);
    ctx.fill();
  };

  D.stump = function (ctx, x, y, s) {
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(x - 15 * s, y - 22 * s, 30 * s, 22 * s);
    D.ellipse(ctx, x, y - 22 * s, 15 * s, 6 * s, '#e8c48a');
    ctx.strokeStyle = '#b8894f';
    ctx.lineWidth = 1.5;
    D.ellipse(ctx, x, y - 22 * s, 8 * s, 3 * s);
    ctx.stroke();
  };

  // Log lying on the ground, (x, y) = center bottom.
  D.log = function (ctx, x, y, len, r, color) {
    D.rr(ctx, x - len / 2, y - r * 2, len, r * 2, r);
    fillStroke(ctx, color || '#8a5a32', '#5e3e20', 2);
    D.ellipse(ctx, x + len / 2 - r * 0.4, y - r, r * 0.55, r, '#e8c48a');
    ctx.strokeStyle = '#b8894f';
    ctx.lineWidth = 1.5;
    D.ellipse(ctx, x + len / 2 - r * 0.4, y - r, r * 0.25, r * 0.5);
    ctx.stroke();
  };

  D.fern = function (ctx, x, y, s) {
    ctx.strokeStyle = '#3d8b3d';
    ctx.lineWidth = 3 * s;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + i * 12 * s, y - 30 * s, x + i * 22 * s, y - 18 * s);
      ctx.stroke();
    }
  };

  D.mushroom = function (ctx, x, y, s) {
    ctx.fillStyle = '#fff5e0';
    ctx.fillRect(x - 3 * s, y - 12 * s, 6 * s, 12 * s);
    ctx.beginPath();
    ctx.arc(x, y - 12 * s, 10 * s, Math.PI, 0);
    ctx.fillStyle = '#e53935';
    ctx.fill();
    D.circle(ctx, x - 4 * s, y - 16 * s, 2 * s, '#ffffff');
    D.circle(ctx, x + 4 * s, y - 15 * s, 1.6 * s, '#ffffff');
  };

  // Hedgehog, (x, y) = feet center.
  D.hedgehog = function (ctx, x, y, facing, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing || 1, 1);
    const step = Math.sin((t || 0) * 10) * 2;
    ctx.fillStyle = '#5a3d2b';
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      const r = i % 2 ? 22 : 30;
      ctx.lineTo(Math.cos(a) * r - 2, -4 + Math.sin(a) * r * 0.75);
    }
    ctx.closePath();
    ctx.fill();
    D.ellipse(ctx, 18, -8, 12, 8, '#c49a6c');
    D.circle(ctx, 29, -9, 3, '#222');
    D.circle(ctx, 20, -11, 2, '#222');
    ctx.fillStyle = '#3a2618';
    ctx.fillRect(-12 + step, -4, 5, 5);
    ctx.fillRect(8 - step, -4, 5, 5);
    ctx.restore();
  };

  // ---------- vehicles ----------

  // Tractor, (x, y) = ground under the rear wheel center. facing 1 = right.
  D.tractor = function (ctx, x, y, s, wheelAngle, facing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * (facing || 1), s);
    // body
    D.rr(ctx, -10, -78, 110, 38, 8);
    fillStroke(ctx, '#d32f2f', '#8e1f1c', 3);
    D.rr(ctx, 60, -96, 40, 22, 6);
    fillStroke(ctx, '#d32f2f', '#8e1f1c', 3);
    ctx.fillStyle = '#424242';
    ctx.fillRect(84, -118, 7, 24); // exhaust
    // cabin
    ctx.beginPath();
    ctx.moveTo(-26, -78); ctx.lineTo(-22, -146); ctx.lineTo(40, -146); ctx.lineTo(46, -78);
    ctx.closePath();
    fillStroke(ctx, '#d32f2f', '#8e1f1c', 3);
    D.rr(ctx, -14, -136, 48, 46, 6);
    fillStroke(ctx, '#bfe3ff', '#ffffff', 3);
    // wheels
    function wheel(wx, r) {
      ctx.save();
      ctx.translate(wx, -r);
      ctx.rotate(wheelAngle || 0);
      D.circle(ctx, 0, 0, r, '#2b2b2b');
      D.circle(ctx, 0, 0, r * 0.55, '#fdd835');
      ctx.strokeStyle = '#2b2b2b';
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath(); ctx.moveTo(-r * 0.5, 0); ctx.lineTo(r * 0.5, 0); ctx.stroke();
      }
      ctx.restore();
    }
    wheel(0, 40);
    wheel(84, 24);
    ctx.restore();
  };

  // Trailer behind the tractor, (x, y) = ground under its wheel. logs = how many on it.
  D.trailer = function (ctx, x, y, s, wheelAngle, logs, facing) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * (facing || 1), s);
    ctx.strokeStyle = '#424242';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(70, -36); ctx.lineTo(118, -36); ctx.stroke();
    D.rr(ctx, -90, -56, 160, 20, 4);
    fillStroke(ctx, '#2e7d32', '#1b5e20', 3);
    ctx.fillStyle = '#1b5e20';
    for (let i = -90; i <= 70; i += 40) ctx.fillRect(i, -82, 6, 28);
    // logs stacked on top of each other
    for (let i = 0; i < (logs || 0); i++) {
      D.log(ctx, -10 + (i % 2) * 8, -56 - i * 20, 150, 10, i % 2 ? '#946338' : '#8a5a32');
    }
    ctx.save();
    ctx.translate(-10, -26);
    ctx.rotate(wheelAngle || 0);
    D.circle(ctx, 0, 0, 26, '#2b2b2b');
    D.circle(ctx, 0, 0, 13, '#fdd835');
    ctx.restore();
    ctx.restore();
  };

  // Woolly sheep, (x, y) = feet center. s = scale.
  D.sheep = function (ctx, x, y, s, facing, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * (facing || 1), s);
    const step = Math.sin((t || 0) * 9) * 3;
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(-20 + step, -16, 6, 16);
    ctx.fillRect(-8 - step, -16, 6, 16);
    ctx.fillRect(8 + step, -16, 6, 16);
    ctx.fillRect(18 - step, -16, 6, 16);
    [[-18, -30], [-4, -36], [10, -34], [20, -28], [-10, -22], [6, -22]].forEach(function (c) {
      D.circle(ctx, c[0], c[1], 14, '#fbfbf5');
    });
    ctx.strokeStyle = '#d8d8cc';
    ctx.lineWidth = 2;
    D.circle(ctx, -4, -30, 22);
    ctx.stroke();
    D.ellipse(ctx, 34, -34, 10, 13, '#3a3a3a');
    D.ellipse(ctx, 27, -44, 6, 3, '#3a3a3a');
    D.circle(ctx, 37, -37, 2.5, '#ffffff');
    ctx.restore();
  };

  // Sign with a picture: kind 'bump' (hobbel), 'sheep', 'slow'. (x, y) = foot of the pole.
  D.roadSign = function (ctx, x, y, kind, t) {
    ctx.fillStyle = '#9e9e9e';
    ctx.fillRect(x - 3, y - 110, 6, 110);
    ctx.save();
    ctx.translate(x, y - 130);
    if (kind === 'slow') {
      D.circle(ctx, 0, 0, 30, '#ffffff');
      ctx.strokeStyle = '#e53935';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.fillStyle = '#222';
      ctx.font = M.font(15);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Rustig', 0, 1);
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -32); ctx.lineTo(32, 24); ctx.lineTo(-32, 24);
      ctx.closePath();
      ctx.lineJoin = 'round';
      fillStroke(ctx, '#ffffff', '#e53935', 7);
      if (kind === 'sheep') {
        D.sheep(ctx, -3, 16, 0.42, 1, 0);
      } else {
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.moveTo(-18, 14); ctx.quadraticCurveTo(-9, -2, 0, 14); ctx.quadraticCurveTo(9, -2, 18, 14);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  };

  // ---------- icons ----------

  D.icons.axe = function (ctx) {
    ctx.rotate(0.5);
    D.rr(ctx, -4, -16, 8, 40, 3);
    fillStroke(ctx, '#b07a43', '#6d4520', 2);
    ctx.beginPath();
    ctx.moveTo(2, -20); ctx.quadraticCurveTo(26, -20, 24, -2); ctx.lineTo(2, -6);
    ctx.closePath();
    fillStroke(ctx, '#90a4ae', '#546e7a', 3);
  };

  D.icons.log = function (ctx) {
    ctx.rotate(-0.25);
    D.log(ctx, 0, 12, 44, 11);
  };

  // Winch drum with a crank and rope.
  D.icons.winch = function (ctx) {
    ctx.fillStyle = '#6d4520';
    ctx.fillRect(-20, -6, 6, 28);
    ctx.fillRect(14, -6, 6, 28);
    D.circle(ctx, 0, 0, 13, '#9a6b3f');
    ctx.strokeStyle = '#424242';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12, -16); ctx.lineTo(20, -12); ctx.stroke();
    ctx.strokeStyle = '#c9a66b';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-20, -24); ctx.stroke();
  };

  D.icons.tree = function (ctx) {
    D.forestTree(ctx, 0, 22, 0.16, 0, true, 0);
  };

  D.icons.tractor = function (ctx) {
    D.tractor(ctx, -14, 20, 0.3, 0, 1);
  };

  D.icons.seed = function (ctx) {
    D.rr(ctx, -16, -14, 32, 34, 6);
    fillStroke(ctx, '#e8d3a8', '#a08a5c', 3);
    ctx.fillStyle = '#a08a5c';
    ctx.fillRect(-16, -18, 32, 8);
    ctx.fillStyle = '#c99522';
    [[-6, 2], [5, 4], [-2, 12], [8, 13], [-9, 12]].forEach(function (p) {
      D.ellipse(ctx, p[0], p[1], 3, 4.5, '#c99522');
    });
  };

  D.icons.wheat = function (ctx) {
    ctx.strokeStyle = '#c99522';
    ctx.lineWidth = 3;
    [-10, 0, 10].forEach(function (dx, i) {
      ctx.beginPath(); ctx.moveTo(dx * 0.4, 22); ctx.lineTo(dx, -8); ctx.stroke();
      for (let k = 0; k < 4; k++) {
        D.ellipse(ctx, dx - 4, -6 - k * 6 - i, 3, 5, '#f2c14e');
        D.ellipse(ctx, dx + 4, -6 - k * 6 - i, 3, 5, '#f2c14e');
      }
    });
  };

  D.icons.flour = function (ctx) {
    ctx.beginPath();
    ctx.moveTo(-16, -12); ctx.quadraticCurveTo(-22, 20, -14, 22); ctx.lineTo(14, 22);
    ctx.quadraticCurveTo(22, 20, 16, -12); ctx.closePath();
    fillStroke(ctx, '#f5efe0', '#a08a5c', 3);
    ctx.beginPath();
    ctx.moveTo(-14, -12); ctx.lineTo(-8, -20); ctx.lineTo(0, -14); ctx.lineTo(8, -20); ctx.lineTo(14, -12);
    fillStroke(ctx, '#f5efe0', '#a08a5c', 3);
    ctx.fillStyle = '#c99522';
    ctx.font = M.font(12);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MEEL', 0, 6);
  };

  // Speculaas biscuit with a little mill on it.
  D.icons.speculaas = function (ctx) {
    D.rr(ctx, -16, -22, 32, 44, 8);
    fillStroke(ctx, '#c68642', '#8a5a2b', 3);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7, 14); ctx.lineTo(-4, -4); ctx.lineTo(4, -4); ctx.lineTo(7, 14);
    ctx.moveTo(-12, -16); ctx.lineTo(12, 8);
    ctx.moveTo(12, -16); ctx.lineTo(-12, 8);
    ctx.stroke();
  };
})(window.Molen);
