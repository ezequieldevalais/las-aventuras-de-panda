// Puts Panda at a spot of a level, to look at it or play it by hand. In the page of `npm run dev`:
//   await import('/scripts/go.js'); await go(1, 12950)   // 0 día, 1 tarde, 2 noche, 3 cueva
// then take a screenshot. `y` is where her feet go; without it, on the path (over a gap, high in the air).
// Returns where she ended up and her Corazones.
// A Pantalla of the Supervivencia, with that many Corazones: `await pantalla(4, 2)`. Returns once it gets going.
// At phone size (an iframe of 844x390 with `?touch`, over the page), either one: `await celular('go', 1, 12950)`
// or `await celular('pantalla', 4, 2)`. Each call loads the game anew.
// Rejects with the level's error, or after a few seconds if it does not start. After an error of the
// level the game's loop is dead: reload the page.
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Until she is out of the starting Caja: a teleport before that would be undone by the hop.
export const fueraDeLaCaja = async (scene, gaveUp) => {
  while (scene.rules.inCaja && !gaveUp()) await wait(50);
};

// Runs `work` on the level. It gets `start(data)`, which starts the level over with that data; `ready()`, to call
// once the level is running; and `gaveUp()`.
export const onLevel = async (work) => {
  const game = window.__game;
  const scene = game.scene.getScene('level');
  // Set once it has failed, so that it does not act later.
  let gaveUp = false;
  let onError;
  let timer;
  // What the game's loop throws only reaches the window: nothing here would see it otherwise.
  const failed = new Promise((_, reject) => {
    onError = (event) => reject(event.error ?? new Error(event.message));
    window.addEventListener('error', onError);
    timer = setTimeout(() => reject(new Error('the level did not start: reload the page, with its tab in front')), 8000);
  });
  const start = (data) =>
    new Promise((resolve) => {
      scene.events.once('create', resolve);
      game.scene.getScenes(true)[0].scene.start('level', data);
    });
  try {
    return await Promise.race([work({ scene, start, ready: () => clearTimeout(timer), gaveUp: () => gaveUp }), failed]);
  } finally {
    gaveUp = true;
    clearTimeout(timer);
    window.removeEventListener('error', onError);
  }
};

window.go = (levelIndex, x, y) =>
  onLevel(async ({ scene, start, ready, gaveUp }) => {
    if (!scene.scene.isActive() || window.__goLevel !== levelIndex) {
      await start({ levelIndex });
      window.__goLevel = levelIndex;
    }
    await fueraDeLaCaja(scene, gaveUp);
    if (gaveUp()) return;
    ready();
    // From the scene, not from level.ts: see the hot reload trap in film.js.
    const ground = scene.layout.ground.find((g) => x >= g.fromX && x <= g.toX);
    scene.panda.body.reset(x, (y ?? ground?.y ?? 200) - 32);
    await wait(700);
    return { x: Math.round(scene.panda.x), feet: Math.round(scene.panda.body.bottom), hearts: scene.rules.hearts };
  });

window.pantalla = (n, hearts = 3) =>
  onLevel(async ({ scene, start, ready, gaveUp }) => {
    window.__goLevel = undefined;
    await start({ jugada: { pantalla: n, hearts, wings: false } });
    // Until the view is up, the cartel is gone and the Enemigos move.
    while (scene.rules.quieto && !gaveUp()) await wait(50);
    ready();
    return { pantalla: scene.rules.pantalla, hearts: scene.rules.hearts, faltan: scene.rules.faltan };
  });

window.celular = async (name, ...args) => {
  document.getElementById('celular')?.remove();
  const frame = Object.assign(document.createElement('iframe'), { id: 'celular', src: '/?touch' });
  frame.style.cssText = 'position:fixed;top:0;left:0;width:844px;height:390px;border:0;z-index:9999';
  await new Promise((resolve) => {
    frame.onload = resolve;
    document.body.append(frame);
  });
  const page = frame.contentWindow;
  // `load` comes after main.ts, but the first scene starts on a later frame.
  for (let i = 0; !page.__game?.scene.getScenes(true).length; i++) {
    if (i === 160) throw new Error('the game did not load in the iframe');
    await wait(50);
  }
  await new Promise((onload, onerror) => {
    const script = Object.assign(page.document.createElement('script'), { type: 'module', src: name === 'show' ? '/scripts/show.js' : '/scripts/go.js', onload, onerror });
    page.document.body.append(script);
  });
  return page[name](...args);
};
