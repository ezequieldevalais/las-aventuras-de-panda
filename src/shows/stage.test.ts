import { expect, test } from 'vitest';
import { LEVELS } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { apoyoBajo, floorUnder } from './stage';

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
