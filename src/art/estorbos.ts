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

// A rounded rock, flat enough on top to stand on.
export const PIEDRA = outlined(25, 20, (x, y) => {
  const edge = Math.min(x, 24 - x);
  if (y < 6 && edge + y < 5) return '.';
  if ((x * 7 + y * 5) % 23 === 0) return 'd';
  return x + y < 14 ? 's' : x + y > 32 ? 'd' : 'S';
});

// A fallen log, with the cut end and its rings to the left.
export const TRONCO = outlined(45, 17, (x, y) => {
  const ring = Math.hypot((x - 5) * 1.6, y - 8);
  if (ring <= 8.5) return Math.round(ring) % 3 === 0 ? 'B' : 'c';
  return y < 3 ? 'b' : (x + y * 9) % 13 < 4 ? 'b' : 'B';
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
