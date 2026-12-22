import { expect, test } from 'vitest';
import { breakPeak, brokenPeaks, PEAKS, peakOnScreen } from './mountain';

test('there is always a summit on screen, in the repetition that is showing', () => {
  for (let scrollX = 0; scrollX <= 30640; scrollX += 10) {
    const { tile, peak, x } = peakOnScreen(scrollX);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(960);
    expect(x).toBeCloseTo(tile * 960 + PEAKS[peak][0] - scrollX * 0.1);
  }
});

test('only that repetition breaks, and the next shot picks a whole one', () => {
  const first = peakOnScreen(0);
  breakPeak(first.tile, first.peak);
  expect(brokenPeaks(first.tile)).toEqual([first.peak]);
  expect(brokenPeaks(first.tile + 1)).toEqual([]);
  expect(peakOnScreen(0).peak).not.toBe(first.peak);
});
