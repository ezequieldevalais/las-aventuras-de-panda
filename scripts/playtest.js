// Run `npm run dev`, then run this file's contents in the page (Chrome console
// or javascript_tool). It starts a fresh level by itself (`__level`
// 0 día, 1 tarde, 2 noche) and waits for Panda to hop out of the starting Caja; set
// `__botFrom = x` (tarde 6300 or 14400,
// noche 4620, 11180 or 16850: just before a Derrumbe)
// first to start further along. `await __bot.done` waits for the Camita (over
// 2 minutes from the start, so poll `__bot` if the tool times out sooner).
// Every Corazón lost goes to `__bot.log` with what was near Panda.
// State for spot checks: __game.scene.getScene('level') -> .panda, .rules.
// Teleport: level.panda.body.reset(x, y). The bot ignores platforms and Churros,
// and teleports across the Agua and the Sectores de Ramas: cross them by hand to test them.
(async () => {
  const L = await import('/src/level.ts');
  const key = (type, keyCode) => window.dispatchEvent(new KeyboardEvent(type, { keyCode, bubbles: true }));
  const tap = (code) => { key('keydown', code); setTimeout(() => key('keyup', code), 60); };
  const game = window.__game;
  if (window.__bot?.step) game.events.off('step', window.__bot.step);
  const scene = game.scene.getScene('level');
  await new Promise((resolve) => {
    scene.events.once('create', resolve);
    // Explicit data: without it Phaser repeats the last level's.
    game.scene.getScenes(true)[0].scene.start('level', { levelIndex: window.__level ?? 0 });
  });
  // A teleport or a key before she is out of the starting Caja would be undone by the hop.
  while (scene.rules.inCaja) await new Promise((resolve) => setTimeout(resolve, 50));
  const { layout } = scene;
  const pits = layout.ground.slice(0, -1).map((g) => g.toX);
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
    // Shortcut over the Agua (lago and river) and the Sectores de Ramas: the bot cannot cross them, so it teleports past.
    const hueco = [...layout.aguas, ...layout.sectoresDeRamas].find((a) => panda.x > a.x - 45 && panda.x < a.x + a.width);
    if (hueco) panda.body.reset(hueco.x + hueco.width + 60, 420);
    const now = performance.now();
    // Bandurrias are jumped over, never swiped: that would only anger them.
    const near = (o) => o !== panda && !o.texture?.key.startsWith('bandurria') && o.body?.enable && o.body.moves && o.x > panda.x && o.x - panda.x < 105 && Math.abs(o.y - panda.y) < 70;
    if (now - lastSwipe > 150 && level.children.list.some(near)) { tap(88); lastSwipe = now; }
    // Before a Derrumbe: up its Ramas, straight up where one is overhead, else across from the edge. No Alas.
    const derrumbe = layout.estorbos.find((e) => e.kind === 'derrumbe' && panda.x < e.x && e.x - panda.x < 800);
    const ramas = derrumbe ? layout.platforms.filter((p) => p.x + p.width <= derrumbe.x && derrumbe.x - p.x < 800) : [];
    const start = Math.min(...ramas.map((p) => p.x));
    const { bottom } = panda.body;
    if (panda.x > start && bottom > L.GROUND_Y - L.ESTORBOS.derrumbe.height + 2) {
      // A jump straight up stays straight until she lands, or she overshoots a narrow Rama.
      let right = !bot.up;
      if (panda.body.blocked.down) {
        const onPath = bottom >= L.GROUND_Y - 2;
        // A Rama over her, within a jump and with room for her body.
        const above = ramas.some((p) => p.y < bottom - 2 && p.y > bottom - 130 && panda.x > p.x + 30 && panda.x < p.x + p.width - 20);
        const edge = !onPath && ramas.some((p) => Math.abs(p.y - bottom) < 2 && panda.x > p.x + p.width - 15 && panda.x < p.x + p.width + 26);
        right = !above;
        if (above || edge) bot.up = above;
        if ((above || edge) && now - lastJump > 300) { tap(32); lastJump = now; }
        // Fell past the first Rama, onto the path or its espinas: back to the first tree. A Pozo respawns her instead.
        if (onPath && (panda.body.blocked.right || panda.x > start + 80)) {
          bot.log.push(`fell before the Derrumbe at ${derrumbe.x}`);
          panda.body.reset(start, L.GROUND_Y - 32);
        }
      }
      key(right ? 'keydown' : 'keyup', 39);
      return;
    }
    // A Tero swooping from ahead: stand still so it comes in level, and the swipe above meets it.
    const tero = level.children.list.some((o) => o.texture?.key.startsWith('tero-picada') && o.body.enable && o.x > panda.x && o.x - panda.x < 260);
    if (tero && panda.body.blocked.down) {
      key('keyup', 39);
      return;
    }
    // Cortadoras are jumped from the same distance.
    const bird = level.children.list.some((o) => /^(bandurria|cortadora)/.test(o.texture?.key) && o.x - panda.x > 40 && o.x - panda.x < (/^cortadora/.test(o.texture.key) && o.body.velocity.x > 0 ? 90 : 110));
    // Jumps at each piedra and tronco.
    const wall = layout.estorbos.some((e) => {
      if (e.kind === 'derrumbe') return false;
      const d = e.x - (e.kind === 'tronco' ? 45 : 25) - panda.x;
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
  });
  key('keydown', 39);
  game.events.on('step', step);
})();
