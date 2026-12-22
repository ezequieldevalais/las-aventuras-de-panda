// Level layout data.
export const WIDTH = 960;
export const HEIGHT = 540;
export const LEVEL_WIDTH = 4000;
export const GROUND_Y = 470;

// Stretches of path as [fromX, toX]; a gap between two is a Pozo.
export const GROUND: [number, number][] = [[0, LEVEL_WIDTH]];

export const PLATFORMS: { x: number; y: number; width: number }[] = [
  { x: 1100, y: 370, width: 200 },
  { x: 1400, y: 290, width: 160 },
  { x: 2500, y: 360, width: 240 },
];

export const START_X = 120;
export const BED_X = LEVEL_WIDTH - 180;
