import { expect, test } from 'vitest';
import { CLAWS, PALETTE, PANDA } from './panda';

test("Panda's pixel grids are all the same size and only use palette colours", () => {
  for (const c of CLAWS.join('')) expect(c === '.' || c in PALETTE).toBe(true);
  for (const frame of Object.values(PANDA).flatMap((anim) => anim.frames)) {
    expect(frame.length).toBe(32);
    for (const row of frame) {
      expect(row.length).toBe(44);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
  }
});
