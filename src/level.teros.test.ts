import { expect, test } from 'vitest';
import { LEVELS } from './level';

test.each(LEVELS.filter(({ name }) => name !== 'cueva'))('$name tiene 4 o 5 Teros, ninguno en el Sector 2', ({ teros, cajas: [desde, hasta] }) => {
  expect(teros.length).toBeGreaterThanOrEqual(4);
  expect(teros.length).toBeLessThanOrEqual(5);
  expect(teros.filter(({ x }) => x >= desde && x <= hasta)).toEqual([]);
});
