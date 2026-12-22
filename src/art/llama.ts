// The live flame of the llamarada, computed while playing. No Phaser here.

// [colour, opacity], hottest first, with the minimum heat of each.
export const PALETTE: Record<string, [number, number]> = {
  W: [0xfff3b0, 1],
  Y: [0xffd23f, 1],
  N: [0xf8941e, 1],
  O: [0xf26b1d, 0.9],
  R: [0xb3261e, 0.6],
};
const HEAT: [number, string][] = [[0.95, 'W'], [0.72, 'Y'], [0.48, 'N'], [0.26, 'O'], [0.09, 'R']];

// The grid of the other fire frames: logs on the bottom row, the flame from 4 cells up.
const W = 22;
const H = 105;

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const mix = (a: number, b: number, f: number) => a + (b - a) * f * f * (3 - 2 * f);
// Smooth value noise in [0, 1].
function noise(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  return mix(mix(hash(i, j), hash(i + 1, j), x - i), mix(hash(i, j + 1), hash(i + 1, j + 1), x - i), y - j);
}

// Its tongues reach 1.06 times this: the taper ends them short of the top of the zone.
export const LLAMARADA = 95;

// At `t` seconds, `tall` cells high, its tongues `rise` cells into their climb.
export function llama(t: number, rise: number, tall: number, seed: number) {
  return Array.from({ length: H }, (_, y) => {
    const h = H - 4 - y;
    const u = h / tall;
    // The zone that hurts ends 100 cells above the ground.
    if (h <= 0 || h > 96 || u > 1.06) return '.'.repeat(W);
    const lean = (noise(seed + h / 22 - rise / 22, t) - 0.5) * 7 * Math.min(1, u * 1.5);
    return Array.from({ length: W }, (_, x) => {
      // And is 18 cells wide.
      if (x < 2 || x > 19) return '.';
      const n = 0.65 * noise(seed + x / 4.2, (h - rise) / 11) + 0.35 * noise(x / 2.3, (h - rise * 1.5) / 6 + seed);
      const d = Math.abs(x - 10.5 - lean) / (9.5 - 4.5 * Math.min(1, u));
      const heat = 1.08 - 0.65 * u - 0.75 * d ** 3 - (n - 0.45) * (0.8 + 2.2 * u) - 4 * Math.max(0, u - 0.85); // the last term tapers the tips
      return HEAT.find(([min]) => heat >= min)?.[1] ?? '.';
    }).join('');
  });
}
