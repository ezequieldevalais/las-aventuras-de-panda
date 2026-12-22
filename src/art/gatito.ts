// The Gatito bebé, facing right: 24x18 grids, feet on the bottom row. No Phaser here.
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline
  O: 0xe8993f, // fur
  o: 0xbf7430, // fur in shadow
  s: 0x8a4a1c, // stripes
  W: 0xffffff,
  P: 0xf2a0ac,
  w: 0x74748a, // whiskers and snore
};

const HEAD = [
  '..K.........K..',
  '.KPK.......KPK.',
  '.KPOKKKKKKKOPK.',
  '.KOOOsOsOsOOOK.',
  '.KOOOOsOsOOOOK.',
  '.KOOWKOOOWKOOK.',
  '.KOOKKOOOKKOOK.',
  'wwOOWWWPWWWOOww',
  '.KOWWWKWKWWWOK.',
  'w.KWWWWWWWWWK.w',
  '...KKKKKKKKK...',
];
// Drawn over rows 5 and 6 of the head.
const HALF = ['.KOOOOOOOOOOOK.', '.KOOKKOOOKKOOK.'];
const CLOSED = ['.KOOOOOOOOOOOK.', '.KOKKKOOOKKKOK.'];

const BODY = [
  '...KKKKKKKK...',
  '.KKOsOOsOOOKK.',
  'KOOOsOOsOOOOOK',
  'KOOOOOOOOOOOOK',
  'KoOOOOOOOOOOoK',
  '.KooWWWWWWooK.',
  '..KKKKKKKKKK..',
];

const TAIL = [
  '.KK..',
  'KsOK.',
  'KOOK.',
  'KsOK.',
  '.KOOK',
  '..KOK',
];

const LEG = ['KOK', 'KOK', 'KWK', 'KKK'];
const FAR_LEG = ['KoK', 'KoK', 'KoK', 'KKK'];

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
const CURL = ['..KKKKKKKKKKKKKKK..', '.KsOOsOOsOOOOOOOOK.', '..KKKKKKKKKKKKKKK..'];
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
