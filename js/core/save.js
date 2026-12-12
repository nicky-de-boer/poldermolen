// Progress storage in localStorage (fails silently when storage is blocked).
// Format: { character, name, muted, chapters: { polder: { unlocked, done: { 1: true } }, ... } }
(function (M) {
  const KEY = 'poldermolen-save-v1';

  function defaults() {
    return { character: null, name: '', muted: false, chapters: {} };
  }

  // Older saves only had the polder levels: { unlocked, done }.
  function migrate(d) {
    if (!d.chapters) {
      d.chapters = {};
      if (d.unlocked || d.done) d.chapters.polder = { unlocked: d.unlocked || 1, done: d.done || {} };
      delete d.unlocked;
      delete d.done;
    }
    return d;
  }

  const save = M.save = {
    data: defaults(),

    load: function () {
      try {
        const raw = window.localStorage.getItem(KEY);
        if (raw) save.data = Object.assign(defaults(), migrate(JSON.parse(raw)));
      } catch (e) { /* ignore: play without saving */ }
    },

    write: function () {
      try { window.localStorage.setItem(KEY, JSON.stringify(save.data)); } catch (e) { /* ignore */ }
    },

    // Progress of one chapter (created on first use).
    chapter: function (id) {
      if (!save.data.chapters[id]) save.data.chapters[id] = { unlocked: 1, done: {} };
      return save.data.chapters[id];
    },

    isDone: function (id, n) { return !!save.chapter(id).done[n]; },
    isUnlocked: function (id, n) { return n <= save.chapter(id).unlocked; },
    doneCount: function (id) { return Object.keys(save.chapter(id).done).length; },

    chapterDone: function (id) {
      const c = M.chapter(id);
      return save.doneCount(id) >= c.levels.length;
    },

    // Chapters open in order; the Super Molen opens when all chapters are done.
    chapterOpen: function (id) {
      if (id === M.SUPER.id) return M.CHAPTERS.every(function (c) { return save.chapterDone(c.id); });
      const i = M.CHAPTERS.findIndex(function (c) { return c.id === id; });
      return i <= 0 || save.chapterDone(M.CHAPTERS[i - 1].id);
    },

    // Mark a level as finished and unlock the next one in its chapter.
    completeLevel: function (id, n) {
      const c = save.chapter(id);
      c.done[n] = true;
      c.unlocked = Math.max(c.unlocked, Math.min(n + 1, M.chapter(id).levels.length));
      save.write();
    },

    hasProgress: function () {
      return Object.keys(save.data.chapters).some(function (id) { return save.doneCount(id) > 0; });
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
