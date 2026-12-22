import { expect, test } from 'vitest';
import { CLAWS, PALETTE, PANDA, PANDA_SHOW, WASH_LICKS } from './panda';

test("Panda's pixel grids are all the same size and only use palette colours", () => {
  for (const c of CLAWS.join('')) expect(c === '.' || c in PALETTE).toBe(true);
  for (const frame of Object.values({ ...PANDA, ...PANDA_SHOW }).flatMap((anim) => anim.frames)) {
    expect(frame.length).toBe(32);
    for (const row of frame) {
      expect(row.length).toBe(44);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
  }
});

test('every animation of Panda has a Pompuda version that looks different', () => {
  const normal = Object.keys(PANDA).filter((name) => !name.endsWith('-pompuda'));
  expect(normal).toContain('panda-idle-alas');
  expect(normal).toContain('panda-wash-alas');
  for (const name of normal) {
    expect(PANDA[`${name}-pompuda`]?.frames).toHaveLength(PANDA[name].frames.length);
    PANDA[`${name}-pompuda`].frames.forEach((frame, i) => expect(frame).not.toEqual(PANDA[name].frames[i]));
  }
});

test('every lick of the Lavado shows the tongue', () => {
  const pink = (i: number) => PANDA['panda-wash'].frames[i].join('').split('P').length;
  for (const i of WASH_LICKS) expect(pink(i)).toBeGreaterThan(pink(i - 1));
});

test('cada pose de los Shows tiene su versión con las Alas de vampiro', () => {
  const poses = Object.keys(PANDA_SHOW).filter((name) => !name.endsWith('-alas'));
  expect(poses).not.toHaveLength(0);
  for (const name of poses) expect(PANDA_SHOW[`${name}-alas`].frames.join()).toContain('V');
});
