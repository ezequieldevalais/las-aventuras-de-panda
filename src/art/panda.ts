// Panda's pixel art, facing right: 44x32 grids, '.' is transparent. No Phaser here.
export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // black fur and outline
  h: 0x4a4a5a, // shine on black fur
  W: 0xffffff,
  s: 0xe0404a, // frame of the Lentes
  g: 0xc9c9d6, // white fur in shadow
  P: 0xf2a0ac,
  Y: 0xf2c53d,
  w: 0x74748a, // whiskers
  V: 0x6b3d8f, // Alas de vampiro
  v: 0x4b2a63,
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

// The Lentes, drawn over rows 7 to 10 of the head.
const SHADES = [
  'ssssssssssssssssss',
  '.sKWKKs....sKWKKs.',
  '.sKKKKs....sKKKKs.',
  '..ssss......ssss..',
];

// Stretched up on the tips of her paws: 3 pixels longer than LEG.
const TOE_LEG = ['KWWWK', 'KWWWK', 'KWWWK', 'KWWWK', 'KWWWK', 'KWWWK', 'KWWWK', '.KWK.', '.KWK.', '.KKK.'];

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

// The heart-shaped patch sits on her side.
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

// A Pompuda Panda arches her back, three pixels higher.
const PUFFED_BODY = [
  '..........KKKKKKK.........',
  '.......KKKWWWWWWWKKK......',
  '.....KKWWWWWWWWWWWWWKK....',
  ...BODY.slice(1),
];

// The tail of a Pompuda Panda: a feather duster.
const PUFFED_TAIL = [
  '....K.K......',
  '...KKKKK.K...',
  '..KKhKKKKK...',
  'KKKhhKKKKKK..',
  '.KKhhKKKKKKK.',
  'KKhhKKKKKKK..',
  '.KhhKKKKKK...',
  'KKhhKKKKKKK..',
  '.KKhhKKKKK...',
  'KKKhhKKKKKK..',
  '.KKKhhKKKKKK.',
  'KKKKhhKKKKKK.',
  '.KKKKhhKKKKKK',
  '..KKKKKKKKKKK',
  '.K.KKKKKKKKKK',
  '....K.KKKKKKK',
  '......K.KKKK.',
];

const LEG = ['KWWWK', 'KWWWK', 'KWWWK', 'KWWWK', 'KWWWK', 'KWWWWK', 'KKKKKK'];

// Alas de vampiro, rooted at their bottom right corner.
const WING_REST = [
  'KKK...........',
  'KVVKKK........',
  '.KVvVVKKK.....',
  '.KVVvVVVVKK...',
  '..KVVvVVVVVK..',
  '..KVVVvVVVVVK.',
  '..KVVKVvVvVVVK',
  '..KVK.KVVKvVVK',
  '..KK...KK.KVVK',
  '...........KVK',
  '............KK',
];

// Folded along her back while she is on the ground.
const WING_FOLD = [
  '.......KKKKKKK',
  '...KKKKVVVvVVK',
  '.KKVVVvVVVVVVK',
  'KVVKKVVKKVVKK.',
  'KK..KK..KK....',
];

const WING_UP = [
  'KK..............',
  'KVKK............',
  '.KVVKK..........',
  '.KVvVVKK........',
  '..KVvVVVKK......',
  '..KVVvVVVVKK....',
  '..KVVVvVVVVVK...',
  '...KVVVvVVVVVK..',
  '...KVVKVVvVVVVK.',
  '...KVK.KVVvVVVVK',
  '...KK...KVVKVVVK',
  '..........K.KVVK',
  '.............KKK',
];

const WING_FLAT = [
  'KKK.................',
  '.KVVKKKKK...........',
  '..KVVvVVVKKKKKK.....',
  '..KVVVvVVVVVVVVKKK..',
  '...KVVVvVVvVVVVVVVKK',
  '...KVvKVVVvKVVVvVVVK',
  '...KVK.KVVK.KVVKVVVK',
  '...KK...KK...KK.KKKK',
];

// The downstroke crosses in front of the body.
const WING_DOWN = [...WING_REST].reverse();

// The front paw reaching out in a Golpe de gatito.
const PAW = [
  '.KKKKKKKKKK...',
  'KWWWWWWWWWWKK.',
  'KWWWWWWWWWWWPK',
  'KggggggggggWWK',
  '.KKKKKKKKKKKK.',
];

