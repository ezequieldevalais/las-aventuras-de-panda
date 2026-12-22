// The Arbusto: 36x26 grids, resting on the bottom row. No Phaser here.
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline
  G: 0x3f8a45, // leaves
  g: 0x2f6b3a, // leaves in shadow
  l: 0x6cb356, // leaves in light
  D: 0x5e3a26, // the Gatito's points, as in ./gatito
  P: 0xf2a0ac,
};

const BUSH = [
  '.............KKKKKKK................',
  '..........KKKllGGGGGKKK.............',
  '.......KKKKllGGGGGGGGGGKKKKKK.......',
  '.....KKllGKlGGGGgGGGGGGKllGGGKK.....',
  '....KllGGGGKGGGGGgGGGGKlGGGGGGGK....',
  '...KlGGGGGGGGGGGGGGGGGGGGGgGGGGGK...',
  '..KlGGGGgGGGGGGllGGGGGGGGGGgGGGGGK..',
  '.KKGGGGGGgGGGGlGGGGGGGgGGGGGGGGGGKK.',
  'KllGGGGGGGGGGGGGGGGGGGGgGGGllGGGGGGK',
  'KlGGGGGGGGGGgGGGGGGGGGGGGGlGGGGGGGGK',
  'KGGGllGGGGGGGgGGGGGllGGGGGGGGGGgGGGK',
  'KGGlGGGGGGGGGGGGGGlGGGGGGGGGGGgGGGgK',
  'KGGGGGGGgGGGGGGGGGGGGGGGgGGGGGGGGGgK',
  '.KGGGGGGGgGGGGGGGGGGGGGGGgGGGGGGGgK.',
  '.KgGGGGGGGGGGGllGGGGGGGGGGGGGGGGggK.',
  '..KggGGGGGGGGlGGGGGGgGGGGGGGGGgggK..',
  '...KgggGGgGGGGGGGGGGGgGGGGGgggggK...',
  '....KKgggggGGGGggggggGGGGgggggKK....',
  '......KKKKKKKKKKKKKKKKKKKKKKKK......',
];

const EARS = [
  '.K.........K.',
  'KPK.......KPK',
  'KPDK.....KDPK',
  'KPDDK...KDDPK',
  'KDDDDK.KDDDDK',
  'KDDDDDKDDDDDK',
  'KDDDDDDDDDDDK',
  'KDDDDDDDDDDDK',
];

const TAIL = [
  '..KK..',
  '.KDDK.',
  '.KDDK.',
  '.KDDK.',
  '.KDDK.',
  'KDDK..',
  'KDK...',
  'KDK...',
];

export const QUIET = stamp(36, 26, [[BUSH, 0, 7]]);
// Ears and tail stick out from behind the leaves.
export const PEEK = stamp(36, 26, [[EARS, 6, 2], [TAIL, 28, 4], [BUSH, 0, 7]]);
