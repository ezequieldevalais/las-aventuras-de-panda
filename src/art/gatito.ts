// The Gatito bebé, facing right: 24x18 grids, feet on the bottom row. No Phaser here.
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline
  O: 0xf0dfc0, // cream fur
  o: 0xcdb48c, // cream in shadow, closed eyelids
  D: 0x5e3a26, // siamese points: face, ears, paws and tail
  d: 0x442a1c, // points in shadow
  B: 0x6cc8f0, // eyes
  P: 0xf2a0ac,
  w: 0x74748a, // whiskers and snore
};

const HEAD = [
  '..K.........K..',
  '.KDK.......KDK.',
  '.KDDKKKKKKKDDK.',
  '.KOOOOOOOOOOOK.',
  '.KOOODDDDDOOOK.',
  '.KODBKDDDBKDOK.',
  '.KODBBDDDBBDOK.',
  'wwODDDDPDDDDOww',
  '.KOODDKDKDDOOK.',
  'w.KOOOOOOOOOK.w',
  '...KKKKKKKKK...',
];
// Drawn over rows 5 and 6 of the head.
const HALF = ['.KODDDDDDDDDOK.', '.KODBKDDDBKDOK.'];
const CLOSED = ['.KODDDDDDDDDOK.', '.KOoooDDDoooOK.'];

const BODY = [
  '...KKKKKKKK...',
  '.KKOOOOOOOOOK.',
  'KOOOOOOOOOOOOK',
  'KOOOOOOOOOOOOK',
  'KoOOOOOOOOOOoK',
  '.KooOOOOOOooK.',
  '..KKKKKKKKKK..',
];

const TAIL = [
  '.KK..',
  'KDDK.',
  'KDDK.',
  'KDDK.',
  '.KDDK',
  '..KDK',
];

const LEG = ['KDK', 'KDK', 'KDK', 'KKK'];
const FAR_LEG = ['KdK', 'KdK', 'KdK', 'KKK'];

const head = (eyes?: string[]) => (eyes ? HEAD.map((row, j) => eyes[j - 5] ?? row) : HEAD);

// Diagonal pairs of legs move together.
const STRIDE: [forward: number, up: number][] = [[1, 0], [0, 0], [-1, 0], [0, 1]];
export const WALK = STRIDE.map(([forward, up], i) => {
  const [f2, u2] = STRIDE[(i + 2) % 4];
  const bob = i % 2 ? -1 : 0;
  return stamp(24, 18, [
    [TAIL, 0, 6 + bob],
    [FAR_LEG, 6 + f2, 14 - u2],
    [FAR_LEG, 15 + forward, 14 - up],
    [BODY, 3, 9 + bob],
    [LEG, 4 + forward, 14 - up],
    [LEG, 13 + f2, 14 - u2],
    [head(), 9, 2 + bob],
  ]);
});

// Lies down, its eyes closing.
export const FALL_ASLEEP = [
  stamp(24, 18, [[TAIL, 0, 8], [BODY, 3, 10], [LEG, 5, 14], [LEG, 14, 14], [head(HALF), 9, 4]]),
  stamp(24, 18, [[TAIL, 0, 9], [BODY, 3, 11], [head(HALF), 9, 6]]),
];

// Curled up, the tail around it.
const CURL = ['..KKKKKKKKKKKKKKK..', '.KDDDDDDDDDDDDDDDK.', '..KKKKKKKKKKKKKKK..'];
const Z = ['www', '.w.', 'www'];

// Breathing, with a z drifting up.
export const SLEEP = [0, 0, 1, 1].map((breath, i) =>
  stamp(24, 18, [
    [BODY, 3, 10 + breath],
    [head(CLOSED), 9, 7],
    [CURL, 2, 15],
    [Z, 5 - i, 6 - 2 * i],
  ]),
);
