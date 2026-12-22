// Scenery that explains why things are where they are. Never solid, never hurts. No Phaser here.
import { outlined } from './outline';
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline
  A: 0x3f7fbf, // canvas
  a: 0x2f5f92,
  B: 0x8a5a36, // wood
  c: 0xd9b380,
  b: 0x55341f, // bark
  d: 0xa8764a, // grain
  V: 0x6aa6d6, // canvas in the light
  v: 0x1f3f66, // canvas in the shade
  r: 0xc8ced8, // rope
  G: 0x3f7236, // leaves
  g: 0x5f9e4a,
  l: 0x8cc46a,
};

// Whether x, y is inside the convex polygon, its corners given clockwise.
const inside = (x: number, y: number, corners: number[][]) =>
  corners.every(([ax, ay], i) => {
    const [bx, by] = corners[(i + 1) % corners.length];
    return (bx - ax) * (y - ay) - (by - ay) * (x - ax) >= 0;
  });
// Pixels of the straight line between two points.
const line = (x: number, y: number, toX: number, toY: number, colour: string) => {
  const steps = Math.max(Math.abs(toX - x), Math.abs(toY - y));
  return Array.from({ length: steps + 1 }, (_, i): [string[], number, number] => [
    [colour],
    Math.round(x + ((toX - x) * i) / steps),
    Math.round(y + ((toY - y) * i) / steps),
  ]);
};

// A pitched tent seen at an angle, its flap open. Cold colours, so it is not taken for fire.
const FRONT = [[16, 4], [28, 30], [4, 30]];
const SIDE = [[16, 4], [36, 7], [45, 28], [28, 30]];
const LONA = outlined(52, 31, (x, y) => {
  if (inside(x, y, FRONT)) {
    const fromMiddle = Math.abs(x - 16);
    const door = (y - 11) * 0.34;
    if (y > 11 && fromMiddle <= door) return x > 16 && fromMiddle > door - 2 ? 'a' : 'K';
    if (y > 9 && fromMiddle <= door + 1.5) return 'V'; // the rolled flap
    return x <= 16 ? 'A' : 'a';
  }
  if (!inside(x, y, SIDE)) return '.';
  // Ridge in the light, hem in the shade, two seams running down the cloth.
  if ((x - 16) * 3 >= (y - 4) * 20 - 20) return 'V';
  const seam = x - (y - 4) * 0.46;
  if (Math.abs(seam - 22) < 0.5 || Math.abs(seam - 29) < 0.5) return 'v';
  return y > 26 ? 'v' : 'a';
});
// Poles, guy ropes and stakes are thin, so they go on without outline.
export const CARPA = stamp(52, 31, [
  [LONA, 0, 0],
  ...line(14, 1, 16, 4, 'B'),
  ...line(18, 1, 16, 4, 'B'),
  ...line(36, 3, 36, 7, 'B'),
  ...line(13, 6, 1, 28, 'r'),
  ...line(37, 8, 50, 28, 'r'),
  ...line(0, 27, 2, 30, 'B'),
  ...line(51, 27, 49, 30, 'B'),
]);

// Firewood: three logs and two on top, seen from their cut ends, with bark and grain.
const LOGS = [[4.5, 12], [13.5, 12], [22.5, 12], [9, 5], [18, 5]];
export const LENA = outlined(28, 17, (x, y) => {
  for (const [cx, cy] of LOGS) {
    const r = Math.hypot(x - cx, y - cy);
    if (r > 4.5) continue;
    if (r > 3.2) return (x * 2 + y * 3) % 5 < 2 ? 'B' : 'b';
    // A split from the heart, then the rings.
    if (x > cx && Math.abs(y - cy - (x - cx) * 0.6) < 0.5) return 'B';
    return r < 0.8 || (r > 1.5 && r <= 2.4) ? 'd' : 'c';
  }
  return '.';
});

// The low clump of leaves the Plantas con espinas grow out of.
export const MATA = outlined(40, 8, (x, y) => {
  const height = [3, 4, 6, 5, 4, 5, 7, 5][Math.floor(x / 5)] - (x % 5 === 0 || x % 5 === 4 ? 1 : 0);
  const up = 7 - y;
  if (up >= height) return '.';
  return (x * 3 + y * 5) % 11 === 0 ? 'l' : up > height - 3 ? 'g' : 'G';
});

// Grass along the path: `tall` columns uncut at each end, stubble and clippings in between.
export function pasto(width: number, tall: number) {
  return Array.from({ length: 9 }, (_, y) =>
    Array.from({ length: width }, (_, x) => {
      const up = 8 - y;
      if (x >= tall && x < width - tall) {
        if (up === 0) return x % 7 === 3 ? '.' : 'g';
        return up === 1 && x % 4 === 0 ? 'l' : '.';
      }
      // Thinner and shorter towards the far end, so it fades into the path.
      const far = Math.min(x, width - 1 - x);
      const height = [6, 4, 8, 3, 7, 5, 9][x % 7] - (far < 8 ? 3 : 0);
      return up < height ? (x % 3 === 0 ? 'G' : up > height - 3 ? 'l' : 'g') : '.';
    }).join(''),
  );
}
