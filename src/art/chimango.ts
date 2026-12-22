// The Chimango, facing right: 24x16 grids. Light browns, so it shows at night. No Phaser here.
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x2a1c14, // outline and eye
  B: 0xb07a46, // back and wing
  C: 0xe8cfa0, // head, breast and wing patch
  Y: 0xf0b040, // beak
};

const BODY = [
  '..............KKKK....',
  '.............KCCCCK...',
  'KKKK....KKKKKCCCKCYY..',
  'KBBBKKKKBBBBBCCCCCKYY.',
  '.KKBBBBBBBBBCCCCCK..Y.',
  '...KKKCCCCCCCCCKK.....',
  '......KKKKKKKKK.......',
];
const WING_UP = [
  'KK........',
  'KBKK......',
  'KBBBK.....',
  '.KCCBK....',
  '.KCCBBK...',
  '..KBBBBK..',
  '...KBBBBK.',
  '....KKKKK.',
];
const WING_MID = ['KKKKKKKKKKK..', 'KBBCCBBBBBBK.', '..KKKKBBBBBBK', '......KKKKKK.'];
const WING_DOWN = [...WING_UP].reverse();

const BEAT: [string[], number][] = [[WING_UP, 0], [WING_MID, 6], [WING_DOWN, 8], [WING_MID, 6]];
export const FLY = BEAT.map(([wing, y]) => stamp(24, 16, [[BODY, 1, 4], [wing, 6, y]]));
