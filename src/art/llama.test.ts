import { expect, test } from 'vitest';
import { PALETTE } from './fogon';
import { llama, LLAMARADA } from './llama';

// Grids are 2 px per cell; the hitbox is 36 x 200, centred, standing on the bottom row.
const flame = (t: number, seed = 0) => llama(t, LLAMARADA, seed);
const painted = (row: string) => [...row].filter((c) => c !== '.').length;

test("the llamarada's grids fill the zone that hurts and stay inside it", () => {
  for (let t = 0; t < 10; t += 0.1) {
    const grid = flame(t);
    expect(grid.length).toBe(105);
    for (const row of grid) {
      expect(row.length).toBe(22);
      expect(row.slice(0, 2) + row.slice(20)).toBe('....');
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
    const height = 2 * (grid.length - grid.findIndex(painted));
    expect(height).toBeGreaterThan(160);
    expect(height).toBeLessThanOrEqual(200);
  }
});

test('the llama is wider at the base than at the tip', () => {
  const grid = flame(1);
  const top = grid.findIndex(painted);
  expect(painted(grid[95])).toBeGreaterThan(2 * painted(grid[top]));
});

test('the llamarada is outlined in black, like the brasa', () => {
  expect(flame(1).join('')).toContain('K');
});

test('the llama differs between two moments and between two Fogones', () => {
  expect(flame(1.2)).not.toEqual(flame(1));
  expect(flame(1, 37)).not.toEqual(flame(1));
});
