// Puts Panda at a spot of a level, to look at it or play it by hand. In the page of `npm run dev`:
//   await import('/scripts/go.js'); await go(1, 12950)   // 0 día, 1 tarde, 2 noche, 3 cueva
// then take a screenshot. `y` is where her feet go; without it, on the path (over a gap, high in the air).
// Returns where she ended up and her Corazones.
// Rejects with the level's error, or after a few seconds if it does not start. After an error of the
// level the game's loop is dead: reload the page.
window.go = async (levelIndex, x, y) => {
  const game = window.__game;
  const scene = game.scene.getScene('level');
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  // Set once go() has failed, so that it does not teleport her later.
  let gaveUp = false;
  let onError;
  let timer;
  // What the game's loop throws only reaches the window: nothing here would see it otherwise.
  const failed = new Promise((_, reject) => {
    onError = (event) => reject(event.error ?? new Error(event.message));
    window.addEventListener('error', onError);
    timer = setTimeout(() => reject(new Error('the level did not start: reload the page, with its tab in front')), 8000);
  });
  const teleport = async () => {
    if (!scene.scene.isActive() || window.__goLevel !== levelIndex) {
      await new Promise((resolve) => {
        scene.events.once('create', resolve);
        game.scene.getScenes(true)[0].scene.start('level', { levelIndex });
      });
      window.__goLevel = levelIndex;
    }
    // A teleport before she is out of the starting Caja would be undone by the hop.
    while (scene.rules.inCaja && !gaveUp) await wait(50);
    if (gaveUp) return;
    clearTimeout(timer);
    // From the scene, not from level.ts: see the hot reload trap in film.js.
    const ground = scene.layout.ground.find((g) => x >= g.fromX && x <= g.toX);
    scene.panda.body.reset(x, (y ?? ground?.y ?? 200) - 32);
    await wait(700);
    return { x: Math.round(scene.panda.x), feet: Math.round(scene.panda.body.bottom), hearts: scene.rules.hearts };
  };
  try {
    return await Promise.race([teleport(), failed]);
  } finally {
    gaveUp = true;
    clearTimeout(timer);
    window.removeEventListener('error', onError);
  }
};
