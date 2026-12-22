import { expect, test } from 'vitest';
import { LOOK, PALETTE, PECK, WALK } from './bandurria';

test("the Bandurria's pixel grids are all the same size and only use palette colours", () => {
  for (const frame of [...WALK, ...PECK, ...LOOK]) {
    expect(frame.length).toBe(30);
    for (const row of frame) {
      expect(row.length).toBe(34);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
  }
});
