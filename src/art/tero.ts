// The Tero, facing right: 28x24 grids. No Phaser here.
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline and black feathers
  G: 0x9a9ea6, // back
  D: 0x55606b, // wing
  W: 0xffffff,
  R: 0xc8323c, // eye and beak
  P: 0xd9667a, // legs
  B: 0x8fd0f0, // sweat drop
};

const HEAD = [
  '..KKKK.....',
  '.KGGGGK....',
  'KGGGGGGK...',
  'KGGGRRKK...',
  'KGGGRRKKRR.',
  '.GGGGKKKRRK',
  '.GGGKKKK...',
];
// Drawn over rows 3 and 4 of the head: eyes squeezed shut.
const SHUT = ['KGGKKKKK...', 'KGGGGGKKRR.'];

// The thin crest, swept back from the top of the head.
const CREST = ['KK.....', '..KK...', '....KKK'];

const BODY = [
  '....KKKKKK......',
  'KKKKGGGGGGKKK...',
  'KKKGGGGGGGGGGKK.',
  'KKKGGGGGGGGGKKKK',
  '.KWWGGGGGGGKKKKK',
  '..KWWWWWWWWKKKK.',
  '...KWWWWWWWWKK..',
  '....KKWWWWWKK...',
  '......KKKKK.....',
];

const WING_UP = [
  'KK..........',
  'KDKK........',
  'KDDDK.......',
  '.KWDDK......',
  '.KWWDDK.....',
  '..KWDDDK....',
  '..KWWDDDK...',
  '...KWDDDDK..',
  '...KWWDDDDK.',
  '....KWDDDDDK',
  '.....KKKKKKK',
];
const WING_MID = [
  'KKKKKKKKKKKKKKK..',
  'KDDDDDDDDDDDDDDK.',
  '.KKWWWDDDDDDDDDDK',
  '...KKKWWWWDDDDDK.',
  '......KKKKKKKKK..',
];
const WING_DOWN = [...WING_UP].reverse();
// Swept back for the dive.
const WING_BACK = [
  'KKKK...........',
  '.KDDKKK........',
  '..KWDDDKKK.....',
  '...KWWDDDDKKK..',
  '.....KWWDDDDDK.',
  '.......KKWDDDDK',
  '.........KKKKK.',
];

const LEGS = ['.P...P..', '.P...P..', 'P...P...', 'P...P...', 'PPP.PPP.'];
const DANGLING = ['P....P..', 'P.....P.', 'P.....P.', '.P.....P', '.PP....P'];
const TUCKED = ['..PPPPPP', 'PP......'];
const DROP = ['.B.', 'BBB', '.B.'];

function flight(wing: string[], y: number, legs: string[], fleeing = false) {
  const head = fleeing ? HEAD.map((row, j) => SHUT[j - 3] ?? row) : HEAD;
  return stamp(28, 24, [
    [legs, 10, 17],
    [BODY, 4, 9],
    [CREST, 12, 3],
    [head, 17, 5],
    [wing, 6, y],
    ...(fleeing ? ([[DROP, 25, 1]] as [string[], number, number][]) : []),
  ]);
}

const BEAT: [string[], number][] = [[WING_UP, 1], [WING_MID, 9], [WING_DOWN, 12], [WING_MID, 9]];
export const FLY = BEAT.map(([wing, y]) => flight(wing, y, LEGS));
export const FLEE = BEAT.map(([wing, y]) => flight(wing, y, DANGLING, true));

// Head first and down, legs tucked.
export const DIVE = [
  stamp(28, 24, [
    [TUCKED, 2, 13],
    [BODY, 5, 9],
    [CREST, 10, 7],
    [HEAD, 17, 10],
    [WING_BACK, 2, 4],
  ]),
];
