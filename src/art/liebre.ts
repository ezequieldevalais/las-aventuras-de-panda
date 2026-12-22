// The Liebre, facing right: 20x16 grids. No Phaser here.
import { outlined } from './outline';
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline and eye
  B: 0xa8784c,
  D: 0x7c5434, // far legs and ears
  I: 0xe8a0a0, // inside of the ears
  W: 0xf4efe4, // tail and belly
};

const EAR = ['BB.', 'BIB', 'BIB', '.BIB', '.BBB'];
const FAR_EAR = ['DD', 'DD', 'DD', '.DD'];
const HEAD = ['.BBB.', 'BBKBB', 'BBBBB', '.BWW.'];
const BODY = ['..BBBBB.', 'WBBBBBBB', 'WBBBBBBB', '..WWWWB.'];

// Legs thrown out in the air, then gathered under her to push off.
const frame = (legs: [string[], number, number][]) =>
  grid([[FAR_EAR, 10, 1], [BODY, 4, 8], [HEAD, 11, 5], [EAR, 11, 1], ...legs]);

// An outline round the parts.
function grid(parts: [string[], number, number][]) {
  const fill = stamp(20, 16, parts);
  return outlined(20, 16, (x, y) => fill[y][x]);
}

export const RUN = [
  frame([[['..BB', '.BB.', 'BB..'], 2, 11], [['BB..', '.BB.', '..BB'], 11, 11]]),
  frame([[['BBB.', '.BBB'], 5, 12], [['.BB', 'BB.'], 9, 12]]),
];

// Only the ears, sticking up out of the grass: the bottom of the grid is the path.
export const OREJAS = [grid([[FAR_EAR, 7, 9], [EAR, 10, 9], [['DBDDBDBBDB'], 5, 14]])];
