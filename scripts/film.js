// A film strip of a Show, to see an animation in one screenshot. In the page of `npm run dev`:
//   await import('/scripts/film.js'); await film(0)   // 0 día, 1 tarde, 2 noche, 3 cueva
// then take a screenshot. `times` are ms into the Show; `zoom: [360, 240]` frames Panda from close.
// `alas: true` gives her the Alas de vampiro first. To play a Secreto instead of filming it: `scripts/show.js`.
// `fuga: 0` films instead one turn of that Fuga de gas, by its place in the level's list, from when it goes out:
//   await film(3, { fuga: 0, zoom: [480, 270] })
// `murcielago: 0` films the picada of that Murciélago, by its place in the level's list, from when it opens its eyes,
// at a Panda that stands still below it:
//   await film(3, { murcielago: 0, zoom: [640, 360] })
// Returns how long the Show took, where she was before and after, and what the level was left with.
// Reload the page to play again: the game's own loop stays asleep.
//
// It steps the game by hand, so it also works in a covered window. Two traps when changing it:
// - Phaser's tweens run on Date.now(), not on the step's delta: the clock is replaced here.
// - After a hot reload, import('/src/level.ts') gives a second copy of the module, not the one the game plays:
//   read the level from the scene (`scene.layout`, `scene.rules`).
const TIMES = [200, 500, 900, 1300, 1700, 2300, 2900, 3300, 3700, 4300, 4900, 5300, 5700, 6300, 6900, 7300, 7700, 8300, 9000, 10100];
// The picada of a Murciélago: the warning, the way down and the way out.
const TIMES_MURCIELAGO = [0, 200, 400, 550, 700, 850, 1000, 1150, 1300, 1450, 1550, 1700, 1850, 2100, 2400];
// The turn of a Fuga de gas: off, the warning and the fire.
const TIMES_FUGA = [100, 400, 1000, 1900, 2050, 2200, 2400, 2700, 2950, 3020, 3080, 3150, 3300, 3700, 4400, 4520, 4600, 4700, 4900, 5200];

window.film = async (levelIndex, { alas, fuga, murcielago, times = fuga !== undefined ? TIMES_FUGA : murcielago !== undefined ? TIMES_MURCIELAGO : TIMES, cols = 5, zoom } = {}) => {
  const game = window.__game;
  const level = game.scene.getScene('level');
  game.loop.sleep();
  let now = (window.__filmNow ??= performance.now());
  Date.now = () => Math.round(1.8e12 + now);
  const step = () => game.step((window.__filmNow = now += 1000 / 60), 1000 / 60);
  const snapshot = () => new Promise((resolve) => (game.renderer.snapshot(resolve), step()));

  game.scene.getScenes(true)[0].scene.start('level', { levelIndex });
  for (let i = 0; i < 400 && (i < 5 || level.rules.inCaja); i++) step();
  const { panda, rules, layout, children, cameras } = level;
  if (alas) rules.eatChurro();
  const boca = layout.fugas[fuga];
  const percha = layout.murcielagos[murcielago];
  const { x, y } = boca ?? (percha ? { x: percha.x, y: percha.y + 150 } : layout.secreto);
  // The Burbujero is far up: first stand beside it on its repisa until the camera gets there, as in play.
  const repisa = !boca && !percha && layout.secreto.kind === 'burbujero';
  if (repisa) {
    panda.body.reset(x + 60, y + 18);
    for (let i = 0; i < 120; i++) step();
  }
  if (percha) {
    // Held in the air under it where there is no path close below.
    const path = (await import('/src/level.ts')).alturaEn(layout, x - 150);
    panda.body.setAllowGravity(false);
    panda.body.reset(x - 150, path > percha.y && path - percha.y < 350 ? path - 32 : percha.y + 220);
  }
  // Beside a Fuga, on the path: to compare sizes with.
  else if (boca) panda.body.reset(x - 200, ((await import('/src/level.ts')).alturaEn(layout, x - 200) ?? y) - 32);
  else panda.body.reset(x, y);
  // The camera is there before she gets it: a Show reads worldView, which only preRender updates.
  if (!repisa) cameras.main.centerOn(x, y).preRender();
  const objects = children.list.length;
  if (boca) {
    cameras.main.stopFollow();
    const cano = children.list.filter((o) => /^fuga-\d/.test(o.texture?.key))[fuga];
    const until = (phase) => { while (!cano.texture.key.endsWith(phase)) step(); };
    until('fuego');
    until('apagada');
  } else if (percha) {
    cameras.main.stopFollow();
    const despierta = () => children.list.some((o) => o.texture?.key.startsWith('murcielago-despierta'));
    for (let i = 0; i < 60 && !despierta(); i++) step();
    if (!despierta()) throw new Error('the Murciélago did not wake');
  } else {
    for (let i = 0; i < 60 && !rules.inShow; i++) step();
    if (!rules.inShow) throw new Error('the Show did not start');
  }
  const before = [panda.x, panda.y];

  const [width, height] = zoom ?? [960, 540];
  const [w, h] = [400, (400 * height) / width];
  document.getElementById('film')?.remove();
  const strip = Object.assign(document.createElement('canvas'), { id: 'film', width: w * cols, height: h * Math.ceil(times.length / cols) });
  strip.style.cssText = 'position:fixed;inset:0;z-index:9999;width:100vw;height:100vh;object-fit:contain;background:#222';
  document.body.append(strip);
  const ctx = strip.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.font = '16px monospace';
  ctx.fillStyle = '#fff';

  const start = now;
  let ended;
  let after;
  for (let shot = 0; shot < times.length || !ended; ) {
    // A golpe ends the hold in the air, or its knockback would carry her up for good.
    if (percha && panda.body.velocity.y < 0) panda.body.setAllowGravity(true);
    if (now - start < (times[shot] ?? Infinity)) step();
    else {
      const puppet = boca ?? (percha && { x: x - 75, y }) ?? children.list.find((o) => o !== panda && o.depth === 10 && o.texture?.key.startsWith('panda')) ?? panda;
      const image = await snapshot();
      const view = cameras.main.worldView;
      const clamp = (value, max) => Math.max(0, Math.min(max, value));
      const [left, top] = [(shot % cols) * w, Math.floor(shot / cols) * h];
      ctx.drawImage(image, clamp(puppet.x - view.x - width / 2, 960 - width), clamp(puppet.y - view.y - height * 0.6, 540 - height), width, height, left, top, w - 2, h - 2);
      ctx.fillText(String(Math.round(now - start)), left + 6, top + 18);
      shot++;
    }
    if (!ended && !rules.inShow) {
      ended = Math.round(now - start);
      after = [panda.x, panda.y];
    }
  }
  return JSON.stringify({ ms: ended, before, after, objects: [objects, children.list.length] });
};
