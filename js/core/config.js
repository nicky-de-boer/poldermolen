// Shared namespace and constants. Plain scripts (no modules) so file:// works.
window.Molen = window.Molen || {};

(function (M) {
  // Virtual canvas size; the real canvas is scaled to fit the window.
  M.W = 960;
  M.H = 540;

  // Friendly rounded font stack for all canvas text.
  M.FONT = '"Comic Sans MS", "Chalkboard SE", "Trebuchet MS", sans-serif';

  M.font = function (size, weight) {
    return (weight || 'bold') + ' ' + size + 'px ' + M.FONT;
  };

  // Chapters, played in this order. Each has its own kind of mill.
  // 'icons' are shown on the level cards.
  M.CHAPTERS = [
    {
      id: 'polder', title: 'De Poldermolen', color: '#5aa0e6',
      levels: ['Naar de molen', 'Molen repareren', 'Molen klaarmaken', 'Water wegpompen']
    },
    {
      id: 'zaag', title: 'De Zaagmolen', color: '#8d6e4a',
      levels: ['Naar het bos', 'Hout naar de molen', 'Stammen klaarleggen', 'Planken zagen'],
      icons: ['axe', 'tractor', 'log', 'plank']
    },
    {
      id: 'koren', title: 'De Korenmolen', color: '#e0a526',
      levels: ['Zaaien', 'Oogsten', 'Malen', 'Speculaas bakken'],
      icons: ['seed', 'wheat', 'flour', 'speculaas']
    }
  ];
  // The final level, open once every chapter is done.
  M.SUPER = { id: 'super', title: 'De Super Molen', levels: ['De Super Molen'] };

  // Colours you can pick for the Super Molen (cloth + matching text colour).
  M.SUPER_COLORS = [
    { name: 'wit', cloth: '#fcf5e2', text: '#c62828' },
    { name: 'geel', cloth: '#ffd54f', text: '#b71c1c' },
    { name: 'rood', cloth: '#e53935', text: '#ffffff' },
    { name: 'roze', cloth: '#f48fb1', text: '#6a1b4d' },
    { name: 'blauw', cloth: '#42a5f5', text: '#ffffff' },
    { name: 'groen', cloth: '#66bb6a', text: '#ffffff' }
  ];
  // The chosen look of the Super Molen: { cloth, text, flag, flagText }.
  M.superLook = function () {
    const l = (M.save && M.save.data.superLook) || {};
    const s = M.SUPER_COLORS[l.sail || 0], f = M.SUPER_COLORS[l.flag === undefined ? 2 : l.flag];
    return { cloth: s.cloth, text: s.text, flag: f.cloth, flagText: f.text };
  };

  M.chapter = function (id) {
    if (id === M.SUPER.id) return M.SUPER;
    return M.CHAPTERS.find(function (c) { return c.id === id; });
  };

  // Level registry: each level file calls Molen.registerLevel(chapterId, n, definition).
  M.levels = {};
  M.registerLevel = function (chapterId, n, def) {
    def.chapter = chapterId;
    def.number = n;
    M.levels[chapterId] = M.levels[chapterId] || [];
    M.levels[chapterId][n - 1] = def;
  };
  M.getLevel = function (chapterId, n) {
    return (M.levels[chapterId] || [])[n - 1] || null;
  };

  M.screens = {};

  // Small math helpers.
  M.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  M.lerp = function (a, b, t) { return a + (b - a) * t; };

  // Smallest difference between two angles, in (-PI, PI].
  // So turning the long way round the circle also counts.
  M.angleDiff = function (a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d <= -Math.PI) d += Math.PI * 2;
    return d;
  };
})(window.Molen);
