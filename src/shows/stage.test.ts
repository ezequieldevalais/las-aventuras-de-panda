import { expect, test } from 'vitest';
import { LEVELS } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { apoyoBajo, floorUnder, pisoDelShow } from './stage';

test('el Show baja hasta el suelo, pasando de largo la Rama del Secreto', () => {
  const [dia] = LEVELS;
  const { x } = dia.secreto!;
  expect(floorUnder({ layout: dia } as LevelScene, x, 190)).toBe(260);
});

test('el Show del Burbujero se hace en la repisa, no en el suelo de la Cueva', () => {
  const [, , , cueva] = LEVELS;
  const { x } = cueva.secreto!;
  const show = (feet: number) => apoyoBajo(cueva, x, feet);
  expect(cueva.secreto!.kind).toBe('burbujero');
  // Standing on it, jumping onto it, and still coming up through it.
  expect([show(-1017), show(-1060), show(-1001)]).toEqual([-1017, -1017, -1017]);
});

test('en Secretos, Panda hace el Show en el suelo bajo el Secreto, y el del Burbujero en el medio de su repisa', () => {
  const [dia, , , cueva] = LEVELS;
  expect(pisoDelShow(dia)).toEqual({ x: dia.secreto!.x, y: 260 });
  const piso = pisoDelShow(cueva);
  const repisa = cueva.platforms.find((p) => p.y === piso.y && piso.x === p.x + p.width / 2);
  expect([piso.y, !!repisa]).toEqual([-1017, true]);
});

test('en Secretos, sobre un Pozo o Agua va al piso más cercano', () => {
  const [dia] = LEVELS;
  const { x } = dia.secreto!;
  const con = (hueco: object) => pisoDelShow({ ...dia, ...hueco }).x;
  // Half of her body clear of the edge.
  expect(con({ pozos: [{ x: x - 40, width: 200 }] })).toBe(x - 70);
  expect(con({ aguas: [{ x: x - 200, width: 240 }] })).toBe(x + 70);
});