// The tail wrapped around her when she lies down.
const CURLED_TAIL = [
  '.KK...........................',
  'KhKK..........................',
  'KhhKKKKKKKKKKKKKKKKKKKKKKK....',
  '.KKKKKKKKKKKKKKKKKKKKKKKKK....',
];

// Sitting: the haunch on the ground, the back rising to the neck.
const SIT_BODY = [
  '.............KKKKKK.....',
  '...........KKWWWWWWK....',
  '..........KWWWWWWWWWK...',
  '.........KWWWWWWWWWWWK..',
  '........KWWKKWWKKWWWWWK.',
  '.......KWWKhhKKKKKWWWWWK',
  '......KWWWKhKKKKKKWWWWWK',
  '.....KWWWWKKKKKKKKWWWWWK',
  '....KWWWWWWKKKKKKWWWWWWK',
  '...KWWWWWWWWKKKKWWWWWWWK',
  '...KWWWWWWWWWKKWWWWWWWWK',
  '..KWWWWWWWWWWWWWWWWWWWWK',
  '..KWWWWggggWWWWWWWWWWWK.',
  '.KWWWWgWWWWgWWWWWWWWWgK.',
  '.KWWWgWWWWWWgWWWWWWWgK..',
  '.KWWWgWWWWWWWgWWWWWgK...',
  '.KgWWWgWWWWWWgWWWWgK....',
  '..KggWWgWWWWgggggKK.....',
  '...KKKKKKKKKKKKKKK......',
];

// Her black tail, wrapped around her paws.
const SIT_TAIL = [
  '.KKK.........................',
  'KhKKK........................',
  'KhKKKKKKKKKKKKKKKKKKKKKK.....',
  '.KhhhhhhhhhhhhhhKKKKKKKKK....',
  '..KKKKKKKKKKKKKKKKKKKKKK.....',
];

// The raised front paw: at the mouth to lick it, and over the eye to wash her face.
const LICK_PAW = [
  '.KKKK...',
  'KPWWWK..',
  'KWWWWK..',
  '.KWWWK..',
  '.KWWWWK.',
  '..KWWWK.',
  '..KWWWK.',
  '..KgWWK.',
  '...KKKK.',
];

const RUB_PAW = [
  '.KKKK..',
  'KWWWWK.',
  'KWWWWWK',
  'KgWWWWK',
  '.KKWWWK',
  '...KWWK',
  '...KWWK',
  '..KWWWK',
  '..KWWWK',
  '..KWWWK',
  '.KWWWK.',
  '.KWWWK.',
  '.KgWWK.',
  '..KKKK.',
];

type Wing = 'rest' | 'up' | 'flat' | 'down';

type Pose = {
  body?: number; // pixels down
  head?: number;
  sway?: number; // tail tip, pixels to the right
  blink?: boolean; // eyes closed
  wing?: Wing;
  crouch?: number; // pixels the body sinks while the paws stay on the ground
  paw?: [number, number]; // front near leg reaching out: [x, y] of the paw
  lying?: boolean;
  // Sitting, with the raised paw at [x, y].
  sit?: { paw: string[]; at: [number, number] };
  tongue?: boolean;
  puffed?: boolean;
  shades?: boolean;
  toes?: boolean;
  // Back far, front far, back near, front near: [foot forward, foot up].
  legs?: [number, number][];
};

