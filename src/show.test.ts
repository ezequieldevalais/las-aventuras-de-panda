import { afterEach, beforeEach, expect, test, vi } from 'vitest';

// scripts/show.js runs in the page of `npm run dev`: here, against a fake game with a 3 s Show.
const page = Object.assign(new EventTarget(), {}) as any;
vi.stubGlobal('window', page);
vi.stubGlobal('document', { getElementById: () => null });
vi.stubGlobal('KeyboardEvent', class extends Event {
  keyCode: number;
  constructor(type: string, { keyCode }: { keyCode: number }) {
    super(type);
    this.keyCode = keyCode;
  }
});
// @ts-expect-error: a script without types
await import('../scripts/show.js');

let scene: any;
let paused: boolean;
let grabbedFrom: number;
beforeEach(() => {
  vi.useFakeTimers();
  paused = false;
  let create = () => {};
  let updaters: ((time: number, delta: number) => void)[] = [];
  let dir = 0;
  let showMs = 0;
  const onKey = (event: any) => {
    const down = event.type === 'keydown';
    if (event.keyCode === 37) dir = down ? -1 : 0;
    if (event.keyCode === 39) dir = down ? 1 : 0;
    if (event.keyCode === 80 && down) paused = !paused;
  };
  page.addEventListener('keydown', onKey);
  page.addEventListener('keyup', onKey);
  const panda = {
    x: 0,
    y: 0,
    body: { velocity: { x: 0, y: 0 }, reset: (x: number, y: number) => ((panda.x = x), (panda.y = y)) },
  };
  const loop = setInterval(() => {
    if (paused) return;
    panda.x += dir * 4;
    panda.body.velocity.x = dir * 250;
    if (dir && !scene.rules.used && Math.abs(panda.x - 500) < 40) {
      grabbedFrom = panda.x;
      scene.rules.used = scene.rules.inShow = true;
      showMs = 3000;
      scene.children.list = ['suelo', 'puppet', 'sombrero'].map((key) => ({ texture: { key }, depth: 0 }));
      dir = 0;
    } else if (scene.rules.inShow && (showMs -= 16) <= 0) {
      scene.rules.inShow = false;
      scene.children.list = [scene.children.list[0], { texture: { key: 'sombrero' }, depth: 0 }, { texture: { key: 'reloj' }, depth: 100 }];
    }
    for (const fn of updaters) fn(0, 16);
  }, 16);
  scene = {
    loop,
    scene: { isActive: () => false, start: () => setTimeout(() => create(), 10) },
    events: { once: (_: string, fn: () => void) => ((updaters = []), (create = fn)) },
    onUpdate: (fn: () => void) => updaters.push(fn),
    rules: { inCaja: false, hearts: 3, wings: false, inShow: false, used: false, eatChurro: () => (scene.rules.wings = true) },
    layout: { secreto: { x: 500, y: 50 }, ground: [{ fromX: 0, toX: 1000, y: 300 }], platforms: [] },
    panda,
    children: { list: [{ texture: { key: 'suelo' }, depth: 0 }] },
  };
  page.__game = { scene: { getScene: () => scene, getScenes: () => [scene], isActive: () => paused } };
});
afterEach(() => {
  clearInterval(scene.loop);
  vi.useRealTimers();
});

test('show walks into the Secreto from the left and returns Panda before and after and what was left', async () => {
  const result = page.show(0);
  await vi.advanceTimersByTimeAsync(10_000);
  const { antes, despues, objetos, pausa } = await result;
  expect(grabbedFrom).toBeLessThan(500);
  expect(antes).toEqual({ x: antes.x, y: antes.y, vx: 250, vy: 0, hearts: 3 });
  expect(despues).toEqual({ ...antes, vx: 0 });
  expect(objetos).toEqual(['sombrero']);
  expect(pausa).toBeUndefined();
});

test('show from the right, with Alas de vampiro', async () => {
  const result = page.show(0, { desde: 'derecha', alas: true });
  await vi.advanceTimersByTimeAsync(10_000);
  await result;
  expect(grabbedFrom).toBeGreaterThan(500);
  expect(scene.rules.wings).toBe(true);
});

test('show leaves the Pausa on at that moment of the Show, and seguir goes on to the end', async () => {
  const result = page.show(0, { pausa: 1000 });
  await vi.advanceTimersByTimeAsync(10_000);
  expect((await result).pausa).toBeGreaterThanOrEqual(1000);
  expect((await result).pausa).toBeLessThan(1100);
  expect(paused).toBe(true);
  expect(scene.rules.inShow).toBe(true);
  const rest = page.seguir();
  await vi.advanceTimersByTimeAsync(10_000);
  expect((await rest).objetos).toEqual(['sombrero']);
  expect(paused).toBe(false);
});

test('show rejects if she does not get the Secreto', async () => {
  scene.rules.used = true;
  const result = expect(page.show(0)).rejects.toThrow('did not get the Secreto');
  await vi.advanceTimersByTimeAsync(20_000);
  await result;
});
