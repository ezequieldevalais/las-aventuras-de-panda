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

const derrumbe = (x: number) => ({ kind: 'derrumbe' as const, x });
const ramaBaja = { kind: 'rama' as const, x: 18100, y: 370, width: 180 };
const ramaAlta = { kind: 'rama' as const, x: 18100, y: 290, width: 150 };

test.each([
  ['sin Ramas', [], false],
  ['solo con la Rama baja', [ramaBaja], false],
  ['solo con la Rama alta, fuera de alcance desde el suelo', [ramaAlta], false],
  ['con la Rama alta lejos de la baja', [{ ...ramaBaja, x: 17900, width: 30 }, ramaAlta], false],
  ['subiendo de Rama en Rama', [ramaBaja, ramaAlta], true],
])('un Derrumbe se pasa sin Alas de vampiro %s', (_how, platforms, passable) => {
  const control = withEstorbos([derrumbe(18350)], { platforms });
  if (passable) expect(control).not.toThrow();
  else expect(control).toThrow('cannot be climbed');
});
