import { expect, test } from 'vitest';
import { PALETTE, SWAY } from './espinas';

test("the Planta con espinas' grids are all the same size, only use palette colours and show the thorns", () => {
  for (const frame of SWAY) {
    expect(frame.length).toBe(22);
    for (const row of frame) {
      expect(row.length).toBe(40);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
    expect(frame.join('')).toContain('e');
  }
});
