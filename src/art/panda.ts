// Panda's pixel art, facing right: 44x32 grids, '.' is transparent. No Phaser here.
export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // black fur and outline
  h: 0x4a4a5a, // shine on black fur
  W: 0xffffff,
  g: 0xc9c9d6, // white fur in shadow
  P: 0xf2a0ac,
  Y: 0xf2c53d,
  w: 0x74748a, // whiskers
};

const HEAD = [
  '..KK..........KK..',
  '..KKK........KKK..',
  '..KPKK......KKPK..',
  '..KPPKKKKKKKKPPK..',
  '..KPhhhKWWKhhhPK..',
  '.KKhhKKKWWKKKhhKK.',
  '.KKKKKKWWWWKKKKKK.',
  'KKKYYYKWWWWKYYYKKK',
  'KKYWKKYWWWWYWKKYKK',
  'KKYKKKYWWWWYKKKYKK',
  'KWWYYYWWWWWWYYYWWK',
  '.KWWWWWWPPWWWWWWK.',
  '.KWWWWWWKKWWWWWWK.',
  '..KWWWWWWWWWWWWK..',
  '...KKWWWWWWWWKK...',
  '.....KKWWWWKK.....',
  '.......KKKK.......',
];

// Drawn over rows 10 to 14 of the head, sticking out 2 pixels on each side.
const WHISKERS = [
  'ww..................ww',
  '..wwww..........wwww..',
  '......................',
  '..wwww..........wwww..',
  'ww..................ww',
];

// Drawn over rows 7 to 10 of the head.
const BLINK = [
  'KKKKKKKWWWWKKKKKKK',
  'KKhKKKhWWWWhKKKhKK',
  'KKKhhhKWWWWKhhhKKK',
  'KWWWWWWWWWWWWWWWWK',
];

// The heart-shaped patch sits on his side.
const BODY = [
  '.......KKKKKKKKKKKKK......',
  '....KKKWWWWWWWWWWWWWKKK...',
  '..KKWWWWKKKWWWKKKWWWWWWKK.',
  '.KWWWWWKhhKKWKKKKKWWWWWWWK',
  '.KWWWWWKhKKKKKKKKKWWWWWWWK',
  'KWWWWWWKKKKKKKKKKKWWWWWWWK',
  'KWWWWWWWKKKKKKKKKWWWWWWWWK',
  'KWWWWWWWWKKKKKKKWWWWWWWWWK',
  'KWWWWWWWWWKKKKKWWWWWWWWWWK',
  'KgWWWWWWWWWWKWWWWWWWWWWWgK',
  '.KggWWWWWWWWWWWWWWWWWWggK.',
  '..KKgggggggggggggggggggKK.',
  '....KKKKKKKKKKKKKKKKKKK...',
];

const TAIL = [
  '..KKK....',
  '.KhKKK...',
  '.KhKKK...',
  'KhKKK....',
  'KhKK.....',
  'KhKK.....',
  'KhKK.....',
  'KhKKK....',
  '.KhKKK...',
  '.KhKKK...',
  '..KhKKK..',
  '...KKKKK.',
  '....KKKKK',
  '.....KKKK',
  '......KKK',
];

const LEG = ['KWWWK', 'KWWWK', 'KWWWK', 'KWWWK', 'KWWWK', 'KWWWWK', 'KKKKKK'];

type Pose = {
  body?: number; // pixels down
  head?: number;
  sway?: number; // tail tip, pixels to the right
  blink?: boolean;
  // Back far, front far, back near, front near: [foot forward, foot up].
  legs?: [number, number][];
};

function frame({ body = 0, head = body, sway = 0, blink = false, legs = [] }: Pose) {
  const canvas = Array.from({ length: 32 }, () => Array<string>(44).fill('.'));
  const stamp = (part: string[], x: number, y: number, shift: (row: number) => number = () => 0, merge = false) =>
    part.forEach((row, j) =>
      [...row].forEach((c, i) => {
        const under = canvas[y + j]?.[x + i + shift(j)];
        // A merged part's outline never cuts into fur already there.
        if (c !== '.' && !(merge && c === 'K' && under !== '.')) canvas[y + j][x + i + shift(j)] = c;
      }),
    );
  const leg = (i: number, x: number, far: boolean) => {
    const [forward = 0, up = 0] = legs[i] ?? [];
    const part = far ? LEG.map((row) => row.replaceAll('W', 'g')) : LEG;
    // The hip stays put and the foot swings.
    stamp(part, x, 25 - up, (row) => Math.round((forward * row) / (LEG.length - 1)), !far);
  };

  // The tail bends more the higher it is; its root does not move.
  stamp(TAIL, 2, 6 + body, (row) => Math.round((sway * (TAIL.length - 1 - row)) / (TAIL.length - 1)));
  leg(0, 15, true);
  leg(1, 29, true);
  stamp(BODY, 8, 15 + body);
  leg(2, 9, false);
  leg(3, 25, false);
  const face = blink ? HEAD.map((row, j) => BLINK[j - 7] ?? row) : HEAD;
  stamp(face, 24, 5 + head);
  stamp(WHISKERS, 22, 15 + head);
  return canvas.map((row) => row.join(''));
}

// Breathing, a slow tail and one blink per loop.
export const IDLE = [0, 1, 2, 2, 2, 1, 0, -1, -2, -2, -2, -1].map((sway, i) =>
  frame({ sway, body: i % 6 < 3 ? 0 : 1, blink: i === 8 }),
);

// Diagonal pairs of legs move together; the body rises as they cross.
const STRIDE: [number, number][] = [[3, 0], [0, 0], [-3, 0], [0, 2]];
export const WALK = STRIDE.map((a, i) => {
  const b = STRIDE[(i + 2) % 4];
  return frame({ legs: [a, b, b, a], body: i % 2 ? -1 : 0, head: i % 2 ? -1 : 0, sway: [1, 0, -1, 0][i] });
});
