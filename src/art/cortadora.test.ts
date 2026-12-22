import { expect, test } from 'vitest';
import { CORTADORA } from '../level';
import { HIT, hits, MOW, PALETTE } from './cortadora';

test("the Cortadora's pixel grids are all the same size and only use palette colours", () => {
  for (const frame of MOW) {
    expect(frame.length).toBe(36);
    for (const row of frame) {
      expect(row.length).toBe(32);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
  }
});

test('the man is well above the mower, and what hurts is nearly as tall as he is drawn', () => {
  for (const frame of MOW) {
    // In game px, from the path up to the first row with any of these colours.
    const tall = (colours: RegExp) => 2 * (frame.length - frame.findIndex((row) => colours.test(row)));
    expect(tall(/h/)).toBeGreaterThanOrEqual(tall(/[RM]/) * 1.4);
    expect(tall(/[^.]/) - CORTADORA.height).toBeGreaterThan(0);
    expect(tall(/[^.]/) - CORTADORA.height).toBeLessThanOrEqual(8);
  }
});

test('both hit boxes sit inside the drawing, leaving the air above the mower free', () => {
  const [man, mower] = HIT;
  expect(man.height).toBeGreaterThan(man.width);
  expect(mower.height).toBeLessThan(man.height / 2);
  // What the level check jumps over is what the two boxes span.
  expect([CORTADORA.width, CORTADORA.height]).toEqual([mower.x + mower.width - man.x, man.height]);
  for (const frame of MOW) {
    for (const { x, width, height } of HIT) {
      expect(x).toBeGreaterThan(0);
      expect(x + width).toBeLessThan(2 * frame[0].length);
      expect(height).toBeLessThan(2 * frame.length);
    }
    // Every column of the mower's box is drawn at least as high as the box.
    for (let x = mower.x; x < mower.x + mower.width; x++) {
      const top = frame.findIndex((row) => row[Math.floor(x / 2)] !== '.');
      expect(2 * (frame.length - top)).toBeGreaterThanOrEqual(mower.height);
    }
  }
});

// A 20 px wide body: its left edge within the frame, and how far its bottom is above the path.
const at = (left: number, above: number, flip = false) => hits(left, left + 20, above, flip);

test('touching the man or the mower hurts, from above too; a graze or the air over the mower does not', () => {
  expect(at(10, 0)).toBe(true);
  expect(at(10, 60)).toBe(true);
  expect(at(40, 0)).toBe(true);
  expect(at(40, 18)).toBe(true);
  expect(at(40, 24)).toBe(false);
  expect(at(-18, 0)).toBe(false);
  expect(at(62, 0)).toBe(false);
  expect(at(10, 68)).toBe(false);
});

test('the boxes mirror when it faces left', () => {
  for (const above of [0, 24, 60]) {
    for (let left = -20; left <= 64; left++) expect(at(left, above, true)).toBe(at(64 - left - 20, above));
  }
  expect(at(40, 60, true)).toBe(true);
  expect(at(4, 24, true)).toBe(false);
});
