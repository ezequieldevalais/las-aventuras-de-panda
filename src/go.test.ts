import { afterEach, beforeEach, expect, test, vi } from 'vitest';

// scripts/go.js runs in the page of `npm run dev`: here, against a fake game.
const page = Object.assign(new EventTarget(), {}) as any;
vi.stubGlobal('window', page);
// @ts-expect-error: a script without types
await import('../scripts/go.js');

let scene: any;
beforeEach(() => {
  vi.useFakeTimers();
  let create = () => {};
  scene = {
    scene: { isActive: () => false, start: () => setTimeout(() => create(), 10) },
    events: { once: (_: string, fn: () => void) => (create = fn) },
    rules: { inCaja: false, hearts: 3 },
    layout: { ground: [{ fromX: 0, toX: 1000, y: 300 }] },
    panda: { x: 0, body: { bottom: 0, reset: vi.fn((x: number, y: number) => ((scene.panda.x = x), (scene.panda.body.bottom = y + 32))) } },
  };
  page.__game = { scene: { getScene: () => scene, getScenes: () => [scene] } };
  page.__goLevel = undefined;
});
afterEach(() => vi.useRealTimers());

// What the browser fires when the game's own loop throws.
const crash = () => page.dispatchEvent(Object.assign(new Event('error'), { error: new Error('boom') }));

test('go teleports Panda on a healthy level', async () => {
  const result = page.go(1, 500);
  await vi.advanceTimersByTimeAsync(1000);
  expect(await result).toEqual({ x: 500, feet: 300, hearts: 3 });
});

test('go rejects with the error if the level throws while it is created', async () => {
  scene.scene.start = () => setTimeout(crash, 10);
  const result = expect(page.go(1, 500)).rejects.toThrow('boom');
  await vi.advanceTimersByTimeAsync(20);
  await result;
});

test('go rejects with the error if the level throws before Panda is out of the Caja', async () => {
  scene.rules.inCaja = true;
  const result = expect(page.go(1, 500)).rejects.toThrow('boom');
  await vi.advanceTimersByTimeAsync(100);
  crash();
  await result;
});

test('go gives up after a few seconds, and does not teleport later', async () => {
  scene.rules.inCaja = true;
  const result = expect(page.go(1, 500)).rejects.toThrow('did not start');
  await vi.advanceTimersByTimeAsync(10_000);
  await result;
  scene.rules.inCaja = false;
  await vi.advanceTimersByTimeAsync(1000);
  expect(scene.panda.body.reset).not.toHaveBeenCalled();
});

test('pantalla starts that Pantalla with those Corazones and waits for it to get going', async () => {
  scene.scene.start = vi.fn((_: string, { jugada }: any) => {
    setTimeout(() => {
      scene.rules = { quieto: true, pantalla: jugada.pantalla, hearts: jugada.hearts, faltan: 2 };
      scene.create();
      setTimeout(() => (scene.rules.quieto = false), 1500);
    }, 10);
  });
  scene.events.once = (_: string, fn: () => void) => (scene.create = fn);
  let done = false;
  const result = page.pantalla(4, 2).finally(() => (done = true));
  await vi.advanceTimersByTimeAsync(1000);
  expect(done).toBe(false);
  await vi.advanceTimersByTimeAsync(2000);
  expect(await result).toEqual({ pantalla: 4, hearts: 2, faltan: 2 });
});

test('go after pantalla starts the level again', async () => {
  page.__goLevel = 1;
  scene.scene.isActive = () => true;
  scene.scene.start = () => setTimeout(() => scene.create(), 10);
  scene.events.once = (_: string, fn: () => void) => (scene.create = fn);
  const supervivencia = page.pantalla(1);
  await vi.advanceTimersByTimeAsync(1000);
  await supervivencia;
  const start = vi.spyOn(scene.scene, 'start');
  const result = page.go(1, 500);
  await vi.advanceTimersByTimeAsync(1000);
  await result;
  expect(start).toHaveBeenCalled();
});
