// Puts Panda at a spot of a level, to look at it or play it by hand. In the page of `npm run dev`:
//   await import('/scripts/go.js'); await go(1, 12950)   // 0 día, 1 tarde, 2 noche, 3 cueva
// then take a screenshot. `y` is where her feet go; without it, on the path (over a gap, high in the air).
// Returns where she ended up and her Corazones.
window.go = async (levelIndex, x, y) => {
  const game = window.__game;
  const scene = game.scene.getScene('level');
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  if (!scene.scene.isActive() || window.__goLevel !== levelIndex) {
    await new Promise((resolve) => {
      scene.events.once('create', resolve);
      game.scene.getScenes(true)[0].scene.start('level', { levelIndex });
    });
    window.__goLevel = levelIndex;
  }
  // A teleport before she is out of the starting Caja would be undone by the hop.
  while (scene.rules.inCaja) await wait(50);
  // From the scene, not from level.ts: see the hot reload trap in film.js.
  const ground = scene.layout.ground.find((g) => x >= g.fromX && x <= g.toX);
  scene.panda.body.reset(x, (y ?? ground?.y ?? 200) - 32);
  await wait(700);
  return { x: Math.round(scene.panda.x), feet: Math.round(scene.panda.body.bottom), hearts: scene.rules.hearts };
};
