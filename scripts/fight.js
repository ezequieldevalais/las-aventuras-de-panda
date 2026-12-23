// Plays the fight with a Jefe step by step and films it. In the page of `npm run dev`:
//   await import('/scripts/fight.js')
//   fight.boot(0)                                     // 0 Cóndor, 1 Mochilero, 2 Veterinario, 3 Perro
//   await fight.run(5000, { every: 300 }); fight.show()   // the presentación as a film strip: then take a screenshot
//   await fight.run(90000, { bot: fight.bots[0], until: (p) => !p.golpes })   // a bot fights until the last golpe
//   await fight.run(4000, { every: 300 }); fight.show()   // the cierre
// `run` stops after that many ms of game, or when `until` says so, and returns where the fight is and a log of the
// pasos and the Corazones lost. `god: true` gives them back, to get through a Fase the bot does not play clean.
// `fight.p` is the Pelea; its golpear(), vencer() and golpes serve to jump ahead.
//   await fight.drop(30)      // Panda falls on the Jefe that walks (Mochilero), 30 px from his middle
//   await fight.pause(0)      // t of the presentación before, during and after a pause
//   await fight.comeBack(0)   // loses all her Corazones and walks in again from the third Caja
// Phone: resizing the window may not change the page. Put `/?touch` in an iframe of 844x390, load this file inside it
// (a <script type="module"> in its document) and use its contentWindow.fight. The buttons are not in the strip: there,
// screenshot the page after a run without show().
// Reload the page to play again: the game's own loop stays asleep. For the clock and the hot reload, see film.js.
const game = window.__game;
const level = game.scene.getScene('level');
const [LEFT, JUMP, RIGHT, PAUSE, SWIPE] = [37, 32, 39, 80, 88];
const FRAME = 1000 / 60;
let now = (window.__filmNow ??= performance.now());
Date.now = () => Math.round(1.8e12 + now);
const step = () => game.step((window.__filmNow = now += FRAME), FRAME);
const steps = (n, until) => { for (let i = 0; i < n && !until?.(); i++) step(); };
const snapshot = () => new Promise((resolve) => (game.renderer.snapshot(resolve), step()));

const held = new Set();
const press = (keyCode, down) => {
  if (down === held.has(keyCode)) return;
  window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { keyCode, bubbles: true }));
  down ? held.add(keyCode) : held.delete(keyCode);
};
let shots = [];
let log = [];
let t = 0;
// The key of a tap and when it comes up.
let tapped;
const tap = (keyCode) => {
  if (tapped) return;
  press(keyCode, true);
  tapped = [keyCode, t + 80];
};

const start = (levelIndex) => {
  game.loop.sleep();
  for (const keyCode of [...held]) press(keyCode, false);
  [shots, log, t, tapped] = [[], [], 0, undefined];
  game.scene.getScenes(true)[0].scene.start('level', { levelIndex });
  steps(5);
  steps(600, () => !level.rules.inCaja);
};
const state = () => {
  const { panda, rules, layout } = level;
  const { paso, t: into, fase, golpes } = fight.p;
  return { ms: Math.round(t), paso, t: +into.toFixed(2), fase, golpes, hearts: rules.hearts, x: Math.round(panda.x - layout.arena.x) };
};

// Moves of a bot. Every x is from the left of the Arena.
const at = () => level.panda.x - level.layout.arena.x;
const goTo = (x) => {
  press(LEFT, x - at() < -8);
  press(RIGHT, x - at() > 8);
};
const stay = () => goTo(at());
const find = (test) => level.children.list.filter((o) => o.visible && test(o));
const inArena = (sprite) => sprite.x - level.layout.arena.x;
// Goes next to `x`, on the side of the middle, and swipes at it.
const hit = (x, gap, side = x < 480 ? 1 : -1) => {
  if (Math.abs(at() - x - side * gap) > 14) return goTo(x + side * gap);
  stay();
  level.panda.setFlipX(side > 0);
  tap(SWIPE);
};
// Fase 1 of the Veterinario and the Perro: waits in the middle, jumps the embestida and hits him at the end.
const embestida = (p, sprite, abierto) => {
  if (p.paso === abierto && !p.tocado) return hit(inArena(sprite), 74);
  if (p.paso !== 'embestida') return goTo(480);
  stay();
  if (Math.abs(inArena(sprite) - at()) < 190 && level.panda.body.blocked.down) tap(JUMP);
};
let landing;

