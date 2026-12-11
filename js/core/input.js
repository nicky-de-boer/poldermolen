// Unified input: keyboard (arrows/WASD + space), on-screen touch buttons and canvas taps.
(function (M) {
  // Physical key codes, so WASD also works on other keyboard layouts.
  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    Space: 'action', Enter: 'action', NumpadEnter: 'action',
    Escape: 'back', KeyM: 'mute'
  };

  const down = {};
  let pressed = {};
  let taps = [];
  let canvasEl = null;

  const input = M.input = {
    isTouch: false,

    // Held this frame?
    down: function (name) { return !!down[name]; },
    // Went down since the previous frame?
    pressed: function (name) { return !!pressed[name]; },

    // Consume a canvas tap inside rect {x,y,w,h} (virtual coordinates).
    tapIn: function (r) {
      for (let i = 0; i < taps.length; i++) {
        const t = taps[i];
        if (t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h) {
          taps.splice(i, 1);
          return true;
        }
      }
      return false;
    },

    endFrame: function () {
      pressed = {};
      taps = [];
    },

    set: function (name, isDown) {
      if (isDown && !down[name]) pressed[name] = true;
      down[name] = isDown;
    },

    // Let go of every key/button (e.g. when the touch buttons get hidden).
    releaseAll: function () {
      Object.keys(down).forEach(function (k) { down[k] = false; });
      document.querySelectorAll('.tbtn.pressed').forEach(function (b) { b.classList.remove('pressed'); });
    },

    setTouch: function () {
      if (input.isTouch) return;
      input.isTouch = true;
      document.body.classList.add('touch');
    },

    attachCanvas: function (canvas) {
      canvasEl = canvas;
      canvas.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (e.pointerType === 'touch') input.setTouch();
        M.audio.unlock();
        const r = canvasEl.getBoundingClientRect();
        taps.push({
          x: (e.clientX - r.left) / r.width * M.W,
          y: (e.clientY - r.top) / r.height * M.H
        });
      });
    }
  };

  // Pick keyboard or touch wording for instructions.
  M.k = function (keyboardText, touchText) {
    return input.isTouch ? touchText : keyboardText;
  };

  window.addEventListener('keydown', function (e) {
    const name = KEYMAP[e.code];
    if (!name) return;
    e.preventDefault();
    M.audio.unlock();
    input.set(name, true);
  });

  window.addEventListener('keyup', function (e) {
    const name = KEYMAP[e.code];
    if (name) input.set(name, false);
  });

  // Release everything when the tab loses focus, so nobody keeps walking.
  window.addEventListener('blur', function () { input.releaseAll(); });

  window.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch') input.setTouch();
  });
  window.addEventListener('touchstart', function () { input.setTouch(); }, { passive: true });

  // On-screen buttons.
  document.addEventListener('DOMContentLoaded', setupButtons);
  if (document.readyState !== 'loading') setupButtons();

  let buttonsReady = false;
  function setupButtons() {
    if (buttonsReady) return;
    buttonsReady = true;
    document.querySelectorAll('[data-key]').forEach(function (btn) {
      const name = btn.getAttribute('data-key');
      function on(e) {
        e.preventDefault();
        M.audio.unlock();
        btn.classList.add('pressed');
        input.set(name, true);
      }
      function off(e) {
        e.preventDefault();
        btn.classList.remove('pressed');
        input.set(name, false);
      }
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointercancel', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }
})(window.Molen);
