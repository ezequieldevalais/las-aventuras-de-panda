// Run `npm run dev`, then run this file's contents in the page (Chrome console
// or javascript_tool). It starts a fresh level by itself (`__level`
// 0 día, 1 tarde, 2 noche, 3 cueva) and waits for Panda to hop out of the starting Caja; set
// `__botFrom = x` (tarde 6300,
// noche 4620: just before a Derrumbe)
// first to start further along. `await __bot.done` waits for the Camita (over
// 2 minutes from the start, so poll `__bot` if the tool times out sooner).
// The name screen of the Tabla de tiempos is skipped: nothing is saved.
// Every Corazón lost goes to `__bot.log` with what was near Panda.
// State for spot checks: __game.scene.getScene('level') -> .panda, .rules.
// Teleport: level.panda.body.reset(x, y). The bot ignores platforms and Churros, except to climb a wall by its
// Salientes (the trepadas of the Cueva): from wherever she is, or falls to, by the fewest jumps to the top,
// and teleports across the Agua and the Sectores de Ramas: cross them by hand to test them. It does not fight a Jefe.
// Against a wall it jumps; after 3 s without getting anywhere, or when sent back twice from the same place (a Pozo
// it keeps falling into), it goes on to the next Punto de control and says so in `__bot.log`.
// If the bot itself throws, it stops, with the error in `__bot.log`. To look at one spot instead: `scripts/go.js`.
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
  const feetAt = (x) => L.alturaEn(layout, x) - 32;
  // Where a stretch of path ends in a gap or in an Escalón up; an Escalón down is walked off.
  const edges = layout.ground.slice(0, -1).filter((g, i) => layout.ground[i + 1].fromX > g.toX || layout.ground[i + 1].y < g.y).map((g) => g.toX);
  if (window.__botFrom) scene.panda.body.reset(window.__botFrom, feetAt(window.__botFrom));
  // An Escalón down with espinas right after it: jumped from the top, since walking off lands on them.
  const drops = layout.ground.map((g) => g.toX).filter((x) => layout.thorns.some((t) => t > x && t < x + 200));
  let finish;
  const bot = (window.__bot = { t0: Date.now(), hearts: 3, x: 0, won: false, log: [] });
  bot.done = new Promise((resolve) => (finish = resolve));
  let lastJump = 0, lastSwipe = 0, mark = 0, markAt = performance.now();
  // The walls too high for a jump, with the apoyos before them: from x on they are climbed, up to the path at `top`.
  const climbs = layout.ground.slice(1).flatMap((top, i) => {
    const before = layout.ground[i];
    const apoyos = layout.platforms.filter((p) => p.kind === 'saliente' && p.x >= before.fromX && p.x + p.width <= top.fromX && (p.colgante || top.fromX - p.x < 400));
    if (!apoyos.length || (before.y - top.y < 124 && top.fromX - before.toX < 200)) return [];
    const steps = apoyos.map((p) => ({ from: p.x, to: p.x + p.width, y: p.y }));
    const floor = { from: before.fromX, to: before.toX, y: before.y };
    return [{ x: Math.min(...apoyos.map((p) => p.x)) - 200, floor, steps, top: { from: top.fromX, to: top.toX, y: top.y }, since: 0 }];
  });
  const jumps = (s, t) => {
    const rise = s.y - t.y;
    if (rise > 124) return false;
    const air = (L.JUMP_SPEED + Math.sqrt(L.JUMP_SPEED ** 2 - 2 * L.GRAVITY * rise)) / L.GRAVITY;
    return Math.max(0, t.from - s.to, s.from - t.to) <= L.SPEED * air * 0.75;
  };
  // The next support on the way from `from` to the top, by the fewest jumps.
  const nextStep = (climb, from) => {
    const back = new Map([[climb.top, undefined]]);
    for (const [t] of back) {
      if (t !== climb.top && t === from) break;
      for (const s of [climb.floor, ...climb.steps]) if (!back.has(s) && s.y > t.y && jumps(s, t)) back.set(s, t);
    }
    return back.get(from);
  };
  let target;
  const clamp = (x, from, to) => Math.max(from, Math.min(to, x));
  // Where it was each time it was sent back.
  const falls = [];
  const step = () => {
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
      game.events.off('step', bot.step);
      finish(bot);
      // Past the name screen, if it comes up, without saving.
      const pasar = setInterval(() => {
        if (game.scene.isActive('level')) return;
        if (game.scene.isActive('nombre')) game.scene.getScene('nombre').saltear();
        clearInterval(pasar);
      }, 200);
      return;
    }
    // Shortcut over the Agua (lago and river) and the Sectores de Ramas: the bot cannot cross them, so it teleports past.
    const hueco = [...layout.aguas, ...layout.sectoresDeRamas].find((a) => panda.x > a.x - 45 && panda.x < a.x + a.width);
    if (hueco) panda.body.reset(hueco.x + hueco.width + 60, feetAt(hueco.x + hueco.width + 60));
    const now = performance.now();
    // The bot does not fight: in the Arena the Jefe is taken as beaten.
    if (rules.pelea?.golpes) {
      rules.pelea.golpes = 0;
      bot.log.push('Jefe taken as beaten');
    }
    // Out of Corazones: a teleport before she is out of the Caja would be undone by the hop.
    if (rules.inCaja) return;
    const swipe = () => {
      // Bandurrias are jumped over, never swiped: that would only anger them.
      const near = (o) => o !== panda && !o.texture?.key.startsWith('bandurria') && o.body?.enable && o.body.moves && o.x > panda.x && o.x - panda.x < 105 && Math.abs(o.y - panda.y) < 70;
      if (now - lastSwipe > 150 && level.children.list.some(near)) { tap(88); lastSwipe = now; }
    };
    const feet = panda.body.bottom;
    const climb = climbs.find((c) => panda.x > c.x && panda.x < c.top.from + 26 && feet > c.top.y + 2 && feet < c.floor.y + 60);
    if (climb) {
      climb.since ||= now;
      if (now - climb.since > 60000) {
        const next = layout.puntosDeControl.find((x) => x > climb.top.from) ?? layout.bedX - 100;
        bot.log.push(`cannot climb to ${climb.top.from}: on to ${next}`);
        panda.body.reset(next, feetAt(next));
        return;
      }
      [mark, markAt] = [panda.x, now];
      swipe();
      const on = panda.body.blocked.down && [...climb.steps, climb.floor].find((s) => Math.abs(s.y - feet) < 3 && panda.x > s.from - 27 && panda.x < s.to + 27);
      if (on) target = nextStep(climb, on);
      if (!target) return;
      // In the air, over the next one. On a support, first to its point nearest to there.
      const aim = clamp(panda.x, target.from + 30, target.to - 30);
      const goal = on ? clamp(aim, on.from - 10, on.to + 10) : aim;
      const off = goal - panda.x;
      key(off > 6 ? 'keydown' : 'keyup', 39);
      key(off < -6 ? 'keydown' : 'keyup', 37);
      if (on && (Math.abs(off) <= 6 || panda.body.blocked.right) && now - lastJump > 300) { tap(32); lastJump = now; }
      return;
    }
    if (target) { target = undefined; key('keyup', 37); }
    let from = panda.x;
    let again = false;
    if (panda.x < mark - 100) {
      from = mark;
      again = falls.some((x) => Math.abs(x - from) < 150);
      falls.push(from);
    }
    // Getting somewhere, or sent back.
    if (panda.x > mark + 20 || panda.x < mark - 100) { mark = panda.x; markAt = now; }
    if (again || now - markAt > 3000) {
      const next = layout.puntosDeControl.find((x) => x > from) ?? layout.bedX - 100;
      bot.log.push(`stuck at ${Math.round(from)},${bot.y}: on to ${next}`);
      panda.body.reset(next, feetAt(next));
      return;
    }
    swipe();
    // Before a Derrumbe: up its Ramas, straight up where one is overhead, else across from the edge. No Alas.
    const derrumbe = layout.estorbos.find((e) => e.kind === 'derrumbe' && panda.x < e.x && e.x - panda.x < 800);
    const ramas = derrumbe ? layout.platforms.filter((p) => p.x + p.width <= derrumbe.x && derrumbe.x - p.x < 800) : [];
    const start = Math.min(...ramas.map((p) => p.x));
    const suelo = derrumbe && L.alturaEn(layout, derrumbe.x);
    const { bottom } = panda.body;
    if (panda.x > start && bottom > suelo - L.ESTORBOS.derrumbe.height + 2) {
      // A jump straight up stays straight until she lands, or she overshoots a narrow Rama.
      let right = !bot.up;
      if (panda.body.blocked.down) {
        const onPath = bottom >= suelo - 2;
        // A Rama over her, within a jump and with room for her body.
        const above = ramas.some((p) => p.y < bottom - 2 && p.y > bottom - 130 && panda.x > p.x + 30 && panda.x < p.x + p.width - 20);
        const edge = !onPath && ramas.some((p) => Math.abs(p.y - bottom) < 2 && panda.x > p.x + p.width - 15 && panda.x < p.x + p.width + 26);
        right = !above;
        if (above || edge) bot.up = above;
        if ((above || edge) && now - lastJump > 300) { tap(32); lastJump = now; }
        // Fell past the first Rama, onto the path or its espinas: back to the first tree. A Pozo respawns her instead.
        if (onPath && (panda.body.blocked.right || panda.x > start + 80)) {
          bot.log.push(`fell before the Derrumbe at ${derrumbe.x}`);
          panda.body.reset(start, feetAt(start));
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
    const bird = level.children.list.some((o) => /^(bandurria|cortadora|liebre-corre)/.test(o.texture?.key) && o.x - panda.x > 40 && o.x - panda.x < (/^cortadora/.test(o.texture.key) && o.body.velocity.x > 0 ? 90 : 110));
    // A Liebre under Pinchos is met with the swipe instead.
    const low = layout.pinchos.some((p) => p.punta === 'abajo' && panda.x > p.x - 120 && panda.x < p.x + p.width + 30);
    // Jumps at each piedra and tronco.
    const wall = layout.estorbos.some((e) => {
      if (e.kind === 'derrumbe') return false;
      const d = e.x - (e.kind === 'tronco' ? 45 : 25) - panda.x;
      return d > 0 && d < 80;
    });
    // Only the low Chimangos are jumped; the others fly over her.
    const chimango = level.children.list.some((o) => o.texture?.key.startsWith('chimango') && o.body.enable && o.y > L.alturaEn(layout, o.x) - 70 && o.x - panda.x > 70 && o.x - panda.x < 140);
    // Before a Fogón: wait on the ground for the brasa baja, then jump it.
    const fire = layout.fogones.find((x) => panda.x > x - 200 && panda.x < x - 60);
    const wait = fire && panda.body.blocked.down && !level.children.list.some((o) => o.x === fire && o.texture?.key.startsWith('fogon-brasa'));
    key(wait ? 'keyup' : 'keydown', 39);
    const hazard = panda.body.blocked.right || wall || chimango || (bird && !low) || (fire && !wait && panda.x > fire - 125) || edges.some((x) => panda.x > x - 45 && panda.x < x + 10) || drops.some((x) => panda.x > x - 20 && panda.x < x + 10) || layout.thorns.some((x) => panda.x > x - 110 && panda.x < x - 75);
    if (hazard && panda.body.blocked.down && now - lastJump > 300) { tap(32); lastJump = now; }
  };
  // Inside Phaser's loop a throw would repeat every frame without a word in the log.
  bot.step = () => {
    try {
      step();
    } catch (error) {
      bot.log.push(`bot error at ${bot.x},${bot.y}: ${error.stack}`);
      key('keyup', 39);
      game.events.off('step', bot.step);
      finish(bot);
    }
  };
  key('keydown', 39);
  game.events.on('step', bot.step);
})();
