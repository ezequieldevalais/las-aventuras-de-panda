// The Chaqueta amarilla, facing right: 18x14 grids. No Phaser here.
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline, stripes and antennae
  Y: 0xf8cc20,
  W: 0xdfeefa, // wings
};

const BODY = [
  '...........K.K..',
  '............K...',
  '...KKKK..KKKKK..',
  '..KYKYKKKKYYYYK.',
  '.KKYKYKYKYYYKYK.',
  'KKKYKYKYKYYYYYK.',
  '..KYKYKKKKYYKK..',
  '...KKKK..KKKK...',
  '.......K..K.....',
];
const WING_UP = ['.KKK..', 'KWWWK.', 'KWWWWK', '.KWWWK', '..KWK.'];
const WING_DOWN = ['KKKKK.', 'KWWWWK', '.KKKK.'];

export const FLY = [
  stamp(18, 14, [[BODY, 1, 4], [WING_UP, 5, 2]]),
  stamp(18, 14, [[BODY, 1, 4], [WING_DOWN, 4, 4]]),
];