function frame({ sway = 0, blink = false, legs = [], wing, crouch = 0, paw, lying = false, sit, tongue = false, puffed = false, shades = false, toes = false, ...pose }: Pose) {
  const body = (pose.body ?? 0) + crouch;
  const head = pose.head ?? body;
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
    const whole = far ? LEG.map((row) => row.replaceAll('W', 'g')) : LEG;
    const part = toes ? TOE_LEG.map((row) => (far ? row.replaceAll('W', 'g') : row)) : whole.slice(crouch);
    // The hip stays put and the foot swings.
    stamp(part, x, (toes ? 22 : 25 + crouch) - up, (row) => Math.round((forward * row) / (part.length - 1)), !far);
  };

  const wings = () => {
    if (!wing) return;
    const part = { rest: WING_FOLD, up: WING_UP, flat: WING_FLAT, down: WING_DOWN }[wing];
    // Where the bottom right corner goes.
    const [right, bottom] = { rest: [22, 18], up: [23, 16], flat: [23, 15], down: [22, 26] }[wing];
    // Folded, they ride on top of an arched back.
    const arch = puffed && wing === 'rest' ? 3 : 0;
    stamp(part, right - part[0].length, bottom - part.length + body - arch);
  };
  const face = blink ? HEAD.map((row, j) => BLINK[j - 7] ?? row) : HEAD;
  const drawHead = () => {
    stamp(face, 24, 5 + head);
    if (shades) stamp(SHADES, 24, 12 + head);
    stamp(WHISKERS, 22, 15 + head);
  };

  if (wing !== 'down' && !sit) wings();
  if (lying) {
    stamp(BODY, 8, 15 + body);
    drawHead();
    stamp(CURLED_TAIL, 5, 28);
  } else if (sit) {
    // The hind leg's side of her, then the front leg she stands on, behind the chest.
    // Twice as long as when she walks: her chest is up.
    const longLeg = [...LEG.slice(0, 5), ...LEG];
    stamp(longLeg.map((row) => row.replaceAll('W', 'g')), 31, 20);
    stamp(SIT_BODY, 10, 13);
    stamp(longLeg, 27, 20, () => 0, true);
    // Folded wings ride on the slope of her back.
    if (wing) stamp(WING_FOLD, 8, 15);
    stamp(SIT_TAIL, 4, 27);
    drawHead();
    stamp(sit.paw, ...sit.at);
    // Out of the mouth, onto the paw.
    if (tongue) stamp(['PP', 'PP'], 32, 17 + head);
  } else {
    // The tail bends more the higher it is; its root does not move.
    const tail = puffed ? PUFFED_TAIL : TAIL;
    stamp(tail, puffed ? 1 : 2, 21 - tail.length + body, (row) => Math.round((sway * (tail.length - 1 - row)) / (tail.length - 1)));
    leg(0, 15, true);
    leg(1, 29, true);
    if (puffed) stamp(PUFFED_BODY, 8, 13 + body);
    else stamp(BODY, 8, 15 + body);
    if (wing === 'down') wings();
    leg(2, 9, false);
    if (!paw) leg(3, 25, false);
    drawHead();
    if (paw) stamp(PAW, ...paw);
  }
  if (puffed) bristle(canvas);
  return canvas.map((row) => row.join(''));
}

// Tufts of fur sticking out of the outline, above the paws and never off the Alas de vampiro.
function bristle(canvas: string[][]) {
  const tufts: [number, number][] = [];
  for (let y = 1; y < 25; y++)
    for (let x = 1; x < 43; x++) {
      if (canvas[y][x] !== '.' || (x + 2 * y) % 3) continue;
      const fur = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(
        ([dx, dy]) => canvas[y + dy][x + dx] === 'K' && !'Vv.w'.includes(canvas[y + 2 * dy]?.[x + 2 * dx] ?? '.'),
      );
      if (!fur) continue;
      tufts.push([x, y]);
      // Every other tuft is a pixel longer.
      const [farX, farY] = [x - fur[0], y - fur[1]];
      if (x % 2 && canvas[farY]?.[farX] === '.') tufts.push([farX, farY]);
    }
  for (const [x, y] of tufts) canvas[y][x] = 'K';
}

// Diagonal pairs of legs move together; the body rises as they cross.
const STRIDE: [number, number][] = [[3, 0], [0, 0], [-3, 0], [0, 2]];
// Stretched out in the air: back legs behind, front legs ahead.
const LEAP: [number, number][] = [[-3, 1], [3, 2], [-4, 0], [4, 2]];
const DROP: [number, number][] = [[-1, 0], [2, 0], [-2, 0], [3, 0]];

type Anim = { frames: string[][]; rate: number; repeat?: number };

// The frames of 'wash' with the tongue out: each one is heard as a lick.
export const WASH_LICKS = [2, 4, 6, 16];

