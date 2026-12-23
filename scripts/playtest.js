// Run `npm run dev`, then run this file's contents in the page (Chrome console
// or javascript_tool). It starts a fresh level by itself (`__level`
// 0 día, 1 tarde, 2 noche, 3 cueva) and waits for Panda to hop out of the starting Caja; set
// `__botFrom = x` (tarde 6300,
// noche 4620: just before a Derrumbe)
// first to start further along. `await __bot.done` waits for the Camita (over
// 2 minutes from the start, so poll `__bot` if the tool times out sooner).
// The name screen of the Tabla de tiempos is skipped: nothing is saved.
// Every Corazón lost goes to `__bot.log` with what was near Panda.
// Supervivencia: set `__pantalla = n` to start in that Pantalla with three Corazones. The bot does not play it:
// it only leaves `__bot.pantalla`, `__bot.faltan` (Enemigos still to defeat) and `__bot.hearts` to read.
// State for spot checks: __game.scene.getScene('level') -> .panda, .rules.
// Teleport: level.panda.body.reset(x, y). The bot ignores platforms and Churros, except to climb a wall by its
// Salientes and Plataformas móviles (the trepadas of the Cueva): from wherever she is, or falls to, by the fewest jumps
// to the top, waiting for the moment to jump to what moves. Before a Fuga de gas it waits for the fire to go out.
// It teleports across the Agua and the Sectores de Ramas: cross them by hand to test them. It does not fight a Jefe.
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
  const jugada = window.__pantalla && { pantalla: window.__pantalla, hearts: 3, wings: false };
  await new Promise((resolve) => {
    scene.events.once('create', resolve);
    // Explicit data: without it Phaser repeats the last level's.
    game.scene.getScenes(true)[0].scene.start('level', jugada ? { jugada } : { levelIndex: window.__level ?? 0 });
  });
  if (jugada) {
    window.__bot = {
      get pantalla() { return scene.rules.pantalla; },
      get faltan() { return scene.rules.faltan; },
      get hearts() { return scene.rules.hearts; },
    };
    return;
  }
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
    const losas = layout.plataformasMoviles.flatMap((movil, deck) => (movil.x >= before.fromX && movil.x + movil.width <= top.fromX ? [{ movil, deck, y: movil.y }] : []));
    if (!apoyos.length || (before.y - top.y < 124 && top.fromX - before.toX < 200)) return [];
    // What moves gets its from, to and y each frame.
    const steps = [...apoyos.map((p) => ({ from: p.x, to: p.x + p.width, y: p.y })), ...losas];
    const floor = { from: before.fromX, to: before.toX, y: before.y };
    return [{ x: Math.min(...apoyos.map((p) => p.x)) - 200, floor, steps, top: { from: top.fromX, to: top.toX, y: top.y }, since: 0 }];
  });
  // All the room it moves in: `y` at its highest and `low` at its lowest.
  const sweep = ({ movil: m, from, to, y }) => (m ? { from: m.x, to: m.x + m.width + (m.dx ?? 0), y: m.y, low: m.y + (m.dy ?? 0) } : { from, to, y, low: y });
  // Whether there may be a moment to jump from a to b.
  const jumps = (a, b) => {
    const [s, t] = [sweep(a), sweep(b)];
    const rise = s.y - t.low;
    if (rise > 124) return false;
    const air = (L.JUMP_SPEED + Math.sqrt(L.JUMP_SPEED ** 2 - 2 * L.GRAVITY * rise)) / L.GRAVITY;
    return Math.max(0, t.from - s.to, s.from - t.to) <= L.SPEED * air * 0.75;
  };
  // The next support on the way from `from` to the top, by the fewest jumps.
  const nextStep = (climb, from) => {
    const back = new Map([[climb.top, undefined]]);
    for (const [t] of back) {
      if (t !== climb.top && t === from) break;
      for (const s of [climb.floor, ...climb.steps]) if (!back.has(s) && sweep(s).y > sweep(t).y && jumps(s, t)) back.set(s, t);
    }
    return back.get(from);
  };
  let target;
  // When the jump on its way comes down.
  let landAt = 0;
  const clamp = (x, from, to) => Math.max(from, Math.min(to, x));
  // Where a support will be in `seconds`, worked out from where its deck is and which way it goes.
  const future = (step, seconds) => {
    const { movil: m, body } = step;
    if (!m) return step;
    const [done, speed] = m.dx ? [(body.x - m.x) / m.dx, body.velocity.x] : [(body.y - m.y) / m.dy, body.velocity.y];
    const angle = Math.acos(clamp(1 - 2 * done, -1, 1)) * (speed < 0 ? -1 : 1);
    const t = (1 - Math.cos(angle + (2 * Math.PI * seconds) / m.seconds)) / 2;
    const x = m.x + (m.dx ?? 0) * t;
    return { from: x, to: x + m.width, y: m.y + (m.dy ?? 0) * t };
  };
  // The seconds in the air of a jump to t that leaves x in `wait` seconds; 0 if it does not get there.
  const leap = (x, feet, t, wait = 0) => {
    const height = (air) => feet - L.JUMP_SPEED * air + (L.GRAVITY * air ** 2) / 2;
    let air = L.JUMP_SPEED / L.GRAVITY;
    if (height(air) > future(t, wait + air).y - 6) return 0;
    while (height(air) < future(t, wait + air).y) air += 1 / 60;
    const { from, to } = future(t, wait + air);
    return Math.abs(clamp(x, from + 10, to - 10) - x) <= L.SPEED * air * 0.9 ? air : 0;
  };
  // The Fugas de gas: what each fire covers, and when it last went out.
  const fuegos = layout.fugas.map((f) => ({ ...L.fuegoDe(f), outAt: -Infinity, phase: '' }));
  const FUEGO_EN = 3;
  // Seconds left until it burns; none while it does, or before having seen it go out.
  const left = (f, now) => (f.phase === 'fuego' ? 0 : FUEGO_EN - (now - f.outAt) / 1000);
  const burns = (x, feet) => fuegos.find((f) => x + 30 > f.x && x - 30 < f.x + f.width && feet > f.y && feet - 52 < f.y + f.height);
  // Those in the way of who walks the path.
  const enElCamino = fuegos.filter((f) => f.y + f.height > L.alturaEn(layout, f.x) - 60);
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
    level.children.list.filter((o) => /^fuga-\d/.test(o.texture?.key)).forEach((cano, i) => {
      const phase = cano.texture.key.split('-')[2];
      if (phase === 'apagada' && fuegos[i].phase === 'fuego') fuegos[i].outAt = now;
      fuegos[i].phase = phase;
    });
    // The bot does not fight: in the Arena the Jefe is taken as beaten.
    if (rules.pelea?.golpes) {
      rules.pelea.vencer();
      bot.log.push('Jefe taken as beaten');
    }
    // Against the wall of the Arena until the end of the cierre: not stuck.
    if (rules.pelea && rules.pelea.paso !== 'vencido') markAt = now;
    // Out of Corazones: a teleport before she is out of the Caja would be undone by the hop.
    if (rules.inCaja) return;
    const swipe = () => {
      // Bandurrias are jumped over, never swiped: that would only anger them.
      const near = (o) => o !== panda && !o.texture?.key.startsWith('bandurria') && o.body?.enable && o.body.moves && o.x > panda.x && o.x - panda.x < 105 && Math.abs(o.y - panda.y) < 70;
      // A Murciélago dives from either side: she turns to face it.
      const bat = level.children.list.find((o) => o.texture?.key.startsWith('murcielago-vuela') && o.body?.enable && Math.abs(o.x - panda.x) < 75 && Math.abs(o.y - panda.y) < 50);
      if (now - lastSwipe > 150 && (bat || level.children.list.some(near))) {
        if (bat) panda.setFlipX(bat.x < panda.x);
        tap(88);
        lastSwipe = now;
      }
    };
    const feet = panda.body.bottom;
    const climb = climbs.find((c) => panda.x > c.x && panda.x < c.top.from + 26 && feet > c.top.y + 2 && feet < c.floor.y + 60);
    if (climb) {
      climb.since ||= now;
      if (now - climb.since > 90000) {
        const next = layout.puntosDeControl.find((x) => x > climb.top.from) ?? layout.bedX - 100;
        bot.log.push(`cannot climb to ${climb.top.from}: on to ${next}`);
        panda.body.reset(next, feetAt(next));
        return;
      }
      [mark, markAt] = [panda.x, now];
      swipe();
      const decks = level.children.list.filter((o) => o.type === 'Zone' && o.body?.immovable && o.body.moves);
      for (const s of climb.steps) {
        if (!s.movil) continue;
        s.body = decks[s.deck].body;
        Object.assign(s, future(s, 0));
      }
      const on = panda.body.blocked.down && [...climb.steps, climb.floor].find((s) => Math.abs(s.y - feet) < (s.movil ? 8 : 3) && panda.x > s.from - 27 && panda.x < s.to + 27);
      if (on) target = nextStep(climb, on);
      if (!target) return;
      // In the air, over the next one. On a support, first to its point nearest to there.
      const there = on ? target : future(target, Math.max(0, (landAt - now) / 1000));
      const aim = clamp(panda.x, there.from + 30, there.to - 30);
      const tip = on?.movil ? -20 : 10;
      const goal = on ? clamp(aim, on.from - tip, on.to + tip) : aim;
      const off = goal - panda.x;
      key(off > 6 ? 'keydown' : 'keyup', 39);
      key(off < -6 ? 'keydown' : 'keyup', 37);
      // Anywhere on what moves: there is no waiting for its tip.
      if (!on || !(Math.abs(off) <= 6 || on.movil || panda.body.blocked.right) || now - lastJump <= 300) return;
      const air = leap(panda.x, feet, target);
      if (!air && (on.movil || target.movil)) return;
      // Into a fire that is out, only with time to leave it: from where she comes down to where the next jump starts.
      const fuego = burns(aim, target.y);
      if (fuego && target !== climb.top) {
        const next = nextStep(climb, target);
        const start = clamp(clamp(aim, next.from + 30, next.to - 30), target.from - 5, target.to + 5);
        let stay = Math.abs(start - aim) / L.SPEED + 0.15;
        while (air + stay < left(fuego, now) - 0.1 && !leap(start, target.y, next, air + stay)) stay += 0.05;
        if (air + stay >= left(fuego, now) - 0.1) return;
      }
      tap(32);
      lastJump = now;
      landAt = now + air * 1000;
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
    // Before a Fuga de gas: wait until there is time to get past the fire.
    const gas = panda.body.blocked.down && enElCamino.some((f) => panda.x > f.x - 150 && panda.x < f.x - 30 && left(f, now) < (f.x + f.width + 40 - panda.x) / L.SPEED + 0.1);
    if (gas) markAt = now;
    // Before a Topo about to come out: stop short, so that it comes out ahead and the swipe above meets it.
    const topo = panda.body.blocked.down && level.children.list.some((o) => o.texture?.key.startsWith('topo-tiembla') && o.x - panda.x > 45 && o.x - panda.x < 75);
    key(wait || gas || topo ? 'keyup' : 'keydown', 39);
    const hazard = !gas && !topo && (panda.body.blocked.right || wall || chimango || (bird && !low) || (fire && !wait && panda.x > fire - 125) || edges.some((x) => panda.x > x - 45 && panda.x < x + 10) || drops.some((x) => panda.x > x - 20 && panda.x < x + 10) || layout.thorns.some((x) => panda.x > x - 110 && panda.x < x - 75));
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
