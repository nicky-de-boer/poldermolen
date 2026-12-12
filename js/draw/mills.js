// Windmills, sails, compass, weather vane and winch.
(function (M) {
  const D = M.draw;
  const fillStroke = D.fillStroke;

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
  // clothColor / textColor are optional (the Super Molen can be decorated).
  D.sail = function (ctx, broken, cloth, glow, text, clothColor, textColor) {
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
      ctx.fillStyle = clothColor || 'rgba(252,245,226,0.97)';
      ctx.fillRect(7, -199, 32, 153);
      ctx.strokeStyle = 'rgba(170,150,110,0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(17, -199); ctx.lineTo(17, -46);
      ctx.moveTo(29, -199); ctx.lineTo(29, -46);
      ctx.stroke();
      if (text) {
        // name written along the sail
        ctx.save();
        ctx.translate(23, -122);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = textColor || '#c62828';
        ctx.font = M.font(Math.min(24, 260 / Math.max(4, text.length)));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 0, 1);
        ctx.restore();
      }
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

  // Sails + hub, shared by all mill types. Call with the origin at the hub.
  function drawSails(ctx, o) {
    ctx.save();
    ctx.translate(Math.sin(o.turn || 0) * 18, 0);
    if (o.turn) ctx.scale(Math.max(0.14, Math.abs(Math.cos(o.turn))), 1);
    ctx.rotate(o.angle || 0);
    const cloth = o.cloth || [];
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(i * Math.PI / 2);
      D.sail(ctx, false, !!cloth[i], o.highlightSail === i, o.sailText, o.clothColor, o.textColor);
      ctx.restore();
    }
    D.circle(ctx, 0, 0, 13, '#3b2a1a');
    D.circle(ctx, 0, 0, 5, '#d9b04a');
    ctx.restore();
  }
  D.drawSails = drawSails;

  // Sawmill (paltrok): a wide wooden mill with saw sheds on both sides.
  // (x, y) = base center. About 410px tall at scale 1. o: { scale, angle, turn, cloth }
  D.sawmill = function (ctx, x, y, o) {
    o = o || {};
    const s = o.scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    D.ellipse(ctx, 0, 2, 200, 20, '#57a743');
    // stone base ring with posts
    D.rr(ctx, -120, -26, 240, 26, 6);
    fillStroke(ctx, '#9e9e9e', '#616161', 3);
    ctx.fillStyle = '#6d4c33';
    for (let i = -100; i <= 100; i += 40) ctx.fillRect(i - 5, -44, 10, 20);
    // saw floor deck
    ctx.fillStyle = '#8a5a32';
    ctx.fillRect(-190, -50, 380, 10);
    // side sheds
    [-1, 1].forEach(function (side) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.beginPath();
      ctx.moveTo(88, -50);
      ctx.lineTo(88, -140);
      ctx.lineTo(186, -104);
      ctx.lineTo(186, -50);
      ctx.closePath();
      fillStroke(ctx, '#7a5236', '#4a2f1c', 3);
      ctx.strokeStyle = 'rgba(40,20,10,0.3)';
      ctx.lineWidth = 2;
      for (let px = 104; px < 186; px += 16) {
        ctx.beginPath(); ctx.moveTo(px, -52); ctx.lineTo(px, -140 + (px - 88) * 0.37); ctx.stroke();
      }
      ctx.restore();
    });
    // main body
    ctx.beginPath();
    ctx.moveTo(-92, -50);
    ctx.lineTo(-78, -196);
    ctx.lineTo(78, -196);
    ctx.lineTo(92, -50);
    ctx.closePath();
    fillStroke(ctx, '#3f5e3d', '#22361f', 4);
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = -90; i <= 90; i += 14) { ctx.beginPath(); ctx.moveTo(i, -50); ctx.lineTo(i * 0.86, -196); ctx.stroke(); }
    ctx.restore();
    // windows and big saw door
    [-48, 48].forEach(function (wx) {
      D.rr(ctx, wx - 12, -170, 24, 28, 4);
      fillStroke(ctx, '#bfe3ff', '#ffffff', 3);
    });
    D.rr(ctx, -30, -118, 60, 68, 6);
    fillStroke(ctx, '#2b1d12', '#f5efe0', 3);
    // curved roof
    ctx.beginPath();
    ctx.moveTo(-90, -192);
    ctx.quadraticCurveTo(-60, -252, 0, -256);
    ctx.quadraticCurveTo(60, -252, 90, -192);
    ctx.closePath();
    fillStroke(ctx, '#2f3f2c', '#1a2618', 3);
    D.rr(ctx, -92, -198, 184, 10, 4);
    fillStroke(ctx, '#f2e6c9', '#8a7a5a', 2);
    ctx.translate(0, -214);
    drawSails(ctx, o);
    ctx.restore();
  };

  // Corn mill (stellingmolen): tall mill with a gallery (stelling) halfway up.
  // (x, y) = base center. About 560px tall at scale 1. o: { scale, angle, turn, cloth, sailText, capColor }
  D.cornmill = function (ctx, x, y, o) {
    o = o || {};
    const s = o.scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    D.ellipse(ctx, 0, 2, 120, 18, '#57a743');
    // brick lower part
    ctx.beginPath();
    ctx.moveTo(-78, 0);
    ctx.lineTo(-62, -160);
    ctx.lineTo(62, -160);
    ctx.lineTo(78, 0);
    ctx.closePath();
    fillStroke(ctx, '#b5523b', '#7c3324', 3);
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(90,30,20,0.3)';
    ctx.lineWidth = 1.5;
    for (let r = 12; r < 160; r += 12) { ctx.beginPath(); ctx.moveTo(-80, -r); ctx.lineTo(80, -r); ctx.stroke(); }
    ctx.restore();
    D.rr(ctx, -20, -62, 40, 62, 18);
    fillStroke(ctx, '#3f8f45', '#f5efe0', 3);
    D.rr(ctx, -12, -128, 24, 30, 10);
    fillStroke(ctx, '#bfe3ff', '#ffffff', 3);
    // thatched upper part
    ctx.beginPath();
    ctx.moveTo(-60, -160);
    ctx.lineTo(-36, -350);
    ctx.lineTo(36, -350);
    ctx.lineTo(60, -160);
    ctx.closePath();
    fillStroke(ctx, '#7d6a4b', '#4e3f2a', 3);
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(40,25,10,0.22)';
    ctx.lineWidth = 3;
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 15, -160); ctx.lineTo(i * 9, -350); ctx.stroke(); }
    ctx.restore();
    D.rr(ctx, -16, -214, 32, 42, 6);
    fillStroke(ctx, '#3f8f45', '#f5efe0', 3);
    D.rr(ctx, -10, -290, 20, 26, 4);
    fillStroke(ctx, '#bfe3ff', '#ffffff', 3);
    // gallery (stelling) with railing and struts
    ctx.strokeStyle = '#6d4520';
    ctx.lineWidth = 6;
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.moveTo(side * 130, -166);
      ctx.lineTo(side * 70, -60);
      ctx.stroke();
    });
    ctx.fillStyle = '#8a5a32';
    ctx.fillRect(-140, -172, 280, 10);
    ctx.strokeStyle = '#8a5a32';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-140, -196); ctx.lineTo(140, -196);
    for (let i = -140; i <= 140; i += 20) { ctx.moveTo(i, -172); ctx.lineTo(i, -196); }
    ctx.stroke();
    // cap
    D.rr(ctx, -46, -358, 92, 12, 4);
    fillStroke(ctx, '#f2e6c9', '#8a7a5a', 2);
    ctx.beginPath();
    ctx.moveTo(-44, -354);
    ctx.quadraticCurveTo(-38, -400, 0, -402);
    ctx.quadraticCurveTo(38, -400, 44, -354);
    ctx.closePath();
    fillStroke(ctx, o.capColor || '#1e5aa8', '#123a6e', 3);
    ctx.translate(0, -366);
    drawSails(ctx, o);
    ctx.restore();
  };

  // Mill of a chapter, for menus.
  D.chapterMill = function (ctx, id, x, y, scale, o) {
    o = Object.assign({}, o || {});
    if (id === 'zaag') { o.scale = scale * 0.95; D.sawmill(ctx, x, y, o); }
    else if (id === 'koren') { o.scale = scale * 0.8; D.cornmill(ctx, x, y, o); }
    else if (id === 'super') { o.scale = scale * 0.8; D.supermill(ctx, x, y, o); }
    else { o.scale = scale; D.windmill(ctx, x, y, o); }
  };

  // Super Molen: a big colourful corn mill. o.sailColors / o.flagText optional.
  D.supermill = function (ctx, x, y, o) {
    o = o || {};
    D.cornmill(ctx, x, y, Object.assign({ cloth: [1, 1, 1, 1], capColor: o.capColor || '#e53935' }, o));
  };
})(window.Molen);
