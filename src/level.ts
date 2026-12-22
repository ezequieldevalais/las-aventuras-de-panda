// Level layout data.
export const WIDTH = 960;
export const HEIGHT = 540;
export const LEVEL_WIDTH = 4000;
export const GROUND_Y = 470;

// Stretches of path as [fromX, toX]; a gap between two is a Pozo.
export const GROUND: [number, number][] = [
  [0, 700],
  [830, 1900],
  [2050, 2900],
  [3040, LEVEL_WIDTH],
];

export const PLATFORMS: { x: number; y: number; width: number }[] = [
  { x: 1100, y: 370, width: 200 },
  { x: 1400, y: 290, width: 160 },
  { x: 2500, y: 360, width: 240 },
];

export const START_X = 120;
export const BED_X = LEVEL_WIDTH - 180;
// Each Planta con espinas is centred on its x.
export const THORNS = [1700, 2320, 3400];
// Where Panda reappears after falling into a Pozo.
export const CHECKPOINTS = [900, 2120, 3100];
// Centre of each Churro. shortcut: provisional spots, ticket 09 places them for good.
export const CHURROS = [
  { x: 420, y: 430 },
  { x: 1480, y: 250 },
  { x: 2620, y: 320 },
];
// Each Gatito bebé walks back and forth between [fromX, toX].
export const GATITOS: [number, number][] = [
  [420, 640],
  [1150, 1550],
  [2500, 2800],
  [3520, 3700],
];
// Where each Tero hovers, far enough from the Puntos de control not to dive on a respawn.
// shortcut: provisional spots, ticket 09 places them for good.
export const TEROS = [
  { x: 1280, y: 170 },
  { x: 2620, y: 160 },
  { x: 3560, y: 190 },
];
