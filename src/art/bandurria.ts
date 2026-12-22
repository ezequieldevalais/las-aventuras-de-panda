// The Bandurria's pixel art, facing right: 34x30 grids, '.' is transparent. No Phaser here.
export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline, face, belly and beak
  o: 0xecc078, // buff neck and breast
  r: 0xb5602f, // rufous cap
  G: 0x9a9eac, // grey back
  D: 0x585c6c, // wing feathers
  W: 0xe8e8ee,
  e: 0xe0404a,
  R: 0xe0707c, // legs
};

const BODY = [
  '........KKKKKKKK......',
  '.....KKKGGGGGGGGKK....',
  '...KKGGGGGGGGGGGGGKK..',
  '..KGGGWWWWWWWWGGGGooK.',
  '.KGDDDDDDDDDDDDGGooooK',
  'KDDDDDDDDDDDDDGGooooK.',
  'KKDDDDDDDDDDDKKKooooK.',
  '.KKKKDDDDDKKKKKKKooK..',
  '....KKKKKKKKKKKKKKK...',
  '........KKKKKKKK......',
];

// Head high, looking around. Stamped at (19, 3).
const UP = [
  '....KKKK.......',
  '...KrrrrK......',
  '..KrrrrrrK.....',
  '..KoKKeKKKKK...',
  '..KoKKKKKKKKKK.',
  '..KooKKK...KKKK',
  '..KooKK......KK',
  '.KooK.........K',
  '.KooK..........',
  'KooK...........',
  'KooK...........',
  'KooK...........',
];

// Neck stretched forward, half way down. Stamped at (19, 10).
const MID = [
  '.........',
  '.....KKK.....',
  '....KrrrK....',
  '...KoKeKKK...',
  '..KooKKKKKKK.',
  '.KoooKK..KKKK',
  'KoooK......KK',
  'KooK........K',
  'KoK..........',
];

// Beak in the ground. Stamped at (20, 14).
const DOWN = [
  'KKK......',
  'KooKK....',
  'KoooK....',
  '.KoooK...',
  '..KoooK..',
  '...KoooK.',
  '...KrrrK.',
  '...KrrrrK',
  '...KoKeKK',
  '...KoKKKK',
  '....KKKKK',
  '.......KK',
  '.......KK',
  '......KK.',
  '.....KK..',
  '....KK...',
];

// Out of breath: beak open, tongue out. Stamped low, at (19, 7) and (19, 8).
const GASP = [
  ...UP.slice(0, 5),
  '..KooKKK.....KK',
  '..KooKKee.....K',
  '.KooK.KKKK.....',
  ...UP.slice(8),
];

const HEADS = {
  up: [UP, 19, 3],
  mid: [MID, 19, 10],
  down: [DOWN, 20, 14],
  gasp: [GASP, 19, 7],
  slump: [GASP, 19, 8],
} as const;

// Far and near leg: [foot forward, foot up].
type Legs = [number, number][];

function frame(head: keyof typeof HEADS, legs: Legs = []) {
  const canvas = Array.from({ length: 30 }, () => Array<string>(34).fill('.'));
  const dot = (x: number, y: number, c: string) => {
    if (c !== '.') canvas[y][x] = c;
  };
  const stamp = (part: readonly string[], x: number, y: number) =>
    part.forEach((row, j) => [...row].forEach((c, i) => dot(x + i, y + j, c)));

  [10, 15].forEach((hip, i) => {
    const [forward = 0, up = 0] = legs[i] ?? [];
    const foot = 29 - up;
    for (let y = 22; y < foot; y++) dot(hip + Math.round((forward * (y - 22)) / (foot - 22)), y, 'R');
    for (let x = 0; x < 3; x++) dot(hip + forward + x, foot, 'R');
  });
  stamp(BODY, 3, 13);
  const [neck, x, y] = HEADS[head];
  stamp(neck, x, y);
  return canvas.map((row) => row.join(''));
}

export const WALK = [
  frame('up', [[-3, 0], [3, 0]]),
  frame('up', [[0, 2], [0, 0]]),
  frame('up', [[3, 0], [-3, 0]]),
  frame('up', [[0, 0], [0, 2]]),
];
// Two jabs at the ground.
export const PECK = [frame('mid'), frame('down'), frame('mid'), frame('down'), frame('down')];
export const LOOK = [frame('up')];
// Running after Panda, jabbing as it goes.
export const CHASE = [
  frame('mid', [[-4, 0], [4, 0]]),
  frame('down', [[0, 3], [0, 0]]),
  frame('mid', [[4, 0], [-4, 0]]),
  frame('down', [[0, 0], [0, 3]]),
];
export const PANT = [frame('gasp'), frame('slump')];
