// The mountains of the far layer and which of them are broken. No Phaser here.
import { WIDTH } from './level';

// [x of the summit, its y, half the width of the base], in one screen-wide tile that repeats.
export const PEAKS = [
  [90, 190, 230],
  [330, 130, 260],
  [560, 210, 220],
  [780, 160, 250],
];
export const SCROLL_FACTOR = 0.1;
// A summit closer than this to the edge of the screen is not worth breaking.
const MARGIN = 40;

// Each a single one of the repetitions. Only in memory: whole again on reload.
const broken = new Set<string>();
export const breakPeak = (tile: number, peak: number) => void broken.add(`${tile}:${peak}`);
export const brokenPeaks = (tile: number) => PEAKS.flatMap((_, peak) => (broken.has(`${tile}:${peak}`) ? [peak] : []));

// The whole mountain nearest the middle of the screen; if all in sight are broken, the nearest one.
export function peakOnScreen(scrollX: number) {
  const left = scrollX * SCROLL_FACTOR;
  const first = Math.floor(left / WIDTH);
  const inSight = [first, first + 1]
    .flatMap((tile) => PEAKS.map(([x, y], peak) => ({ tile, peak, x: tile * WIDTH + x - left, y })))
    .filter(({ x }) => x >= MARGIN && x <= WIDTH - MARGIN)
    .sort((a, b) => Math.abs(a.x - WIDTH / 2) - Math.abs(b.x - WIDTH / 2));
  return inSight.find(({ tile, peak }) => !brokenPeaks(tile).includes(peak)) ?? inSight[0];
}
