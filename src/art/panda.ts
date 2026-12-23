import { outlined } from './outline';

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
  n: 0x23386b, // plates of the samurai armour
  N: 0x4567ad, // and their light
  R: 0x8e1f35, // its mask
};

// Both halves of a drawing, from its left one.
export const mirrored = (row: string) => row + [...row].reverse().join('');

export const HEAD = [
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

// Her head in three quarters, turned to the right: the far eye and ear are narrower.
const TURNED_HEAD = [
  '..KK.........KK...',
  '..KKKK......KKK...',
  '.KKPPKK....KKPK...',
  '.KKPPPKKKKKKKPK...',
  '.KKhhhhKKWWKhhKK..',
  '.KKhhKKKKWWKKKhK..',
  'KKKKKKKKKWWWKKKKK.',
  'KKKKKYYYKWWWKYYKK.',
  'KKKKYWKKYWWWYWKYK.',
  'KKKKYKKKYWWWYKKYK.',
  'KKKWWYYYWWWWWYYWWK',
  '.KKWWWWWWWWWPPWWWK',
  '.KKWWWWWWWWWKKWWWK',
  '..KKWWWWWWWWWWWWK.',
  '...KKKWWWWWWWWKK..',
  '......KKKWWWKK....',
  '.........KKKK.....',
];

// The samurai helmet and mask, drawn from 4 pixels left of the head: ears and eyes stay free. This one is half of it.
const HELMET = [
  'KYK..........',
  'KYYK......KKK',
  '.KYYK....KNNn',
  '.KYYYK..KNNnn',
  '..KYYYKKNNnnn',
  '..KKYYYYYnnnY',
  '..KnKKYYYYYYY',
  '..KnnK.......',
  '.KsssK.......',
  '.KnnnK.......',
  'KssssKRYYYRRR',
  'KnnnnKRRRRRRs',
  '.KKKKKRRKKKKK',
  '......KRWKWKW',
  '.......KKRRRR',
  '.........KKRR',
].map(mirrored);

const TURNED_HELMET = [
  'KYK..................KYK..',
  'KYYK......KKKKKK....KYYK..',
  '.KYYK.....KNNnnnK...KYYK..',
  '.KYYYK..KNNnnnnnnK.KYYYK..',
  '..KYYYKKNNnnnnnnnnKYYYK...',
  '..KnKYYYYYnnnnYYYYYYYK....',
  '..KnnnnKYYYYYYYYYYKKK.....',
  '.KnnnnK...................',
  '.KssssK...................',
  'KnnnnnK...................',
  'KssssKKRRYYYRRRRRYYRRK....',
  'KnnnnKRRRRRRRRRRssRRRK....',
  '.KKKKKRRRRKKKKKKKKRRRK....',
  '......KRRRWKWKWKWKRRK.....',
  '.......KKKRRRRRRRRKK......',
  '..........KKKRRRKK........',
];

// The Lentes, drawn over rows 7 to 10 of the head.
const SHADES = [
  'ssssssssssssssssss',
  '.sKWKKs....sKWKKs.',
  '.sKKKKs....sKKKKs.',
  '..ssss......ssss..',
];

// Drawn over rows 10 to 14 of the head, sticking out 2 pixels on each side.
export const WHISKERS = [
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

// Drawn over rows 7 to 9 of the turned head.
const TURNED_BLINK = ['KKKKKKKKKWWWKKKKK.', 'KKKKhKKKhWWWhKKhK.', 'KKKKKhhhKWWWKhhKK.'];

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

export const TAIL = [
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

// Her body when she stands on her hind legs, with the heart on it.
const UP_BODY = [
  '....KKKKKKKK....',
  '...KWWWWWWWWK...',
  '..KWWWWWWWWWWK..',
  '..KWWKKWWKKWWK..',
  '.KWWKhhKKKKKWWK.',
  '.KWWKhKKKKKKWWK.',
  '.KWWWKKKKKKWWWK.',
  '.KWWWWKKKKWWWWK.',
  '.KWWWWWKKWWWWWK.',
  '.KgWWWWWWWWWWgK.',
  '..KggWWWWWWggK..',
  '...KKKKKKKKKK...',
];

// The samurai armour over it: plates tied with red cords.
const UP_ARMOUR = [
  '....KKKK',
  '...KNNnn',
  '..KNnnnn',
  '..Ksnsns',
  '.KNNnnnn',
  '.Ksnsnsn',
  '.KNNnnnn',
  '.Ksnsnsn',
  '.KssssYY',
  '.KNnKNnn',
  '..KsnKsn',
  '...KKKKK',
].map(mirrored);
const SHOULDER = ['.KKKK.', 'KNNnnK', 'KsnsnK', 'KNnnnK', 'KsnsnK', 'KnnnnK', '.KKKK.'];

// Her katana, always in its sheath: from the pommel, up on the left, to the tip.
const katana = (long: number) =>
  outlined(long + 5, long + 5, (x, y) => {
    const along = Math.min(x, y) - 1;
    const off = Math.abs(x - y);
    if (along < 0 || Math.max(x, y) > long + 2) return '.';
    // The guard sticks out between the grip and the sheath.
    if (along === 6) return off < 3 ? 'Y' : '.';
    if (off > 1) return '.';
    return along < 6 ? (along % 2 ? 'W' : 's') : 'R';
  });

// Her body curled up in a somersault.
const BALL = outlined(26, 26, (x, y) => {
  const d = Math.hypot(x - 12.5, y - 12.5);
  if (d > 12) return '.';
  // The tail goes round her.
  if (d > 8.5 && y > 15) return d < 9.5 ? 'h' : 'K';
  return Math.hypot(x - 5, y - 9) < 4 ? 'K' : 'W';
});

// Her body in the air, from the haunch up to the shoulders, with the heart on it.
const leapBody = (armour: boolean) => outlined(24, 18, (x, y) => {
  // Along her back, from the haunch.
  const along = (x - 7) * 9 - (y - 10) * 4;
  const t = Math.max(0, Math.min(1, along / 97));
  const d = Math.hypot(x - 7 - 9 * t, y - 10 + 4 * t);
  if (d > 6.4) return '.';
  if (armour) {
    const band = Math.floor(along / 9.85 + 20) % 5;
    return band === 0 ? 'K' : band === 2 && y % 3 ? 's' : d > 4 && y < 10 ? 'N' : 'n';
  }
  const heart = ['.KK.KK.', 'KhKKKKK', 'KKKKKKK', '.KKKKK.', '..KKK..', '...K...'][y - 6]?.[x - 5] ?? '.';
  if (heart !== '.') return heart;
  return d > 5 && y > 9 ? 'g' : 'W';
});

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

type Point = [number, number];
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
  // Standing on her hind legs, facing us: where each paw ends, the left one first.
  up?: { arms: [Point, Point]; feet: [Point, Point] };
  // In the air, in three quarters: where each front paw ends, the far one first.
  leap?: [Point, Point];
  // And each back paw, the far one first.
  hind?: [Point, Point];
  // Dressed as a samurai: only for `up` and `leap`.
  samurai?: boolean;
  // Curled up in a somersault.
  ball?: boolean;
  // Back far, front far, back near, front near: [foot forward, foot up].
  legs?: [number, number][];
};

function frame({ sway = 0, blink = false, legs = [], wing, crouch = 0, paw, lying = false, sit, tongue = false, puffed = false, shades = false, up, leap, hind = [[9, 29], [3, 28]], samurai = false, ball = false, ...pose }: Pose) {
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
    const part = whole.slice(crouch);
    // The hip stays put and the foot swings.
    stamp(part, x, 25 + crouch - up, (row) => Math.round((forward * row) / (part.length - 1)), !far);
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
  const drawHead = (x = 24, y = 5) => {
    stamp(face, x, y + head);
    if (samurai) return stamp(HELMET, x - 4, y + head);
    if (shades) stamp(SHADES, x, y + 7 + head);
    stamp(WHISKERS, x - 2, y + 10 + head);
  };
  // As thick as LEG. Its outline starts a bit away from the body, so that it grows out of it.
  const limb = ([x0, y0]: Point, [x1, y1]: Point, fur = 'W') => {
    const long = Math.hypot(x1 - x0, y1 - y0);
    for (const [c, r, from] of [['K', 2.3, 3], [fur, 1.5, 0]] as const)
      for (let d = Math.min(from, long); d <= long; d += 0.5) {
        const [cx, cy] = [Math.round(x0 + ((x1 - x0) * d) / long), Math.round(y0 + ((y1 - y0) * d) / long)];
        for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.hypot(x, y) <= r) canvas[cy + y][cx + x] = c;
      }
  };

  if (wing !== 'down' && !sit && !up && !leap && !ball) wings();
  if (up) {
    if (wing) {
      stamp(WING_REST, 2, 11 + body);
      stamp(WING_REST.map((row) => [...row].reverse().join('')), 28, 11 + body);
    }
    stamp(TAIL, 17 - TAIL[0].length, 26 - TAIL.length + body, (row) => Math.round((sway * (TAIL.length - 1 - row)) / (TAIL.length - 1)));
    if (samurai) stamp(katana(23), 3, 4 + body);
    limb([18, 24 + body], up.feet[0]);
    limb([25, 24 + body], up.feet[1]);
    stamp(samurai ? UP_ARMOUR : UP_BODY, 14, 15 + body);
    drawHead(13, 1);
    limb([16, 19 + body], up.arms[0]);
    limb([27, 19 + body], up.arms[1]);
    if (samurai) for (const x of [12, 26]) stamp(SHOULDER, x, 16 + body);
    for (const [x, y] of up.arms) canvas[y][x] = 'P';
  } else if (leap) {
    const [far, near] = leap;
    // Raised over the katana, which would hide it.
    if (wing) stamp(samurai ? WING_UP : WING_REST, 1, samurai ? 0 : 6);
    stamp(TAIL, 0, 7, (row) => Math.round((sway * (TAIL.length - 1 - row)) / (TAIL.length - 1)));
    limb([13, 24], hind[0], 'g');
    limb([25, 18], far, 'g');
    stamp(leapBody(samurai), 5, 12);
    limb([9, 24], hind[1]);
    if (samurai) stamp(katana(14), 1, 6);
    stamp(blink ? TURNED_HEAD.map((row, j) => TURNED_BLINK[j - 7] ?? row) : TURNED_HEAD, 16, 1);
    // With her eyes closed the mask goes over their lower edge too.
    if (samurai) stamp(blink ? TURNED_HELMET.map((row) => row.replace(/RY+(?=R)/g, (gold) => 'R'.repeat(gold.length))) : TURNED_HELMET, 12, 1);
    else stamp(WHISKERS, 14, 11);
    limb([23, 21], near);
    if (samurai) stamp(SHOULDER, 20, 17);
    for (const [x, y] of leap) stamp(['PP', 'PP'], x, y);
  } else if (ball) {
    if (wing) stamp(WING_FOLD, 4, 6);
    stamp(BALL, 9, 4);
    drawHead(13, 6);
  } else if (lying) {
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
  const sat = (head: number, paw: string[], at: [number, number], more: Pose = {}) => draw({ sit: { paw, at }, head, ...more });
  // The Lavado: sits down, licks a paw, rubs it over her face. 18 frames at 6 a second: 3 s.
  const lick = [sat(-1, LICK_PAW, [31, 17], { blink: true }), sat(0, LICK_PAW, [31, 17], { blink: true, tongue: true })];
  const rub = ([[33, 10], [32, 8], [33, 10], [34, 13]] as [number, number][]).map((at, i) =>
    sat(i === 1 ? -2 : -1, RUB_PAW, at, { blink: true }),
  );
  const down = draw({ crouch: 3, sway: 2 });
  const wash = [down, ...lick, ...lick, ...lick, ...rub, ...rub, ...lick, down];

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
    wash: { rate: 6, frames: wash },
    // For the Inicio, where she stays sat: the rest between two Lavados, and a Lavado without getting up. Its first
    // frame is her sitting down, which only the first one plays.
    sit: { rate: 1, frames: [sat(0, [], [0, 0])] },
    'wash-sat': { rate: 6, repeat: 0, frames: wash.slice(0, -1) },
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

// The poses of the Shows. Never Pompuda: nothing hurts her in one.
function showPoses(alas: boolean): Record<string, Anim> {
  const draw = (pose: Pose) => frame({ wing: alas ? 'rest' : undefined, ...pose });
  const stand: [Point, Point] = [[17, 29], [26, 29]];
  const cool = (arms: [Point, Point], feet = stand, more: Pose = {}) => draw({ shades: true, up: { arms, feet }, ...more });
  const plain = (arms: [Point, Point], feet = stand, more: Pose = {}) => draw({ up: { arms, feet }, ...more });

  return {
    // The baile. Swaying to the beat, snapping one paw and then the other.
    groove: {
      rate: 7.4,
      frames: [
        cool([[9, 22], [34, 15]], stand, { sway: -2 }),
        cool([[10, 24], [33, 18]], stand, { body: 1, sway: -1 }),
        cool([[9, 15], [34, 22]], stand, { sway: 2 }),
        cool([[10, 18], [33, 24]], stand, { body: 1, sway: 1 }),
      ],
    },
    // A flat foot glides back while the other one waits on its toes.
    moonwalk: {
      rate: 10,
      frames: Array.from({ length: 8 }, (_, i) => {
        const glide = Math.round(4 - (i % 4) * 2.5);
        const flat: Point = [21 + glide, 29];
        const toes: Point = [21 - glide, 27];
        const swing = i % 4 < 2 ? 0 : 2;
        return cool([[11, 25 - swing], [32, 23 + swing]], i < 4 ? [flat, toes] : [toes, flat], { head: i % 4 === 1 ? 1 : 0, sway: [2, 1, -1, -2][i % 4] });
      }),
    },
    // Pointing at the sky and at the floor, one side and the other.
    point: {
      rate: 3.7,
      frames: [
        cool([[11, 26], [36, 7]], [[15, 29], [28, 29]], { sway: -3 }),
        cool([[7, 7], [32, 26]], [[15, 29], [28, 29]], { sway: 2 }),
      ],
    },
    // A paw on her hip and the other leg kicking.
    kick: { rate: 1, frames: [cool([[11, 23], [35, 13]], [[17, 29], [36, 25]], { sway: 2 })] },
    // On the tips of her toes, one paw at the Lentes and the other one down.
    tiptoe: { rate: 1, frames: [cool([[11, 27], [32, 10]], [[20, 29], [23, 29]], { body: -1, sway: -2 })] },
    'star-shades': { rate: 1, frames: [cool([[6, 9], [37, 9]], [[10, 28], [33, 28]], { sway: 3 })] },

    // The parkour.
    drink: { rate: 3, frames: [plain([[20, 21], [27, 21]]), plain([[20, 21], [27, 21]], stand, { blink: true, sway: 1 })] },
    // A gallop: stretched out, then gathered.
    run: {
      rate: 16,
      frames: [
        draw({ legs: [[-5, 1], [5, 2], [-5, 0], [5, 2]], body: -1, sway: -3 }),
        draw({ legs: [[-2, 0], [1, 0], [-3, 2], [1, 0]], sway: -2 }),
        draw({ legs: [[5, 0], [-5, 1], [5, 1], [-5, 0]], body: 1, sway: -1 }),
        draw({ legs: [[2, 2], [-2, 0], [2, 0], [-2, 2]], sway: -2 }),
      ],
    },
    ball: { rate: 1, frames: [draw({ ball: true, blink: true })] },
    // Holding on to a wall ahead of her.
    wall: { rate: 1, frames: [plain([[35, 12], [36, 20]], [[33, 24], [34, 29]], { sway: 3 })] },
    star: { rate: 1, frames: [plain([[6, 9], [37, 9]], [[10, 28], [33, 28]], { sway: 3 })] },

    // The burbujas: in the air, both paws apart and then together on the bubble ahead of her.
    // shows/burbujas.ts takes her to where they close on it (PAWS).
    'squash-open': { rate: 1, frames: [draw({ leap: [[39, 5], [38, 27]] })] },
    'squash-shut': { rate: 1, frames: [draw({ leap: [[39, 14], [39, 20]], sway: 2 })] },

    // Dressed as a samurai: ready, across the screen with her claws out, and still after the cut.
    samurai: { rate: 1, frames: [draw({ samurai: true, up: { arms: [[8, 25], [35, 25]], feet: [[14, 29], [29, 29]] } })] },
    'samurai-leap': { rate: 1, frames: [draw({ samurai: true, leap: [[40, 14], [39, 24]] })] },
    'samurai-still': { rate: 1, frames: [draw({ samurai: true, blink: true, leap: [[30, 29], [39, 28]], hind: [[14, 29], [5, 29]], sway: -2 })] },

    // The rayo, the Báculo always in the paw ahead of her: beside her, up high, and aiming with her feet
    // apart. shows/rayo.ts holds it where that paw ends (PAWS).
    mage: { rate: 3, frames: [0, 1, 0, -1].map((sway, i) => plain([[10, 24], [34, 20]], stand, { sway, blink: i === 3 })) },
    'mage-up': { rate: 8, frames: [0, 1].map((i) => plain([[8, 15 + i], [35, 8]], [[14, 29], [29, 29]], { sway: 2 - i * 3 })) },
    'mage-aim': { rate: 12, frames: [0, 1].map((i) => plain([[9, 23 + i], [37, 16]], [[11, 29], [30, 29]], { sway: 3 - i * 2 })) },
  };
}

export const PANDA_SHOW: Record<string, Anim> = Object.fromEntries(
  [false, true].flatMap((alas) => Object.entries(showPoses(alas)).map(([name, anim]) => [`panda-${name}${alas ? '-alas' : ''}`, anim])),
);

// The three scratches of a Golpe de gatito, 14x20.
export const CLAWS = Array.from({ length: 20 }, (_, y) =>
  Array.from({ length: 14 }, (_, x) => {
    const d = y - Math.round((x * 8) / 13);
    return d === 0 || d === 6 || d === 12 ? 'W' : d === 1 || d === 7 || d === 13 ? 'g' : '.';
  }).join(''),
);
