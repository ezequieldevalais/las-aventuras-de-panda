// The Topo, facing the player, and the mound of earth it comes out of. No Phaser here.
import { outlined } from './outline';
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline and eyes
  G: 0x8d7f92, // fur
  D: 0x6a5d70,
  P: 0xf0a0a8, // nose and paws
  W: 0xf4efe4, // teeth, claws and the shine of the eyes
  T: 0x9a6a44, // earth
  L: 0xc49466,
  S: 0x6e4a32,
};

const BODY = [
  '....GGGGGG....',
  '..GGGGGGGGGG..',
  '.GGGGGGGGGGGG.',
  '.GGKWGGGGKWGG.',
  '.GGKKGGGGKKGG.',
  'GGGGGPPPPGGGGG',
  'GGGGPPPPPPGGGG',
  'GGGGGPPPPGGGGG',
  'GGGGGGWWGGGGGG',
  'DGGGGGGGGGGGGD',
  'DGGGGGGGGGGGGD',
  'DDGGGGGGGGGGDD',
  'DDGGGGGGGGGGDD',
  'DDDGGGGGGGGDDD',
];
const PAW = ['.PP.', 'PPPP', 'W.W.'];

const grid = (width: number, height: number, parts: Parameters<typeof stamp>[2]) => {
  const fill = stamp(width, height, parts);
  return outlined(width, height, (x, y) => fill[y][x]);
};

// 18 x 16: out of the ground.
export const TOPO = [grid(18, 16, [[BODY, 2, 1], [PAW, 1, 9], [PAW, 13, 9]])];

const MOUND = [
  '.........TTTT.........',
  '......TTTLLTTTT.......',
  '....TTLLTTTTTTTTT.....',
  '..TTTTTTTTSSTTLLTTT...',
  '.TTSSTTTTTTTTTTTTSSTT.',
  'TTTTTTTLLTTTTSSTTTTTTT',
];
// 26 x 10, the bottom on the path; the two of the warning throw clods.
const mound = (dx: number, clods: [number, number][]) =>
  grid(26, 10, [[MOUND, 2 + dx, 4], ...clods.map(([x, y]) => [['LT'], x, y] as [string[], number, number])]);

export const MONTICULO = [mound(0, [])];
export const TIEMBLA = [mound(-1, [[5, 2], [17, 1]]), mound(1, [[3, 1], [14, 2], [20, 4]])];
