// Shared drawing helpers: everything in the game is drawn with code.
(function (M) {
  const D = M.draw = {};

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

  // ---------- characters ----------

  // A child (boy or girl) standing with feet at (x, y). About 105px tall at scale 1.
  // o: { character, facing, moving, walk, air, mood, pose, scale }
  D.kid = function (ctx, x, y, o) {
    o = o || {};
    const girl = o.character === 'girl';
    const s = o.scale || 1;
    const f = o.facing || 1;
    const swing = o.moving ? Math.sin(o.walk || 0) * 0.55 : 0;
    const C = {
      skin: '#f6c9a0',
      shirt: girl ? '#ffcf3f' : '#e94b3c',
      pants: '#3f6fd1',
      shoe: '#5a3a22',
      hair: girl ? '#e0752d' : '#7a4a26',
      cap: '#2c3e75'
    };

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * f, s);

    function limb(hx, hy, ang, len, w, color, endColor, endR) {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(ang);
      D.rr(ctx, -w / 2, 0, w, len, w / 2);
      ctx.fillStyle = color;
      ctx.fill();
      if (endR) {
        D.ellipse(ctx, endR > 6 ? 3 : 0, len, endR, endR > 6 ? 5 : endR, endColor);
      }
      ctx.restore();
    }

    // Arm angles per pose.
    let backArm = swing * 0.8, frontArm = -swing * 0.8;
    if (o.air) { backArm = -2.2; frontArm = -2.6; }
    if (o.pose === 'cheer') { backArm = 2.7; frontArm = -2.7; }
    if (o.pose === 'work') { frontArm = -1.4 + Math.sin((o.t || 0) * 14) * 0.4; }
    if (o.pose === 'reach') { frontArm = -2.0; backArm = -1.7; }

    // back leg + back arm
    limb(-5, -38, o.air ? -0.5 : -swing, 34, 11, '#3561bd', C.shoe, 9);
    limb(-8, -68, backArm, 26, 9, girl ? '#e8b92c' : '#c93b2e', C.skin, 5);

    // torso: shirt + overalls
    D.rr(ctx, -15, -72, 30, 38, 10);
    ctx.fillStyle = C.shirt;
    ctx.fill();
    D.rr(ctx, -13, -56, 26, 22, 5);
    ctx.fillStyle = C.pants;
    ctx.fill();
    ctx.strokeStyle = C.pants;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-9, -56); ctx.lineTo(-9, -70);
    ctx.moveTo(9, -56); ctx.lineTo(9, -70);
    ctx.stroke();
    D.circle(ctx, -9, -58, 2.5, '#ffd700');
    D.circle(ctx, 9, -58, 2.5, '#ffd700');

    // front leg + front arm
    limb(5, -38, o.air ? 0.6 : swing, 34, 11, C.pants, C.shoe, 9);
    limb(8, -68, frontArm, 26, 9, C.shirt, C.skin, 5);

    // hair behind head (girl: braids)
    if (girl) {
      ctx.fillStyle = C.hair;
      D.ellipse(ctx, -18, -78, 6, 11, C.hair);
      D.ellipse(ctx, 17, -76, 6, 11, C.hair);
      D.circle(ctx, -19, -66, 4, '#e94b6b');
      D.circle(ctx, 18, -64, 4, '#e94b6b');
    }

    // head
    D.circle(ctx, 0, -88, 18, C.skin);
    // fringe
    ctx.fillStyle = C.hair;
    ctx.beginPath();
    ctx.ellipse(-2, -98, 17, 8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // ear
    D.circle(ctx, -12, -87, 4, '#eab48a');

    // miller's cap with visor
    ctx.fillStyle = C.cap;
    ctx.beginPath();
    ctx.arc(-1, -97, 17, Math.PI, 0);
    ctx.fill();
    D.ellipse(ctx, 14, -97, 11, 4, '#1f2d57');
    D.circle(ctx, -1, -114, 3.5, '#e94b3c');

    // face
    if (o.mood === 'oops') {
      ctx.strokeStyle = '#2b1d12';
      ctx.lineWidth = 2;
      D.circle(ctx, 4, -89, 3.6);
      ctx.stroke();
      D.circle(ctx, 13, -89, 3.6);
      ctx.stroke();
      D.ellipse(ctx, 9, -79, 3, 4, '#7a2b20');
    } else {
      D.circle(ctx, 4, -89, 2.6, '#2b1d12');
      D.circle(ctx, 13, -89, 2.6, '#2b1d12');
      D.circle(ctx, 15, -81, 3.5, 'rgba(255,110,110,0.45)');
      ctx.strokeStyle = '#7a2b20';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(8, -83, 5.5, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Shadow under a character or object.
  D.shadow = function (ctx, x, y, w, alpha) {
    D.ellipse(ctx, x, y, w, w * 0.22, 'rgba(0,0,0,' + (alpha == null ? 0.18 : alpha) + ')');
  };

  // ---------- the windmill ----------

  // Classic Dutch polder mill, base center at (x, y). About 460px tall at scale 1.
  // o: { scale, angle, turn, cloth:[4 bools], sailsMissing:[indexes], doorBroken, stairsBroken, capColor, brake }
  D.windmill = function (ctx, x, y, o) {
    o = o || {};
    const s = o.scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // grassy mound
    D.ellipse(ctx, 0, 2, 120, 18, '#57a743');

    // thatched body
    ctx.beginPath();
    ctx.moveTo(-66, -40);
    ctx.lineTo(-37, -240);
    ctx.lineTo(37, -240);
    ctx.lineTo(66, -40);
    ctx.closePath();
    fillStroke(ctx, '#7d6a4b', '#4e3f2a', 4);
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(40,25,10,0.22)';
    ctx.lineWidth = 3;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 16, -40);
      ctx.lineTo(i * 9, -240);
      ctx.stroke();
    }
    ctx.restore();

    // little window
    D.rr(ctx, -13, -178, 26, 32, 5);
    fillStroke(ctx, '#ffffff');
    D.rr(ctx, -9, -174, 18, 24, 3);
    fillStroke(ctx, '#4a7fb5');
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -174); ctx.lineTo(0, -150);
    ctx.moveTo(-9, -162); ctx.lineTo(9, -162);
    ctx.stroke();

    // brick base
    D.rr(ctx, -72, -44, 144, 44, 6);
    fillStroke(ctx, '#c0583f', '#7c3324', 3);
    ctx.strokeStyle = 'rgba(90,30,20,0.35)';
    ctx.lineWidth = 1.5;
    for (let r = 1; r < 4; r++) {
      ctx.beginPath();
      ctx.moveTo(-70, -44 + r * 11);
      ctx.lineTo(70, -44 + r * 11);
      ctx.stroke();
    }

    // doorway + door
    D.rr(ctx, -21, -64, 42, 50, 8);
    fillStroke(ctx, '#2b1d12');
    if (o.doorBroken) {
      ctx.save();
      ctx.translate(-21, -64);
      ctx.rotate(0.45);
      D.rr(ctx, 0, 0, 40, 48, 6);
      fillStroke(ctx, '#3f8f45', '#1f4d24', 3);
      ctx.restore();
    } else {
      D.rr(ctx, -19, -62, 38, 46, 7);
      fillStroke(ctx, '#3f8f45', '#f5f0e0', 3);
      ctx.strokeStyle = '#f5f0e0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-19, -40); ctx.lineTo(19, -40);
      ctx.stroke();
      D.circle(ctx, 11, -38, 2.5, '#ffd700');
    }

    // stairs in front of the door
    const steps = [[-20, -14, 40], [-26, -9, 52], [-32, -4, 64]];
    steps.forEach(function (st, i) {
      if (o.stairsBroken && i === 1) return;
      ctx.fillStyle = '#9a6b3f';
      ctx.fillRect(st[0], st[1], st[2], 5);
      ctx.strokeStyle = '#5e3e20';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(st[0], st[1], st[2], 5);
    });
    if (o.stairsBroken) {
      ctx.save();
      ctx.translate(42, -2);
      ctx.rotate(-0.35);
      ctx.fillStyle = '#9a6b3f';
      ctx.fillRect(0, -5, 46, 6);
      ctx.restore();
    }

    // cap
    D.rr(ctx, -50, -248, 100, 12, 4);
    fillStroke(ctx, '#f2e6c9', '#8a7a5a', 2);
    ctx.beginPath();
    ctx.moveTo(-48, -246);
    ctx.quadraticCurveTo(-42, -296, 0, -298);
    ctx.quadraticCurveTo(42, -296, 48, -246);
    ctx.closePath();
    fillStroke(ctx, o.capColor || '#c0392b', '#7a1f16', 3);

    // brake (vang) hanging on the cap
    if (o.brake) {
      ctx.strokeStyle = '#5e3e20';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(40, -262);
      ctx.lineTo(70, -120);
      ctx.stroke();
      D.circle(ctx, 70, -118, 6, '#5e3e20');
    }

    // sails (o.turn = cap turned away from the viewer, drawn foreshortened)
    ctx.save();
    ctx.translate(Math.sin(o.turn || 0) * 18, -262);
    if (o.turn) ctx.scale(Math.max(0.14, Math.abs(Math.cos(o.turn))), 1);
    ctx.rotate(o.angle || 0);
    const cloth = o.cloth || [];
    const missing = o.sailsMissing || [];
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(i * Math.PI / 2);
      D.sail(ctx, missing.indexOf(i) >= 0, !!cloth[i], o.highlightSail === i);
      ctx.restore();
    }
    D.circle(ctx, 0, 0, 13, '#3b2a1a');
    D.circle(ctx, 0, 0, 5, '#d9b04a');
    ctx.restore();

    ctx.restore();
  };

  // One sail (wiek) pointing up from the hub.
  D.sail = function (ctx, broken, cloth, glow) {
    if (broken) {
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(-5, -56);
      ctx.lineTo(0, -48);
      ctx.lineTo(5, -60);
      ctx.lineTo(5, 0);
      ctx.closePath();
      fillStroke(ctx, '#efe6d2', '#7a5c3a', 2);
      return;
    }
    if (glow) {
      ctx.save();
      ctx.shadowColor = '#fff36b';
      ctx.shadowBlur = 25;
      ctx.fillStyle = 'rgba(255,243,107,0.5)';
      ctx.fillRect(-10, -206, 56, 170);
      ctx.restore();
    }
    // lattice frame
    ctx.strokeStyle = '#b03a2e';
    ctx.lineWidth = 3;
    ctx.strokeRect(6, -200, 34, 155);
    ctx.strokeStyle = '#e9dcc0';
    ctx.lineWidth = 2;
    for (let yy = -186; yy < -45; yy += 14) {
      ctx.beginPath();
      ctx.moveTo(6, yy);
      ctx.lineTo(40, yy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(23, -200);
    ctx.lineTo(23, -45);
    ctx.stroke();
    if (cloth) {
      ctx.fillStyle = 'rgba(252,245,226,0.97)';
      ctx.fillRect(7, -199, 32, 153);
      ctx.strokeStyle = 'rgba(170,150,110,0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(17, -199); ctx.lineTo(17, -46);
      ctx.moveTo(29, -199); ctx.lineTo(29, -46);
      ctx.stroke();
    }
    // stock (roe)
    ctx.fillStyle = '#efe6d2';
    ctx.fillRect(-5, -206, 10, 206);
    ctx.strokeStyle = '#7a5c3a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-5, -206, 10, 206);
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-5, -206, 10, 14);
  };

  // ---------- wind ----------
  // Directions are seen from above: angle 0 = towards the viewer,
  // as a vector (sin a, cos a) with 'cos' pointing down on the compass.

  D.dirPoint = function (cx, cy, a, r) {
    return { x: cx + Math.sin(a) * r, y: cy + Math.cos(a) * r };
  };

  // Compass ("windroos"): the mill from above plus where the wind comes from.
  // turnHint: -1/1 draws a curved arrow showing which way to turn.
  D.compass = function (ctx, cx, cy, r, wind, cap, ok, t, turnHint) {
    D.circle(ctx, cx, cy + 4, r, 'rgba(0,0,0,0.18)');
    D.circle(ctx, cx, cy, r, ok ? '#e3f7d9' : '#e6f4ff');
    ctx.strokeStyle = ok ? '#43a047' : '#2c3e75';
    ctx.lineWidth = ok ? 6 : 4;
    ctx.stroke();
    // little ticks
    ctx.strokeStyle = 'rgba(44,62,117,0.3)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const p1 = D.dirPoint(cx, cy, a, r - 8), p2 = D.dirPoint(cx, cy, a, r - 2);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    // wind: blowing cloud at the edge with an arrow to the middle
    const src = D.dirPoint(cx, cy, wind, r * 0.78);
    const tip = D.dirPoint(cx, cy, wind, r * 0.32);
    ctx.strokeStyle = '#1e88e5';
    ctx.lineWidth = r * 0.1;
    ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) {
      const off = k * r * 0.13;
      const ox = Math.cos(wind) * off, oy = -Math.sin(wind) * off;
      const shift = ((t || 0) * 0.8 + k * 0.3) % 1;
      const a1 = M.lerp(0.75, 0.35, shift), a2 = Math.max(0.3, a1 - 0.22);
      const q1 = D.dirPoint(cx, cy, wind, r * a1), q2 = D.dirPoint(cx, cy, wind, r * a2);
      ctx.globalAlpha = 1 - shift * 0.7;
      ctx.beginPath(); ctx.moveTo(q1.x + ox, q1.y + oy); ctx.lineTo(q2.x + ox, q2.y + oy); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // arrow head
    const ah = r * 0.16;
    const back = D.dirPoint(cx, cy, wind, r * 0.32 + ah);
    const nx = Math.cos(wind) * ah * 0.7, ny = -Math.sin(wind) * ah * 0.7;
    ctx.fillStyle = '#1e88e5';
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(back.x + nx, back.y + ny);
    ctx.lineTo(back.x - nx, back.y - ny);
    ctx.fill();
    const cs = r * 0.0048;
    D.cloud(ctx, src.x - 43 * cs, src.y + 4 * cs, cs, '#ffffff');
    D.circle(ctx, src.x - 8 * cs, src.y, 4 * cs, '#2c3e75');
    D.circle(ctx, src.x + 10 * cs, src.y, 4 * cs, '#2c3e75');

    // the mill from above: round body, sails as a bar, red nose towards 'cap'
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-cap);
    // red nose arrow (where the sails face)
    ctx.fillStyle = '#e53935';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.1, 0);
    ctx.lineTo(-r * 0.1, r * 0.4);
    ctx.lineTo(-r * 0.2, r * 0.4);
    ctx.lineTo(0, r * 0.62);
    ctx.lineTo(r * 0.2, r * 0.4);
    ctx.lineTo(r * 0.1, r * 0.4);
    ctx.lineTo(r * 0.1, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#efe6d2';
    ctx.strokeStyle = '#7a5c3a';
    ctx.fillRect(-r * 0.6, r * 0.16, r * 1.2, r * 0.09);
    ctx.strokeRect(-r * 0.6, r * 0.16, r * 1.2, r * 0.09);
    D.circle(ctx, 0, 0, r * 0.2, '#7d6a4b');
    ctx.strokeStyle = '#4e3f2a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    if (ok) D.icon(ctx, 'check', cx + r * 0.72, cy - r * 0.72, r * 0.5);

    // which way to turn
    if (turnHint) {
      ctx.strokeStyle = '#ff9800';
      ctx.lineWidth = 5;
      ctx.beginPath();
      const start = -Math.PI / 2 - 0.5, end = -Math.PI / 2 + 0.5;
      ctx.arc(cx, cy, r + 14, start, end);
      ctx.stroke();
      const ea = turnHint > 0 ? end : start;
      const ex = cx + Math.cos(ea) * (r + 14), ey = cy + Math.sin(ea) * (r + 14);
      const dir = turnHint > 0 ? 1 : -1;
      ctx.fillStyle = '#ff9800';
      ctx.beginPath();
      ctx.moveTo(ex + dir * 10, ey + 2);
      ctx.lineTo(ex - 4, ey - 9);
      ctx.lineTo(ex - 4, ey + 11);
      ctx.fill();
    }
  };

  // Weather vane on a pole: the arrow points towards where the wind comes from.
  D.windvane = function (ctx, x, y, wind, t) {
    ctx.fillStyle = '#5f6b7a';
    ctx.fillRect(x - 4, y - 150, 8, 150);
    D.circle(ctx, x, y - 154, 7, '#ffc928');
    const sx = Math.sin(wind);
    const wob = Math.sin((t || 0) * 5) * 0.04;
    ctx.save();
    ctx.translate(x, y - 168);
    ctx.scale(Math.abs(sx) < 0.15 ? 0.15 * (sx < 0 ? -1 : 1) : sx + wob, 1);
    // arrow pointing to +x (towards the wind source when scaled)
    ctx.fillStyle = '#2c3e75';
    ctx.fillRect(-60, -3, 100, 6);
    ctx.beginPath();
    ctx.moveTo(56, 0); ctx.lineTo(36, -14); ctx.lineTo(36, 14);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-60, 0); ctx.lineTo(-76, -18); ctx.lineTo(-48, -18); ctx.lineTo(-36, 0);
    ctx.lineTo(-48, 18); ctx.lineTo(-76, 18);
    ctx.closePath();
    D.fillStroke(ctx, '#e53935', '#8e1f1c', 2);
    ctx.restore();
  };

  // Winch wheel (kruirad) on a post; (x, y) = foot of the post.
  D.winch = function (ctx, x, y, angle) {
    ctx.fillStyle = '#8a5a32';
    ctx.fillRect(x - 6, y - 70, 12, 70);
    ctx.save();
    ctx.translate(x, y - 70);
    ctx.rotate(angle || 0);
    ctx.strokeStyle = '#9a6b3f';
    ctx.lineWidth = 7;
    D.circle(ctx, 0, 0, 40);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -40);
      ctx.stroke();
      D.circle(ctx, 0, -47, 5, '#c58b4f');
    }
    ctx.restore();
    D.circle(ctx, x, y - 70, 8, '#5e3e20');
  };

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
