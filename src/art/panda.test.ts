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

test('aplastando una burbuja se le ven los dos ojos, corridos hacia donde mira, y sus patas se juntan', () => {
  for (const alas of ['', '-alas']) {
    const [open, shut] = ['open', 'shut'].map((paws) => PANDA_SHOW[`panda-squash-${paws}${alas}`].frames[0]);
    for (const pose of [open, shut]) {
      // The row across her pupils: the left edge and the right edge of each eye.
      const eyes = pose.map((row) => [...row].flatMap((c, x) => (c === 'Y' ? [x] : []))).find((xs) => xs.length === 4)!;
      expect(eyes).toBeDefined();
      const [near, far] = [eyes[1] - eyes[0], eyes[3] - eyes[2]];
      expect(far).toBeLessThan(near);
    }
    const gap = (pose: string[]) => {
      const pads = pose.flatMap((row, y) => ([...row].some((c, x) => c === 'P' && x > 34) ? [y] : []));
      return pads.at(-1)! - pads[0];
    };
    expect(gap(open)).toBeGreaterThan(gap(shut) + 8);
  }
});

test('la armadura de samurái le tapa el hocico y le deja los ojos a la vista antes del corte', () => {
  for (const alas of ['', '-alas']) {
    for (const name of ['samurai', 'samurai-leap', 'samurai-still']) {
      const colours = new Set(PANDA_SHOW[`panda-${name}${alas}`].frames.join(''));
      // Plates, their light, cords, mask and horns.
      for (const c of 'nNsRY') expect(colours).toContain(c);
    }
    const [pose] = PANDA_SHOW[`panda-samurai${alas}`].frames;
    // The slit of each eye among the gold around it.
    expect(pose.join('\n').match(/YWKKY|YKKWY/g)).toHaveLength(2);
    // No pink nose under the mask: the only pink of the head is in the ears.
    expect(pose.slice(9, 17).join('')).not.toContain('P');
  }
});
