// Run `npm run dev`, click Jugar (or set window.__level to 0 día, 1 tarde, 2 noche), then run this file's contents in the page
// (Chrome console or javascript_tool). Read progress and result in `__bot`.
// State for spot checks: __game.scene.getScene('level') -> .panda, .rules.
// Teleport: level.panda.body.reset(x, y). The bot ignores platforms and Churros,
// and teleports across the Agua: hop the Plataformas móviles by hand to test them.
(async () => {
  if (window.__level !== undefined) {
    window.__game.scene.getScenes(true)[0].scene.start('level', { levelIndex: window.__level });
    await new Promise((done) => setTimeout(done, 500));
  }
  const { layout } = window.__game.scene.getScene('level');
  const pits = layout.ground.slice(0, -1).map((g) => g.toX);
  const key = (type, keyCode) => window.dispatchEvent(new KeyboardEvent(type, { keyCode, bubbles: true }));
  const tap = (code) => { key('keydown', code); setTimeout(() => key('keyup', code), 60); };
  const bot = (window.__bot = { t0: Date.now(), hearts: 3, x: 0, won: false, log: [] });
  let lastJump = 0, lastSwipe = 0;
  const step = () => {
    const level = window.__game.scene.getScene('level');
    if (!level.scene.isActive()) return;
    const { panda, rules } = level;
    bot.x = Math.round(panda.x);
    if (rules.hearts !== bot.hearts) bot.log.push(`hearts ${(bot.hearts = rules.hearts)} at ${bot.x}`);
    if (rules.won) {
      Object.assign(bot, { won: true, secs: (Date.now() - bot.t0) / 1000 });
      key('keyup', 39);
      window.__game.events.off('step', step);
      return;
    }
    // Shortcut over the Agua (lago and river): the bot cannot time the Plataformas móviles, so it teleports past.
    const agua = layout.aguas.find((a) => panda.x > a.x - 45 && panda.x < a.x + a.width);
    if (agua) panda.body.reset(agua.x + agua.width + 60, 420);
    const now = performance.now();
    // Bandurrias are jumped over, never swiped: that would only anger them.
    const near = (o) => o !== panda && !o.texture?.key.startsWith('bandurria') && o.body?.enable && o.body.moves && o.x > panda.x && o.x - panda.x < 105 && Math.abs(o.y - panda.y) < 70;
    if (now - lastSwipe > 150 && level.children.list.some(near)) { tap(88); lastSwipe = now; }
    // Cortadoras are jumped from the same distance.
    const bird = level.children.list.some((o) => /^(bandurria|cortadora)/.test(o.texture?.key) && o.x - panda.x > 40 && o.x - panda.x < (/^cortadora/.test(o.texture.key) && o.body.velocity.x > 0 ? 80 : 110));
    // Jumps at each Estorbo; pressed against a pino, again from the piedra.
    const wall = layout.estorbos.some((e) => {
      const d = e.x - (e.kind === 'tronco' ? 45 : e.kind === 'pino' ? 30 : 25) - panda.x;
      return d > 0 && d < 80;
    });
    // Only the low Chimangos are jumped; the others fly over her.
    const chimango = level.children.list.some((o) => o.texture?.key.startsWith('chimango') && o.body.enable && o.y > 400 && o.x - panda.x > 70 && o.x - panda.x < 140);
    // Before a Fogón: wait on the ground for the brasa baja, then jump it.
    const fire = layout.fogones.find((x) => panda.x > x - 200 && panda.x < x - 60);
    const wait = fire && panda.body.blocked.down && !level.children.list.some((o) => o.x === fire && o.texture?.key.startsWith('fogon-brasa'));
    key(wait ? 'keyup' : 'keydown', 39);
    const hazard = wall || chimango || bird || (fire && !wait && panda.x > fire - 125) || pits.some((x) => panda.x > x - 45 && panda.x < x + 10) || layout.thorns.some((x) => panda.x > x - 110 && panda.x < x - 75);
    if (hazard && panda.body.blocked.down && now - lastJump > 300) { tap(32); lastJump = now; }
  };
  key('keydown', 39);
  window.__game.events.on('step', step);
})();
