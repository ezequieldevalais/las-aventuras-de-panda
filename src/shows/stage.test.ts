import { expect, test } from 'vitest';
import { LEVELS } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { floorUnder } from './stage';

test('el Show baja hasta el suelo, pasando de largo la Rama del Secreto', () => {
  const [dia] = LEVELS;
  const { x } = dia.secreto!;
  expect(floorUnder({ layout: dia } as LevelScene, x, 190)).toBe(260);
});
