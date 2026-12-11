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

  // Level registry: each level file calls Molen.registerLevel(n, definition).
  M.levels = [];
  M.LEVEL_COUNT = 4;
  M.LEVEL_NAMES = ['Naar de molen', 'Molen repareren', 'Molen klaarmaken', 'Water wegpompen'];

  M.registerLevel = function (n, def) {
    def.number = n;
    M.levels[n - 1] = def;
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
