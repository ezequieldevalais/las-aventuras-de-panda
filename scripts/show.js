// Plays a Secreto for real: puts Panda beside it, walks her into it and waits for its Show to end. In the page of
// `npm run dev`:
//   await import('/scripts/show.js'); await show(0)   // 0 día, 1 tarde, 2 noche, 3 cueva
//   await show(3, { desde: 'derecha', alas: true })   // from the right, with the Alas de vampiro
// Returns her position, speed and Corazones `antes` and `despues` the Show, and the `objetos` it left in the scene
// (whatever is new in the level since she got the Secreto).
// `pausa: 4000` puts the Pausa 4000 ms into the Show and returns there, for the screenshot: `await seguir()` goes on to
// the end and returns the rest.
// At phone size: `await celular('show', 0, { pausa: 4000 })`, then the same `await seguir()`.
// To film a Show without playing it: `scripts/film.js`.
import { fueraDeLaCaja, onLevel, wait } from './go.js';

const key = (type, keyCode) => window.dispatchEvent(new KeyboardEvent(type, { keyCode, bubbles: true }));
const tap = (code) => (key('keydown', code), setTimeout(() => key('keyup', code), 60));

const until = async (done, ms, message, gaveUp) => {
  for (let i = 0; !done() && !gaveUp(); i++) {
    if (i * 50 >= ms) throw new Error(message);
    await wait(50);
  }
};

window.show = (levelIndex, { desde = 'izquierda', alas = false, pausa } = {}) => {
  // One left by `celular` would cover this one.
  document.getElementById('celular')?.remove();
  return onLevel(async ({ scene, start, ready, gaveUp }) => {
    // Always anew: each Secreto only once in a Partida.
    window.__goLevel = undefined;
    await start({ levelIndex });
    await fueraDeLaCaja(scene, gaveUp);
    if (gaveUp()) return;
    ready();
    const { rules, panda, layout, children } = scene;
    if (alas) rules.eatChurro();
    const { x, y } = layout.secreto;
    const lado = desde === 'derecha' ? 1 : -1;
    // First on what is under it, until the camera gets there, as in play.
    const tops = [...layout.ground.map((g) => ({ ...g, x: g.fromX, width: g.toX - g.fromX })), ...layout.platforms]
      .filter((p) => x + lado * 60 >= p.x && x + lado * 60 <= p.x + p.width && p.y > y)
      .map((p) => p.y);
    if (!tops.length) throw new Error(`nothing under the Secreto on that side (desde: '${desde}'): try the other one`);
    const apoyo = Math.min(...tops);
    panda.body.reset(x + lado * 60, apoyo - 32);
    await wait(1500);
    // Too high to get it from there: beside it in the air, as at the end of a jump.
    if (apoyo - y > 60) panda.body.reset(x + lado * 46, y - 6);

    const estado = () => ({ x: Math.round(panda.x), y: Math.round(panda.y), vx: Math.round(panda.body.velocity.x), vy: Math.round(panda.body.velocity.y), hearts: rules.hearts });
    let antes;
    let despues;
    let objetos;
    let habia;
    let ms = 0;
    let parar = pausa;
    let pausado;
    scene.onUpdate((_time, delta) => {
      if (despues) return;
      if (!antes) {
        if (!rules.inShow) return;
        antes = estado();
        habia = new Set(children.list);
      } else ms += delta;
      if (!rules.inShow) {
        despues = estado();
        // Not the HUD (depth 100), that draws itself anew all the time.
        objetos = children.list.filter((o) => !habia.has(o) && o.depth < 100).map((o) => o.texture?.key ?? o.type);
      } else if (ms >= parar) {
        parar = undefined;
        pausado = Math.round(ms);
        tap(80);
      }
    });
    const end = async (gaveUp) => {
      await until(() => despues, 30_000, 'the Show did not end: is the tab in front?', gaveUp);
      return { antes, despues, objetos };
    };

    const flecha = lado < 0 ? 39 : 37;
    key('keydown', flecha);
    try {
      await until(() => antes, 2000, 'she did not get the Secreto', gaveUp);
    } finally {
      key('keyup', flecha);
    }
    window.__seguir = () =>
      onLevel(({ ready, gaveUp }) => {
        ready();
        if (window.__game.scene.isActive('pause')) tap(80);
        return end(gaveUp);
      });
    if (pausa === undefined) return end(gaveUp);
    await until(() => despues || window.__game.scene.isActive('pause'), 30_000, 'the Pausa did not come: is the tab in front?', gaveUp);
    // A couple of frames, so that it is on screen.
    await wait(100);
    return despues ? { antes, despues, objetos } : { antes, pausa: pausado };
  });
};

window.seguir = () => (document.getElementById('celular')?.contentWindow ?? window).__seguir();
