// Key caps and icons. Other files can add icons with Molen.draw.icons.name = function (ctx) {...}.
(function (M) {
  const D = M.draw;
  const fillStroke = D.fillStroke;

  // ---------- icons ----------

  // Keyboard key cap with a label.
  D.keycap = function (ctx, x, y, label, size) {
    const w = label.length > 2 ? size * 2.4 : size;
    D.rr(ctx, x - w / 2, y - size / 2 + 4, w, size, 8);
    fillStroke(ctx, '#9aa4b5');
    D.rr(ctx, x - w / 2, y - size / 2, w, size, 8);
    fillStroke(ctx, '#ffffff', '#6b7588', 2);
    ctx.fillStyle = '#2b3445';
    ctx.font = M.font(size * 0.48);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 1);
  };

  // Simple icons centered at (x, y), roughly 'size' wide.
  D.icon = function (ctx, name, x, y, size) {
    const s = size / 48;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (D.icons[name]) {
      D.icons[name](ctx);
      ctx.restore();
      return;
    }
    switch (name) {
      case 'key':
        ctx.rotate(-0.5);
        D.circle(ctx, -12, 0, 11, '#ffc928');
        ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 3; ctx.stroke();
        D.circle(ctx, -12, 0, 4.5, '#fff8dc');
        ctx.fillStyle = '#ffc928';
        ctx.fillRect(-2, -4, 26, 8);
        ctx.fillRect(14, 2, 5, 9);
        ctx.fillRect(20, 2, 4, 7);
        ctx.strokeRect(-2, -4, 26, 8);
        break;
      case 'hammer':
        ctx.rotate(0.6);
        D.rr(ctx, -4, -6, 8, 30, 3);
        fillStroke(ctx, '#b07a43', '#6d4520', 2);
        D.rr(ctx, -16, -20, 32, 14, 3);
        fillStroke(ctx, '#90a4ae', '#546e7a', 3);
        break;
      case 'oil':
        D.rr(ctx, -14, -6, 26, 24, 5);
        fillStroke(ctx, '#2e9d5b', '#1b5e3a', 3);
        ctx.beginPath();
        ctx.moveTo(10, -2); ctx.lineTo(24, -16); ctx.lineTo(27, -13); ctx.lineTo(14, 4);
        ctx.closePath();
        fillStroke(ctx, '#2e9d5b', '#1b5e3a', 2);
        D.rr(ctx, -8, -14, 14, 9, 3);
        fillStroke(ctx, '#9e9e9e', '#616161', 2);
        ctx.strokeStyle = '#1b5e3a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-16, 6, 7, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
        D.ellipse(ctx, 26, -8, 2.5, 4, '#c79a2a');
        break;
      case 'plank':
        ctx.rotate(-0.3);
        D.rr(ctx, -24, -7, 48, 14, 3);
        fillStroke(ctx, '#c58b4f', '#7a5028', 2);
        ctx.strokeStyle = 'rgba(122,80,40,0.6)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-18, -2); ctx.lineTo(12, -2); ctx.moveTo(-8, 3); ctx.lineTo(18, 3); ctx.stroke();
        break;
      case 'cloth':
        ctx.beginPath();
        ctx.moveTo(-18, -18); ctx.lineTo(18, -18); ctx.quadraticCurveTo(10, 0, 18, 18);
        ctx.lineTo(-18, 18); ctx.quadraticCurveTo(-10, 0, -18, -18);
        fillStroke(ctx, '#fbf3e0', '#a08a5c', 3);
        break;
      case 'star':
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 10 : 22;
          const a = -Math.PI / 2 + i * Math.PI / 5;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        fillStroke(ctx, '#ffd52e', '#e09b00', 3);
        break;
      case 'home':
        ctx.beginPath();
        ctx.moveTo(-18, -2); ctx.lineTo(0, -18); ctx.lineTo(18, -2);
        ctx.lineTo(13, -2); ctx.lineTo(13, 16); ctx.lineTo(-13, 16); ctx.lineTo(-13, -2);
        ctx.closePath();
        fillStroke(ctx, '#ffffff', '#2c3e75', 3);
        D.rr(ctx, -4, 4, 8, 12, 2);
        fillStroke(ctx, '#e94b3c');
        break;
      case 'sound':
      case 'mute':
        ctx.beginPath();
        ctx.moveTo(-16, -6); ctx.lineTo(-8, -6); ctx.lineTo(2, -15); ctx.lineTo(2, 15); ctx.lineTo(-8, 6); ctx.lineTo(-16, 6);
        ctx.closePath();
        fillStroke(ctx, '#2c3e75');
        ctx.strokeStyle = name === 'mute' ? '#e53935' : '#2c3e75';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        if (name === 'mute') {
          ctx.moveTo(8, -8); ctx.lineTo(20, 8); ctx.moveTo(20, -8); ctx.lineTo(8, 8);
        } else {
          ctx.arc(4, 0, 9, -0.9, 0.9);
          ctx.moveTo(10.5, -13);
          ctx.arc(4, 0, 15, -0.9, 0.9);
        }
        ctx.stroke();
        break;
      case 'lock':
        ctx.strokeStyle = '#5f6b7a'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, -6, 10, Math.PI, 0); ctx.stroke();
        D.rr(ctx, -15, -6, 30, 24, 5);
        fillStroke(ctx, '#ffb300', '#a86f00', 2);
        D.circle(ctx, 0, 4, 3.5, '#5a3a00');
        break;
      case 'bulb':
        D.circle(ctx, 0, -5, 14, '#fff176');
        ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 3; ctx.stroke();
        D.rr(ctx, -7, 8, 14, 10, 3);
        fillStroke(ctx, '#9e9e9e', '#616161', 2);
        ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(0, 4); ctx.lineTo(4, -2); ctx.stroke();
        break;
      case 'check':
        D.circle(ctx, 0, 0, 20, '#43a047');
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-9, 1); ctx.lineTo(-2, 8); ctx.lineTo(10, -7); ctx.stroke();
        break;
      case 'puddle':
        D.ellipse(ctx, 0, 6, 22, 10, '#3d86c9');
        D.ellipse(ctx, 0, 4, 17, 7, '#62a9e6');
        break;
      case 'chicken':
        D.chicken(ctx, 2, 18, 1, 0, false);
        break;
      case 'rain':
        D.cloud(ctx, -20, -6, 0.42, '#9aa5b1');
        ctx.strokeStyle = '#1e88e5';
        ctx.lineWidth = 3;
        [-12, 0, 12].forEach(function (dx) {
          ctx.beginPath(); ctx.moveTo(dx + 2, 8); ctx.lineTo(dx - 2, 20); ctx.stroke();
        });
        break;
      case 'compass':
        D.compass(ctx, 0, 0, 21, -0.6, 0.5, false, 0, 0);
        break;
      case 'brake':
        ctx.fillStyle = '#8a5a32';
        ctx.fillRect(-14, -8, 8, 30);
        ctx.strokeStyle = '#c0392b';
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(18, -20); ctx.stroke();
        ctx.strokeStyle = '#6d4520';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(18, -20); ctx.lineTo(20, 20); ctx.stroke();
        D.circle(ctx, -10, -6, 4, '#5e3e20');
        break;
      case 'mill':
        D.windmill(ctx, 0, 22, { scale: 0.1 });
        break;
      default:
        D.circle(ctx, 0, 0, 16, '#ccc');
    }
    ctx.restore();
  };
})(window.Molen);
