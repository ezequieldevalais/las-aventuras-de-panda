import { expect, test } from 'vitest';
import { CORTADORA } from '../level';
import { MOW, PALETTE } from './cortadora';

test("the Cortadora's pixel grids are all the same size and only use palette colours", () => {
  for (const frame of MOW) {
    expect(frame.length).toBe(36);
    for (const row of frame) {
      expect(row.length).toBe(32);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
  }
});

test('the man is well above the mower, and what hurts is as tall as he is drawn', () => {
  for (const frame of MOW) {
    // In game px, from the path up to the first row with any of these colours.
    const tall = (colours: RegExp) => 2 * (frame.length - frame.findIndex((row) => colours.test(row)));
    expect(tall(/h/)).toBeGreaterThanOrEqual(tall(/[RM]/) * 1.4);
    expect(Math.abs(tall(/[^.]/) - CORTADORA.height)).toBeLessThanOrEqual(2);
  }
});
