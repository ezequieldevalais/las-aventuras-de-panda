// The cardboard Caja in two 42-wide pieces: the open back, and the front that hides Panda's legs. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22,
  C: 0xd3ad7b, // cardboard
  c: 0x9c7648, // in shadow
  t: 0xf0cf7a, // tape
};

// The inside and the two open flaps.
export const BACK = outlined(42, 28, (x, y) => {
  if (x > 3 && x < 38 && y > 7) return y < 27 ? 'c' : '.';
  // Flaps leaning out.
  const flap = y > 0 && y < 9 && ((x > y / 2 && x < 8 + y / 2) || (x < 41 - y / 2 && x > 33 - y / 2));
  return flap ? 'C' : '.';
});

export const FRONT = outlined(42, 18, (x, y) => {
  if (x < 3 || x > 38 || y < 1 || y > 16) return '.';
  if (x > 18 && x < 23) return 't';
  return y < 3 || x > 34 ? 'c' : 'C';
});
