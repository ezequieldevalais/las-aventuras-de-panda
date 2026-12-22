// The Camita in two 66-wide pieces: the back with its cushion, and the front rim. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22,
  R: 0xb3505f,
  r: 0x8c3b4a,
  p: 0xd27886, // light on the rim
  C: 0xf4d9a6,
  c: 0xd9b87c,
};

const rounded = (x: number, y: number, left: number, top: number, w: number, h: number, radius: number) => {
  const dx = Math.max(left + radius - x, x - (left + w - 1 - radius), 0);
  const dy = Math.max(top + radius - y, y - (top + h - 1 - radius), 0);
  return x >= left && x < left + w && y >= top && y < top + h && dx * dx + dy * dy <= radius * radius;
};

export const BACK = outlined(66, 20, (x, y) => {
  const cushion = ((x - 32.5) / 26) ** 2 + ((y - 6) / 5) ** 2;
  if (cushion <= 1) return y > 7 ? 'c' : 'C';
  return rounded(x, y, 1, 4, 64, 15, 7) ? 'r' : '.';
});

export const RIM = outlined(66, 10, (x, y) => {
  if (!rounded(x, y, 1, 1, 64, 8, 4)) return '.';
  if (y === 2 && x > 5 && x < 60) return 'p';
  // Stitches.
  return y === 5 && x % 6 < 3 && x > 3 && x < 62 ? 'r' : 'R';
});
