import { expect, test } from 'vitest';
import { LEVELS } from './level';
import { control } from './level.fixture';
import { MURCIELAGO_PICADA_MS, murcielagoPicada } from './rules';

const from = { x: 1000, y: 100 };
const panda = { x: 800, y: 368 };
const at = (ms: number, target = panda) => murcielagoPicada(from, target, ms);

test('la picada del Murciélago sale de donde cuelga y toca fondo donde estaba Panda', () => {
  expect(at(0)).toEqual(from);
  const fondo = at(MURCIELAGO_PICADA_MS);
  expect(fondo.x).toBeCloseTo(800);
  expect(fondo.y).toBeCloseTo(368);
});

test('nunca baja más que Panda y después se va volando, hacia arriba y al otro lado', () => {
  for (let ms = 0; ms <= 3 * MURCIELAGO_PICADA_MS; ms += 20) expect(at(ms).y).toBeLessThanOrEqual(368 + 1e-6);
  const lejos = at(2 * MURCIELAGO_PICADA_MS);
  expect(lejos.x).toBeLessThan(700);
  expect(lejos.y).toBeLessThan(from.y);
});

test('con Panda justo abajo igual se va para un costado', () => {
  expect(at(2 * MURCIELAGO_PICADA_MS, { x: 1000, y: 368 }).x).not.toBe(1000);
});

test('un Murciélago cuelga del techo o de abajo de un Saliente de una trepada', () => {
  const techo = [[0, 200]] as [number, number][];
  const platforms = [{ kind: 'saliente' as const, x: 3000, y: 370, width: 200, colgante: true }];
  expect(control({ techo, murcielagos: [{ x: 5000, y: 200 }] })).not.toThrow();
  expect(control({ platforms, murcielagos: [{ x: 3100, y: 394 }] })).not.toThrow();
  expect(control({ techo, murcielagos: [{ x: 5000, y: 260 }] })).toThrow('hangs from nothing');
});

test('un Murciélago tiene que poder despertarse: de una trepada, desde uno de sus apoyos', () => {
  // The path above, at 50, sees up to -280; the last apoyo, at 155, up to -175.
  const platforms = [[2650, 365, 180], [2370, 260, 200], [2680, 155, 200]].map(([x, y, width]) => ({ kind: 'saliente' as const, x, y, width, colgante: true }));
  const con = (y: number, x = 2780) => control({ suelo: [[0, 470], [3000, 50]], techo: [[0, 100], [2200, y], [3000, -400]], platforms, murcielagos: [{ x, y }] });
  expect(con(-190)).not.toThrow();
  expect(con(-192)).toThrow('the Murciélago at 2780 never wakes');
  // Near no apoyo that sees it.
  expect(con(-190, 2250)).toThrow('the Murciélago at 2250 never wakes');
  // Out of a trepada, from the path: the floor sees up to 0.
  expect(control({ techo: [[0, -10]], murcielagos: [{ x: 5000, y: -10 }] })).not.toThrow();
  expect(control({ techo: [[0, -20]], murcielagos: [{ x: 5000, y: -20 }] })).toThrow('the Murciélago at 5000 never wakes');
});

test('solo la Cueva tiene Murciélagos, desde el Sector 1', () => {
  const [dia, tarde, noche, cueva] = LEVELS;
  for (const level of [dia, tarde, noche]) expect(level.murcielagos).toEqual([]);
  expect(cueva.murcielagos).toHaveLength(12);
  expect(cueva.murcielagos.some(({ x }) => x < cueva.cajas[0])).toBe(true);
});
