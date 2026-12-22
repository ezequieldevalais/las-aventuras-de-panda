// The fogonero crouched by each Fogón with a stick, facing left. No Phaser here.
import { outlined } from './outline';
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline, hair, eyes
  S: 0xe0a878, // skin
  s: 0xb87c56,
  M: 0x5a3a28, // moustache
  B: 0x2f6b3a, // boina
  b: 0x4f9457,
  C: 0xc25563, // sweater
  c: 0x93394a,
  G: 0xe8dcc0, // its stripe
  J: 0x3f7fbf, // trousers
  j: 0x2c5888,
  Z: 0x6b4a2f, // boots
  L: 0x8a5a36, // stick
  O: 0xf26b1d, // its burning tip
};

const HEAD = [
  '....bbbb...',
  '..bbBBBBBb.',
  '.BBBBBBBBBB',
  '...SSSSKKK.',
  '..KKSSSKsK.',
  '..SKSSSsSK.',
  '.SSSSSSSK..',
  '..MMMMSSK..',
  '...SSSSs...',
];

const TORSO = [
  '...CCCCcc..',
  '..CCCCCCCc.',
  '.CCCCCCCCCc',
  '.GGGGGGGGGc',
  'CCCCCCCCCCc',
  '.CCCCCCCCCc',
  '..ccccccccc',
];

const LEGS = [
  '...JJJJJJJJJJ.',
  '.JJJJJJJJJJjJ.',
  'JJJjjjjjJJjjJ.',
  'JJJ....jJJjJJ.',
  '.JJJ...JJjJJ..',
  '.ZZZ...ZZZ....',
  'ZZZZ..ZZZZZ...',
];

// The stick with both hands on it, from its burning tip to the elbow.
const POKE = [
  [
    '...........cCC',
    '.........cCCC.',
    '.......SScCC..',
    '.....LLSs.....',
    '...LL.........',
    '.LL...........',
    'OO............',
  ],
  [
    '...........cCC',
    '.........cCCC.',
    '.......SScCC..',
    '....LLLSs.....',
    'OOLL..........',
  ],
  [
    '...........cCC',
    '........cCCCC.',
    '......SScCC...',
    '....LLSs......',
    '...LL.........',
    '..LL..........',
    '.LL...........',
    'OO............',
  ],
];

// Thrown back from the llamarada: the stick lifted and a hand shielding the face.
const BACK = [
  'SS.............',
  'SSS............',
  '.sSc...........',
  '..CCc..........',
  '...CCc.........',
  '....CCcc.......',
  '.....CCCCcc....',
  '..........CCc..',
  '..OLLLLLLLLSS..',
];

const W = 22;
const H = 22;

function ringed(parts: Parameters<typeof stamp>[2]) {
  const grid = stamp(W, H, parts);
  return outlined(W, H, (x, y) => grid[y][x]);
}

export const ATIZA = POKE.map((poke) => ringed([[TORSO, 8, 9], [LEGS, 6, 14], [HEAD, 6, 1], [poke, 1, 11]]));
// The torso leans back, further the higher up.
const LEANING = TORSO.map((row, i) => '.'.repeat(Math.ceil((TORSO.length - 1 - i) / 2)) + row);
export const ATRAS = ringed([[LEANING, 8, 9], [LEGS, 6, 14], [HEAD, 11, 1], [BACK, 3, 6]]);
