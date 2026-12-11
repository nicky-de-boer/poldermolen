// Progress storage in localStorage (fails silently when storage is blocked).
(function (M) {
  const KEY = 'poldermolen-save-v1';

  function defaults() {
    return { character: null, unlocked: 1, done: {}, muted: false };
  }

  const save = M.save = {
    data: defaults(),

    load: function () {
      try {
        const raw = window.localStorage.getItem(KEY);
        if (raw) save.data = Object.assign(defaults(), JSON.parse(raw));
      } catch (e) { /* ignore: play without saving */ }
    },

    write: function () {
      try { window.localStorage.setItem(KEY, JSON.stringify(save.data)); } catch (e) { /* ignore */ }
    },

    // Mark a level as finished and unlock the next one.
    completeLevel: function (n) {
      save.data.done[n] = true;
      save.data.unlocked = Math.max(save.data.unlocked, Math.min(n + 1, M.LEVEL_COUNT));
      save.write();
    },

    hasProgress: function () {
      return save.data.unlocked > 1 || Object.keys(save.data.done).length > 0;
    },

    // Wipe progress but keep the sound setting.
    reset: function () {
      const muted = save.data.muted;
      save.data = defaults();
      save.data.muted = muted;
      save.write();
    }
  };
})(window.Molen);
