// The Niño, facing right: 20x28 grids, feet on the bottom row. No Phaser here.
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline
  H: 0x6b3f22, // hair
  S: 0xf1c7a0, // skin
  P: 0xe58a8a, // cheeks and lip
  R: 0xd9483b, // shirt
  r: 0xa8322c, // shirt in shadow
  B: 0x3b5fa8, // shorts
  b: 0x2a4478, // shorts in shadow
  Z: 0x2f2f3a, // shoes
};

const head = (face: string[]) => [
  '....KKKKKK....',
  '..KKHHHHHHKK..',
  '.KHHHHHHHHHHK.',
  'KHHHHHHHHHHHHK',
  'KHHHHSSSHSSSHK',
  ...face,
  '..KKSSSSSSKK..',
];
// Grinning, up to mischief.
const GRIN = head([
  'KHSSSSKSSSKSK.',
  'KHSSSSKSSSKSK.',
  '.KSSPSSSSSSPK.',
  '.KSSSSSKKKKSK.',
]);
// Puchero: eyes shut, brows down, lower lip out.
const POUT = head([
  'KHSSSKKSSSKKK.',
  'KHSSSSSSSSSSK.',
  '.KSPPSKKKSPPK.',
  '.KSSSSSPPPSSK.',
]);

const TORSO = [
  '..KKKKKKKK..',
  '.KRRRRRRRRK.',
  'KSKRRRRRRKSK',
  'KSKRRRRRRKSK',
  'KSKrRRRRrKSK',
  '.K.KrrrrK.K.',
  '...KBBBBK...',
  '...KBbbBK...',
];
// Arms crossed.
const CROSSED = [
  '..KKKKKKKK..',
  '.KRRRRRRRRK.',
  'KRRKKKKKKRRK',
  'KRKSSSSSSKRK',
  'KRRKKKKKKRRK',
  '.KrrrrrrrrK.',
  '..KKKKKKKK..',
];

const LEG = ['KSSK', 'KSSK', 'KSSK', 'KZZZK', 'KKKKK'];
// Sitting, legs out in front.
const SEAT = ['KKKKKKKKKKKKKKK.', 'KBBBBBSSSSSSKZZK', 'KbbbbbSSSSSSKZZK', 'KKKKKKKKKKKKKKKK'];

const figure = (leftX: number, rightX: number, leftUp: number, rightUp: number, bob: number) =>
  stamp(20, 28, [
    [LEG, leftX, 23 - leftUp],
    [LEG, rightX, 23 - rightUp],
    [TORSO, 4, 15 + bob],
    [GRIN, 3, 5 + bob],
  ]);

export const STAND = [figure(6, 10, 0, 0, 0)];
export const RUN = [figure(4, 11, 0, 1, 0), figure(7, 9, 0, 2, -1), figure(11, 4, 1, 0, 0), figure(9, 7, 2, 0, -1)];
export const SIT = [0, 1].map((huff) =>
  stamp(20, 28, [
    [SEAT, 3, 24],
    [CROSSED, 3, 18],
    [POUT, 2, 8 + huff],
  ]),
);
