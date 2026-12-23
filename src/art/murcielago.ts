// The Murciélago: 16x16 grids. No Phaser here.
import { outlined } from './outline';
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline and closed eye
  B: 0x8a5a86, // body
  D: 0x5e3a66, // wings
  I: 0xe8a0a0, // inside of the ears
  Y: 0xffd23f, // open eyes
  W: 0xf4efe4, // fangs
};

const grid = (parts: [string[], number, number][]) => {
  const fill = stamp(16, 16, parts);
  return outlined(16, 16, (x, y) => fill[y][x]);
};

// Upside down from its feet, wrapped in its wings, the head at the bottom.
const hanging = (eyes: string) =>
  grid([
    [['B..B', 'B..B'], 6, 0],
    [['.DDDD.', 'DDBBDD', 'DDBBDD', 'DDBBDD', 'DDBBDD', '.DBBD.'], 5, 2],
    [['BBBBBB', eyes, 'BBBBBB', '.BWWB.', 'BI..IB', 'B....B'], 5, 8],
  ]);
export const COLGADO = [hanging('BKBBKB')];
export const DESPIERTO = [hanging('BYBBYB')];

const HEAD = ['B....B', 'BI..IB', 'BBBBBB', 'BYBBYB', 'BBBBBB', '.BWWB.', '..BB..'];
const UP = ['D.....', 'DD....', 'DDD...', 'DDDD..', '.DDDDD', '..DDDD'];
const DOWN = ['..DDDD', '.DDDDD', 'DDDDD.', 'DDD...', 'DD....', 'D.....'];
const mirrored = (part: string[]) => part.map((row) => [...row].reverse().join(''));
const flying = (wing: string[], y: number) => grid([[wing, 0, y], [mirrored(wing), 10, y], [HEAD, 5, 4]]);
export const VUELA = [flying(UP, 2), flying(DOWN, 7)];
