// Scenery that explains why things are where they are. Never solid, never hurts. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline
  A: 0x3f7fbf, // canvas
  a: 0x2f5f92,
  B: 0x8a5a36, // wood
  c: 0xd9b380,
  G: 0x3f7236, // leaves
  g: 0x5f9e4a,
  l: 0x8cc46a,
};

// A pitched tent, its flap open. Cold colours, so it is not taken for fire.
export const CARPA = outlined(40, 28, (x, y) => {
  const fromMiddle = Math.abs(x - 19.5);
  if (y < 2 || fromMiddle > (y - 1) * 0.72) return '.';
  if (y > 9 && fromMiddle < (y - 9) * 0.36) return 'K';
  return x < 19.5 ? 'A' : 'a';
});

// Firewood: three logs and two on top, seen from their cut ends.
const LOGS = [[4, 10], [11, 10], [18, 10], [7.5, 4.5], [14.5, 4.5]];
export const LENA = outlined(23, 14, (x, y) => {
  for (const [cx, cy] of LOGS) {
    const r = Math.hypot(x - cx, y - cy);
    if (r <= 3.4) return r > 2.4 || (r > 0.8 && r <= 1.6) ? 'B' : 'c';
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
