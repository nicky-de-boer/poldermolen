// Chapter map: the three mills plus the Super Molen at the end.
(function (M) {
  const D = M.draw, ui = M.ui;
  let menu;

  function card(chapter, i) {
    const isSuper = chapter.id === M.SUPER.id;
    return {
      x: 42 + i * 224, y: 120, w: 200, h: 310, color: chapter.color || '#e53935', chapter: chapter,
      onPress: function () {
        if (!M.save.chapterOpen(chapter.id)) {
          ui.hint(isSuper
            ? 'Haal eerst alle drie de hoofdstukken, dan word je een echte molenaar!'
            : 'Speel eerst ' + M.CHAPTERS[i - 1].title + ', dan gaat dit hoofdstuk open!');
          return;
        }
        if (isSuper) {
          if (!M.getLevel('super', 1)) { ui.hint('De Super Molen komt binnenkort!'); return; }
          M.setScreen(M.screens.name);
          return;
        }
        M.setScreen(M.screens.levelselect, { chapter: chapter.id });
      },
      draw: function (ctx, bx, by, focused, t) {
        const open = M.save.chapterOpen(chapter.id);
        D.rr(ctx, bx + 10, by + 10, 180, 196, 14);
        ctx.fillStyle = isSuper ? '#fff3c4' : '#dff3ff';
        ctx.fill();
        ctx.save();
        D.rr(ctx, bx + 10, by + 10, 180, 196, 14);
        ctx.clip();
        ctx.fillStyle = '#7cc75a';
        ctx.fillRect(bx + 10, by + 170, 180, 40);
        const turning = open && (isSuper || M.save.doneCount(chapter.id) > 0);
        const look = isSuper ? M.superLook() : {};
        D.chapterMill(ctx, chapter.id, 0, by + 182, 0.3, {
          cloth: turning ? [1, 1, 1, 1] : [], angle: turning ? t * 1.4 : 0.3,
          sailText: isSuper && open ? M.save.data.name : '', clothColor: look.cloth, textColor: look.text
        });
        ctx.restore();

        // chapter number badge
        D.circle(ctx, bx + 32, by + 32, 22, '#ffdd33');
        ctx.strokeStyle = '#7a3e00';
        ctx.lineWidth = 3;
        ctx.stroke();
        if (isSuper) D.icon(ctx, 'star', bx + 32, by + 32, 32);
        else ui.text(ctx, String(i + 1), bx + 32, by + 34, { size: 26, color: '#7a3e00' });

        const lines = ui.wrap(ctx, chapter.title, 184, 25);
        lines.forEach(function (l, j) {
          ui.text(ctx, l, 0, by + 234 + j * 28 - (lines.length - 1) * 14, {
            size: 25, color: '#fff', stroke: 'rgba(0,0,0,0.35)', strokeWidth: 5
          });
        });
        // stars: levels done
        if (!isSuper) {
          const n = chapter.levels.length, done = M.save.doneCount(chapter.id);
          for (let k = 0; k < n; k++) {
            ctx.save();
            if (k >= done) ctx.globalAlpha = 0.3;
            D.icon(ctx, 'star', (k - (n - 1) / 2) * 34, by + 282, 30);
            ctx.restore();
          }
        } else if (open) {
          ui.text(ctx, 'Echte molenaar!', 0, by + 282, { size: 19, color: '#fff36b', stroke: 'rgba(0,0,0,0.4)', strokeWidth: 4 });
        }
        if (!open) {
          D.rr(ctx, bx, by, 200, 310, 18);
          ctx.fillStyle = 'rgba(60,60,70,0.45)';
          ctx.fill();
          D.icon(ctx, 'lock', 0, by + 110, 70);
        }
      }
    };
  }

  M.screens.chapters = {
    enter: function (params) {
      const list = M.CHAPTERS.concat([M.SUPER]);
      const buttons = list.map(card);
      // Focus the requested chapter, or the newest open one.
      let focus = 0;
      list.forEach(function (c, i) {
        if (M.save.chapterOpen(c.id) && (c.id !== M.SUPER.id || M.getLevel('super', 1))) focus = i;
      });
      if (params && params.chapter) {
        const i = list.findIndex(function (c) { return c.id === params.chapter; });
        if (i >= 0) focus = i;
      }
      menu = new ui.Menu(buttons, focus);
    },

    update: function (dt) {
      if (ui.homePressed()) { M.setScreen(M.screens.start); return; }
      menu.update(dt);
    },

    draw: function (ctx) {
      const t = M.time;
      D.sky(ctx, '#7ccaf5', '#e5f6ff');
      D.cloud(ctx, ((t * 10) % (M.W + 300)) - 150, 70, 0.8);
      D.hills(ctx, t * 2, 440, '#8fd16a', 12, 160);
      ctx.fillStyle = '#6cc04a';
      ctx.fillRect(0, 470, M.W, 70);
      ui.text(ctx, 'Kies een molen', M.W / 2, 62, { size: 46, color: '#ffdd33', stroke: '#7a3e00', strokeWidth: 9 });
      ui.cornerButton(ctx, ui.HOME_BTN, 'home');
      menu.draw(ctx);
      ui.text(ctx, M.k('Kies met ← → en druk op spatie', 'Tik op een molen'), M.W / 2, 505, {
        size: 22, color: '#fff', stroke: 'rgba(0,0,0,0.3)', strokeWidth: 5
      });
    }
  };
})(window.Molen);
