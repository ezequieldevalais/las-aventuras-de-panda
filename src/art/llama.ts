// The live flame of the llamarada, computed while playing. No Phaser here.
import { H, W } from './fogon';
import { outlined } from './outline';

// How tall the central tongue gets at most, in cells: the zone that hurts ends 100 above the ground.
export const LLAMARADA = 95;
// Few frames a second: pixel art, not video.
const FPS = 8;

const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

// At `t` seconds, `tall` cells high: curved tongues with a black outline, in flat layers of colour.
export function llama(t: number, tall: number, seed: number) {
  const frame = Math.floor(t * FPS);
  const n = frame + seed;
  const size = tall / LLAMARADA;
  const phase = frame * 1.05 + seed;
  // [centre, height, half width, phase]. The heights change every frame, so it does not loop.
  const tongues = [
    [10.5, 88 + hash(n) * 7, 8, phase],
    [6, 42 + hash(n + 9) * 30, 4.6, phase + 2],
    [15, 48 + hash(n + 17) * 30, 4.6, phase + 4],
  ];
  // Each colour is the same shape, smaller.
  const inside = (x: number, h: number, wide: number, high: number) =>
    tongues.some(([cx, top, w, p]) => {
      const u = h / (top * size * high);
      if (u > 1) return false;
      const bend = Math.sin(u * 5 - p) * 2.6 * u;
      const half = w * wide * (1 - u) ** 0.75 * (0.8 + 0.35 * Math.sin((Math.min(1, u * 3) * Math.PI) / 2)) * (1 + 0.18 * Math.sin(u * 14 - p * 2));
      return Math.abs(x - cx - bend) <= half;
    });
  // Two bits torn off, climbing, only at full height.
  const shard = (x: number, h: number) =>
    size > 0.9 &&
    [0, 1].some((i) => {
      const at = 55 + ((n * 9 + i * 23) % 35);
      return Math.abs(x - 10.5 - Math.sin(i * 3 + at / 11) * 5) / 2.2 + Math.abs(h - at) / 6 <= 1;
    });
  return outlined(W, H, (x, y) => {
    const h = H - 4 - y; // from 4 cells up, on the logs like the painted flames
    // The outline adds a cell all round: 18 wide and 100 high in the end.
    if (h <= 0 || h > 95 || x < 3 || x > 18) return '.';
    if (inside(x, h, 0.34, 0.34)) return 'W';
    if (inside(x, h, 0.62, 0.62)) return 'Y';
    if (inside(x, h, 0.82, 0.84)) return 'O';
    if (inside(x, h, 1, 1)) return 'R';
    return shard(x, h) ? 'O' : '.';
  });
}
