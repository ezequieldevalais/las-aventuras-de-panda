// The Estorbos: half the size of their solid, standing on the bottom row. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22,
  S: 0x8d8f99,
  s: 0xb4b6bf,
  d: 0x63656f,
  B: 0x8a5a36,
  b: 0xa9744a,
  c: 0xd9b380,
  G: 0x2f6b3a,
  g: 0x4d9157,
};

// Grass tufts, in front of whatever is settled there: [column, height].
function tuft(x: number, y: number, height: number, tufts: [number, number][]) {
  for (const [at, h] of tufts) {
    const up = height - 1 - y;
    if (Math.abs(x - at) <= 2 && up < h - Math.abs(x - at) * 2 + (x > at ? 1 : 0)) return x > at ? 'G' : 'g';
  }
}

// An uneven rock, about as tall as its solid across the middle, with a pebble beside it.
// The top row of each column, from the third one on.
const ROCK = [11, 8, 6, 5, 4, 3, 2, 1, 1, 1, 2, 2, 2, 2, 1, 2, 3, 4, 4, 5, 8, 10, 13];
export const PIEDRA = outlined(31, 20, (x, y) => {
  const grass = tuft(x, y, 20, [[3, 5], [22, 4]]);
  if (grass) return grass;
  if (Math.hypot(x - 27.5, y - 18) <= 2.6) return y < 18 ? 's' : 'd';
  const top = ROCK[x - 2];
  if (top === undefined || y < top) return '.';
  // A crack and some moss.
  if ((y > 5 && y < 13 && x === 17 - Math.floor(y / 3)) || (x * 7 + y * 5) % 29 === 0) return 'd';
  if (y <= top + 1 && x > 4 && x < 12) return 'g';
  return x + y < 16 ? 's' : x + y > 33 || y > 17 ? 'd' : 'S';
});

// A fallen log: the cut end and its rings to the left, a knot, moss and a splintered end.
export const TRONCO = outlined(47, 17, (x, y) => {
  const grass = tuft(x, y, 17, [[11, 5], [31, 4], [43, 6]]);
  if (grass) return grass;
  const ring = Math.hypot((x - 6) * 1.6, y - 9);
  if (ring <= 8) return Math.round(ring) % 3 === 0 ? 'B' : 'c';
  const top = [1, 1, 2, 2, 1, 0, 1, 2][Math.floor(x / 4) % 8] + 1;
  // Splinters: every row ends somewhere else.
  const end = 45 - [3, 0, 4, 1, 5, 2][y % 6];
  if (x < 6 || x > end || y < top || y > (x > 16 && x < 26 ? 15 : 16)) return '.';
  if (x > end - 2) return 'c';
  const knot = Math.hypot(x - 28, (y - 8) * 1.3);
  if (knot <= 3) return knot <= 1.5 ? 'K' : 'c';
  if (y <= top + 1 && (x % 17) - 9 > 0) return 'g';
  return y < 6 ? 'b' : (x + y * 9) % 13 < 4 || y > 14 ? 'b' : 'B';
});

// A landslide: a heap of earth with rocks and broken logs stuck in it, ragged at the sides and flat on top.
export const DERRUMBE = outlined(50, 120, (x, y) => {
  if (Math.min(x, 49 - x) < ((y >> 2) * 7) % 4) return '.';
  // One rock in each block of the grid, shifted so they do not line up.
  const row = y >> 4;
  const rock = Math.hypot(((x + row * 7) % 17) - 8, ((y % 16) - 8) * 1.4);
  if (rock < 6) return rock < 3 ? 's' : y % 16 > 9 ? 'd' : 'S';
  if ((y + (x >> 2)) % 37 < 4) return x % 11 < 2 ? 'c' : 'b';
  return (x * 7 + y * 5) % 13 < 3 ? 'b' : 'B';
});

// A pine with a flat crown, to stand on: tiers of branches over a short trunk.
export const PINO = outlined(30, 80, (x, y) => {
  if (y >= 72) return x >= 11 && x <= 18 ? (x < 14 ? 'b' : 'B') : '.';
  const half = 15 - Math.floor((15 - (y % 16)) / 3);
  if (Math.abs(x - 14.5) > half) return '.';
  return y % 16 > 12 || x > 19 ? 'G' : 'g';
});