function animations(alas: boolean, puffed: boolean): Record<string, Anim> {
  const wing: Wing | undefined = alas ? 'rest' : undefined;
  const draw = (pose: Pose) => frame({ wing, puffed, ...pose });
  const asleep = (body: number) => draw({ lying: true, blink: true, body, head: 9 });

  return {
    // Breathing, a slow tail and one blink per loop.
    idle: {
      rate: 5,
      frames: [0, 1, 2, 2, 2, 1, 0, -1, -2, -2, -2, -1].map((sway, i) =>
        draw({ sway, body: i % 6 < 3 ? 0 : 1, blink: i === 8 }),
      ),
    },
    walk: {
      rate: 10,
      frames: STRIDE.map((a, i) => {
        const b = STRIDE[(i + 2) % 4];
        return draw({ legs: [a, b, b, a], body: i % 2 ? -1 : 0, head: i % 2 ? -1 : 0, sway: [1, 0, -1, 0][i] });
      }),
    },
    jump: { rate: 1, frames: [draw({ wing: alas ? 'up' : undefined, legs: LEAP, body: -1, head: -2, sway: -2 })] },
    fall: { rate: 1, frames: [draw({ wing: alas ? 'flat' : undefined, legs: DROP, head: 1, sway: 3 })] },
    land: { rate: 16, frames: [draw({ crouch: 3, sway: 2 }), draw({ crouch: 1, sway: 1 })] },
    swipe: {
      rate: 20,
      frames: ([[27, 20], [30, 22], [28, 24]] as [number, number][]).map((paw) =>
        draw({ paw, sway: -1 }),
      ),
    },
    // The baile of the Lentes: standing with them on, the moonwalk (a glide, one paw up) and on tiptoe.
    shades: { rate: 1, frames: [draw({ shades: true })] },
    moonwalk: {
      rate: 8,
      frames: STRIDE.map((_, i) => {
        const slide: [number, number][] = [[3, 0], [1, 0], [-1, 0], [-3, 0]];
        const [a, b] = [slide[i], slide[(i + 2) % 4]];
        return draw({ shades: true, legs: [a, b, b, a], head: i % 2, sway: [2, 0, -2, 0][i] });
      }),
    },
    tiptoe: { rate: 1, frames: [draw({ shades: true, toes: true, body: -3, sway: -2 })] },
    // The Lavado: sits down, licks a paw, rubs it over her face. 18 frames at 6 a second: 3 s.
    wash: {
      rate: 6,
      frames: (() => {
        const sat = (head: number, paw: string[], at: [number, number], more: Pose = {}) =>
          draw({ sit: { paw, at }, head, ...more });
        const lick = [sat(-1, LICK_PAW, [31, 17], { blink: true }), sat(0, LICK_PAW, [31, 17], { blink: true, tongue: true })];
        const rub = ([[33, 10], [32, 8], [33, 10], [34, 13]] as [number, number][]).map((at, i) =>
          sat(i === 1 ? -2 : -1, RUB_PAW, at, { blink: true }),
        );
        const down = draw({ crouch: 3, sway: 2 });
        return [down, ...lick, ...lick, ...lick, ...rub, ...rub, ...lick, down];
      })(),
    },
    hurt: {
      rate: 10,
      frames: [-3, 2].map((sway) => draw({ sway, blink: true, crouch: 1, head: 2, legs: DROP })),
    },
    // Crouches, lies down, closes her eyes.
    settle: {
      rate: 4,
      repeat: 0,
      frames: [draw({ crouch: 2 }), draw({ crouch: 4 }), draw({ lying: true, body: 3, head: 7 }), asleep(3)],
    },
    sleep: { rate: 1.5, frames: [asleep(3), asleep(2)] },
    ...(alas && {
      flap: { rate: 15, frames: (['up', 'flat', 'down'] as const).map((w) => draw({ wing: w, legs: LEAP, sway: -1 })) },
      glide: { rate: 4, frames: [0, 1].map((sway) => draw({ wing: 'flat', legs: LEAP, sway })) },
    }),
  };
}

// Texture animation names: panda-<name>, plus -alas with the Alas de vampiro and -pompuda bristled.
export const PANDA: Record<string, Anim> = Object.fromEntries(
  [false, true].flatMap((alas) =>
    [false, true].flatMap((puffed) =>
      Object.entries(animations(alas, puffed)).map(([name, anim]) => [
        `panda-${name}${alas ? '-alas' : ''}${puffed ? '-pompuda' : ''}`,
        anim,
      ]),
    ),
  ),
);

// The three scratches of a Golpe de gatito, 14x20.
export const CLAWS = Array.from({ length: 20 }, (_, y) =>
  Array.from({ length: 14 }, (_, x) => {
    const d = y - Math.round((x * 8) / 13);
    return d === 0 || d === 6 || d === 12 ? 'W' : d === 1 || d === 7 || d === 13 ? 'g' : '.';
  }).join(''),
);
