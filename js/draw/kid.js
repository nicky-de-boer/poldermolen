// The child character and shadows.
(function (M) {
  const D = M.draw;
  const fillStroke = D.fillStroke;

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
})(window.Molen);
