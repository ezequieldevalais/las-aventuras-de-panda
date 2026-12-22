import { expect, test } from 'vitest';
import { IDLE, PALETTE, WALK } from './panda';

test("Panda's pixel grids are all the same size and only use palette colours", () => {
  for (const frame of [...IDLE, ...WALK]) {
    expect(frame.length).toBe(32);
    for (const row of frame) {
      expect(row.length).toBe(44);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
  }
});