const bots = [
  // Cóndor. In the Fase 2 the way up to the high Rama is a teleport: climb it by hand to test it.
  (p) => {
    const { panda, layout } = level;
    if (p.tregua) return stay();
    if (!p.fase) {
      const x = p.blanco - layout.arena.x;
      if (p.paso === 'clavado' && !p.tocado) return hit(x, 62);
      return p.paso === 'picada' || p.paso === 'aviso' ? goTo(x < 480 ? x + 160 : x - 160) : stay();
    }
    const rama = layout.platforms.filter((r) => r.x >= layout.arena.x).sort((a, b) => a.y - b.y)[0];
    const side = p.turno % 2 ? 1 : -1;
    if (p.paso === 'acecho' && p.t < 0.5) panda.body.reset(side < 0 ? rama.x + 40 : rama.x + rama.width - 40, rama.y - 32);
    const [condor] = find((o) => o.body && o.texture?.key.startsWith('condor-'));
    if (p.paso === 'pasada' && !p.tocado && (panda.x - condor.x) * side < 200) press(side < 0 ? LEFT : RIGHT, true);
    else if (p.paso !== 'pasada' || p.tocado) stay();
  },
  // Mochilero. In the Fase 2 it does not dodge all that flies: use `god`.
  (p) => {
    const x = p.x - level.layout.arena.x;
    const grounded = level.panda.body.blocked.down;
    if (p.tregua) return stay();
    if (p.fase) {
      const [mochila] = find((o) => o.texture?.key.startsWith('mochilero-mochila'));
      if (p.paso === 'suelo' && !p.tocado) return hit(inArena(mochila), 50, at() < inArena(mochila) ? -1 : 1);
      return goTo(at() < x ? 60 : 900);
    }
    if (landing !== undefined) {
      goTo(landing);
      if (grounded && Math.abs(at() - landing) < 30) landing = undefined;
    } else if (p.detras(level.panda.x)) p.tocado ? goTo(x - p.mira * 200) : hit(x, 62, -p.mira);
    else if (Math.abs(at() - x) < 150 && grounded) {
      landing = x + (x > at() ? 120 : -120);
      tap(JUMP);
    } else stay();
  },
  // Veterinario.
  (p) => {
    if (p.tregua) return stay();
    const [vet] = find((o) => o.texture?.key.startsWith('vet-'));
    if (!p.fase) return embestida(p, vet, 'trabado');
    if (p.turno % 2) {
      // Between the first two points, which are there, hidden, from the throw until the last one lands.
      const points = level.children.list.filter((o) => o.type === 'Ellipse' && o.width === 56).map(inArena);
      if (points.length > 1) return goTo((points[0] + points[1]) / 2);
      return stay();
    }
    if (Math.abs(at() - 480) > 10) return goTo(480);
    stay();
    level.panda.setFlipX(false);
    if (find((o) => o.texture?.key.startsWith('vacuna')).some((v) => inArena(v) > at() && inArena(v) - at() < 75)) tap(SWIPE);
  },
  // Perro.
  (p) => {
    if (p.tregua) return stay();
    const [perro] = find((o) => o.texture?.key.startsWith('perro-'));
    if (!p.fase) return embestida(p, perro, 'mareado');
    const onda = find((o) => o.texture?.key.startsWith('onda')).some((o) => inArena(o) > at() - 30 && inArena(o) - at() < 130);
    if (onda && level.panda.body.blocked.down) tap(JUMP);
    if (p.paso === 'jadea' && !p.tocado) return hit(inArena(perro), 74);
    goTo(480);
  },
];

