// Main loop, canvas scaling and screen switching.
(function (M) {
  let canvas, ctx;
  let screen = null;
  let last = 0;
  M.time = 0;
  M.pixelScale = 1;

  M.setScreen = function (s, params) {
    if (screen && screen.exit) screen.exit();
    screen = s;
    M.ui.clearHint();
    if (s.enter) s.enter(params || {});
  };

  // Keep the 960x540 game at 16:9, as big as fits, and sharp on retina screens.
  function resize() {
    const scale = Math.min(window.innerWidth / M.W, window.innerHeight / M.H);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = Math.floor(M.W * scale) + 'px';
    canvas.style.height = Math.floor(M.H * scale) + 'px';
    canvas.width = Math.round(M.W * scale * dpr);
    canvas.height = Math.round(M.H * scale * dpr);
    M.pixelScale = canvas.width / M.W;
  }

  function toggleSound() {
    M.save.data.muted = !M.save.data.muted;
    M.save.write();
    M.audio.unlock();
    M.audio.play('click');
  }

  function frame(ts) {
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0);
    last = ts;
    M.time += dt;

    // Global sound button (tap or M key).
    if (M.input.tapIn(M.ui.SOUND_BTN) || M.input.pressed('mute')) toggleSound();

    if (screen && screen.update) screen.update(dt);

    ctx.setTransform(M.pixelScale, 0, 0, M.pixelScale, 0, 0);
    ctx.clearRect(0, 0, M.W, M.H);
    if (screen && screen.draw) screen.draw(ctx);
    M.ui.drawHint(ctx, dt);
    M.ui.cornerButton(ctx, M.ui.SOUND_BTN, M.save.data.muted ? 'mute' : 'sound');

    M.input.endFrame();
    requestAnimationFrame(frame);
  }

  M.boot = function () {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    M.input.attachCanvas(canvas);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    resize();
    M.save.load();
    M.setScreen(M.screens.start);
    requestAnimationFrame(frame);
  };
})(window.Molen);
