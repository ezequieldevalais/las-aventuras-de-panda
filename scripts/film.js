// A film strip of a Show, to see an animation in one screenshot. In the page of `npm run dev`:
//   await import('/scripts/film.js'); await film(0)   // 0 día, 1 tarde, 2 noche, 3 cueva
// then take a screenshot. `times` are ms into the Show; `zoom: [360, 240]` frames Panda from close.
// Returns how long the Show took, where she was before and after, and what the level was left with.
// Reload the page to play again: the game's own loop stays asleep.
//
// It steps the game by hand, so it also works in a covered window. Two traps when changing it:
// - Phaser's tweens run on Date.now(), not on the step's delta: the clock is replaced here.
// - After a hot reload, import('/src/level.ts') gives a second copy of the module, not the one the game plays:
//   read the level from the scene (`scene.layout`, `scene.rules`).
const TIMES = [200, 500, 900, 1300, 1700, 2300, 2900, 3300, 3700, 4300, 4900, 5300, 5700, 6300, 6900, 7300, 7700, 8300, 9000, 10100];

window.film = async (levelIndex, { times = TIMES, cols = 5, zoom } = {}) => {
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
  const { x, y } = layout.secreto;
  panda.body.reset(x, y);
  // The camera is there before she gets it: a Show reads worldView, which only preRender updates.
  cameras.main.centerOn(x, y).preRender();
  const objects = children.list.length;
  for (let i = 0; i < 60 && !rules.inShow; i++) step();
  if (!rules.inShow) throw new Error('the Show did not start');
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
    if (now - start < (times[shot] ?? Infinity)) step();
    else {
      const puppet = children.list.find((o) => o !== panda && o.depth === 10 && o.texture?.key.startsWith('panda')) ?? panda;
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