const fight = (window.fight = {
  bots,
  step,
  state,
  boot(levelIndex) {
    start(levelIndex);
    landing = undefined;
    const { arena, ground } = level.layout;
    const x = arena.x + 100;
    level.panda.body.reset(x, ground.find((g) => x >= g.fromX && x <= g.toX).y - 32);
    steps(20, () => level.rules.pelea);
    fight.p = level.rules.pelea;
    return state();
  },
  async run(ms, { every, bot, until, god } = {}) {
    const end = t + ms;
    let next = t;
    let { hearts } = level.rules;
    let { paso } = fight.p;
    while (t < end && !until?.(fight.p)) {
      if (tapped && t >= tapped[1]) {
        press(tapped[0], false);
        tapped = undefined;
      }
      bot?.(fight.p);
      if (every && t >= next) {
        shots.push([await snapshot(), `${Math.round(t)} ${fight.p.paso} ${fight.p.t.toFixed(2)}`]);
        next += every;
      } else step();
      t += FRAME;
      if (level.rules.pelea !== fight.p) {
        log.push(`${Math.round(t)} out of the fight`);
        break;
      }
      if (level.rules.hearts < hearts) log.push(`${Math.round(t)} lost a Corazón in ${fight.p.paso}`);
      if (god) level.rules.hearts = 3;
      hearts = level.rules.hearts;
      if (fight.p.paso !== paso) log.push(`${Math.round(t)} ${(paso = fight.p.paso)}, Fase ${fight.p.fase + 1}, ${fight.p.golpes} golpes`);
    }
    return JSON.stringify({ ...state(), log: log.splice(0) });
  },
  // The shots so far as a strip over the page. `crop`: [x, y, width, height] of the screen, to look from close.
  show(cols = 5, [x, y, width, height] = [0, 0, 960, 540]) {
    document.getElementById('film')?.remove();
    const [w, h] = [480, (480 * height) / width];
    const strip = Object.assign(document.createElement('canvas'), { id: 'film', width: w * cols, height: h * Math.ceil(shots.length / cols) });
    strip.style.cssText = 'position:fixed;inset:0;z-index:9999;width:100vw;height:100vh;object-fit:contain;background:#222';
    document.body.append(strip);
    const ctx = strip.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.font = '18px monospace';
    ctx.fillStyle = '#fff';
    shots.splice(0).forEach(([image, label], i) => {
      const [left, top] = [(i % cols) * w, Math.floor(i / cols) * h];
      ctx.drawImage(image, x, y, width, height, left, top, w - 2, h - 2);
      ctx.fillText(label, left + 6, top + h - 10);
    });
  },
  // For a Jefe that walks: `x` of the Pelea is where he is.
  async drop(dx) {
    stay();
    const { hearts } = level.rules;
    const { golpes } = fight.p;
    level.panda.body.reset(fight.p.x + dx, 260);
    let bounces = 0;
    let falling = false;
    await fight.run(1500, {
      bot: () => {
        const { y } = level.panda.body.velocity;
        if (falling && y < -300) bounces++;
        falling = y > 50;
      },
    });
    return { bounces, hearts: level.rules.hearts - hearts, golpes: fight.p.golpes - golpes, paso: fight.p.paso };
  },
  async pause(levelIndex) {
    fight.boot(levelIndex);
    await fight.run(1300);
    const seen = [fight.p.t];
    const toggle = () => [true, false].forEach((down) => (press(PAUSE, down), steps(6)));
    toggle();
    seen.push(fight.p.t);
    steps(120);
    seen.push(fight.p.t);
    toggle();
    steps(30);
    return [...seen, fight.p.t].map((n) => n.toFixed(3)).join(' ');
  },
  async comeBack(levelIndex) {
    start(levelIndex);
    const { arena, cajas } = level.layout;
    const walkIn = () => {
      press(RIGHT, true);
      steps(900, () => level.rules.pelea);
      press(RIGHT, false);
      fight.p = level.rules.pelea;
    };
    // Through the third Caja: without it she comes back at the start of the level.
    level.panda.body.reset(cajas[2] - 90, 300);
    walkIn();
    const first = fight.p;
    steps(900, () => !first.tregua);
    level.rules.hearts = 1;
    press(RIGHT, true);
    steps(6000, () => level.rules.pelea !== first);
    press(RIGHT, false);
    steps(600, () => !level.rules.inCaja);
    const from = Math.round(level.panda.x - arena.x);
    walkIn();
    return { from, ...state() };
  },
});
