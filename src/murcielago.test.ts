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

test('solo la Cueva tiene Murciélagos, desde el Sector 1', () => {
  const [dia, tarde, noche, cueva] = LEVELS;
  for (const level of [dia, tarde, noche]) expect(level.murcielagos).toEqual([]);
  expect(cueva.murcielagos).toHaveLength(12);
  expect(cueva.murcielagos.some(({ x }) => x < cueva.cajas[0])).toBe(true);
});
