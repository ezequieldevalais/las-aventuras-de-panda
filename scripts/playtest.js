// Run `npm run dev`, then run this file's contents in the page (Chrome console
// or javascript_tool). It starts a fresh level by itself; set `__botFrom = x`
// first to start further along. `await __bot.done` waits for the Camita (over
// 2 minutes from the start, so poll `__bot` if the tool times out sooner).
// Every Corazón lost goes to `__bot.log` with what was near Panda.
// State for spot checks: __game.scene.getScene('level') -> .panda, .rules.
// Teleport: level.panda.body.reset(x, y). The bot ignores platforms and Churros.
(async () => {
  const L = await import('/src/level.ts');
  const pits = L.GROUND.slice(0, -1).map((g) => g.toX);
  const key = (type, keyCode) => window.dispatchEvent(new KeyboardEvent(type, { keyCode, bubbles: true }));
  const tap = (code) => { key('keydown', code); setTimeout(() => key('keyup', code), 60); };
  const game = window.__game;
  if (window.__bot?.step) game.events.off('step', window.__bot.step);
  const scene = game.scene.getScene('level');
  await new Promise((resolve) => {
    scene.events.once('create', resolve);
    game.scene.getScenes(true)[0].scene.start('level');
  });
  if (window.__botFrom) scene.panda.body.reset(window.__botFrom, L.GROUND_Y - 32);
  let finish;
  const bot = (window.__bot = { t0: Date.now(), hearts: 3, x: 0, won: false, log: [] });
  bot.done = new Promise((resolve) => (finish = resolve));
  let lastJump = 0, lastSwipe = 0;
  const step = (bot.step = () => {
    const level = window.__game.scene.getScene('level');
    if (!level.scene.isActive()) return;
    const { panda, rules } = level;
    if (rules.hearts < bot.hearts) {
      const close = level.children.list
        .filter((o) => o !== panda && o.body?.enable && Math.abs(o.x - panda.x) < 130 && Math.abs(o.y - panda.y) < 200)
        .map((o) => `${o.texture?.key ?? o.type} ${Math.round(o.x)},${Math.round(o.y)}`);
      // The position of the frame before: after a Pozo, Panda is already back at the Punto de control.
      bot.log.push(`hearts ${rules.hearts} at ${bot.x},${bot.y}: ${close.join('; ')}`);
    }
    bot.hearts = rules.hearts;
    bot.x = Math.round(panda.x);
    bot.y = Math.round(panda.y);
    if (rules.won) {
      Object.assign(bot, { won: true, secs: (Date.now() - bot.t0) / 1000 });
      key('keyup', 39);
      game.events.off('step', step);
      finish(bot);
      return;
    }
    const now = performance.now();
    // Bandurrias are jumped over, never swiped: that would only anger them.
    const near = (o) => o !== panda && !o.texture?.key.startsWith('bandurria') && o.body?.enable && o.body.moves && o.x > panda.x && o.x - panda.x < 105 && Math.abs(o.y - panda.y) < 70;
    if (now - lastSwipe > 150 && level.children.list.some(near)) { tap(88); lastSwipe = now; }
    const bird = level.children.list.some((o) => o.texture?.key.startsWith('bandurria') && o.x - panda.x > 70 && o.x - panda.x < 110);
    const hazard = bird || pits.some((x) => panda.x > x - 45 && panda.x < x + 10) || L.THORNS.some((x) => panda.x > x - 110 && panda.x < x - 75);
    if (hazard && panda.body.blocked.down && now - lastJump > 300) { tap(32); lastJump = now; }
  });
  key('keydown', 39);
  game.events.on('step', step);
})();
