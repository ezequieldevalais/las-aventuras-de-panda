import { expect, test } from 'vitest';
import { defineLevel, LEVELS, type Level } from './level';

const withEstorbos = (estorbos: Level['estorbos'], changes: Partial<Level> = {}) => () =>
  defineLevel('día', { ...LEVELS[0], ...changes, estorbos });
const piedra = (x: number) => ({ kind: 'piedra' as const, x });
const pino = (x: number) => ({ kind: 'pino' as const, x });

test('un pino se supera desde una piedra o una plataforma, no desde el piso', () => {
  expect(withEstorbos([pino(1555)])).toThrow('cannot be climbed');
  expect(withEstorbos([piedra(1500), pino(1555)])).not.toThrow();
  expect(withEstorbos([pino(1555)], { platforms: [{ kind: 'rama', x: 1450, y: 370, width: 70 }] })).not.toThrow();
  // The step has to be before the pine and close to it.
  expect(withEstorbos([piedra(1480), pino(1720)], { gatitos: [] })).toThrow('cannot be climbed');
  expect(withEstorbos([pino(1500), piedra(1555)])).toThrow('cannot be climbed');
});

test.each([
  ['un Pozo', 2350],
  ['un Punto de control', 2150],
  ['una Planta con espinas', 1350],
  ['el paseo de un Gatito bebé', 1700],
  ['un Atún del camino', 350],
])('un Estorbo no puede estar sobre %s', (_what, x) => {
  expect(withEstorbos([piedra(x)])).toThrow('Estorbo');
});
