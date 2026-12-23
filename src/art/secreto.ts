import { outlined } from './outline';

// The objects of the Secretos and of their Shows. No Phaser here.
export const PALETTE: Record<string, number> = {
  K: 0x1c1c22,
  W: 0xffffff,
  s: 0xe0404a, // frame of the Lentes
  G: 0x4f8a3c, // yerba
  M: 0x8a5a36, // gourd
  m: 0x5e3c24,
  S: 0xc9c9d6, // bombilla
  V: 0x6b3d8f, // wizard's hat
  v: 0x4b2a63,
  Y: 0xf2c53d,
  R: 0xff7a9a, // orb of the Báculo
  r: 0xff3b6b,
  B: 0x9fe8ff, // soap bubble, and the Burbujero's bottle
  b: 0x3f9fd0,
  c: 0xbfeaff, // inside of a soap bubble
  C: 0x9fe8ff, // and close to its edge
};

// The see-through colours: how much each one covers.
export const ALPHA: Record<string, number> = { c: 0.16, C: 0.4 };

// The Burbujero: a bottle of soap with its wand standing in it.
export const BURBUJERO = [
  '...KKKK...',
  '..KBBBBK..',
  '..KB..BK..',
  '..KB..BK..',
  '..KBBBBK..',
  '...KBBK...',
  '....KK....',
  '.KKKYYKKK.',
  '.KYYYYYYK.',
  '.KBBBBBBK.',
  '.KBWBBBbK.',
  '.KBWBBBbK.',
  '.KBBBBbbK.',
  '.KBBBbbbK.',
  '..KKKKKK..',
];

// One soap bubble, lit from the upper left: a thin edge, a crescent and a small glint.
export const BURBUJA = Array.from({ length: 22 }, (_, y) =>
  Array.from({ length: 22 }, (_, x) => {
    const [dx, dy] = [x - 10.5, y - 10.5];
    const d = Math.hypot(dx, dy);
    if (d > 10.8) return '.';
    if (d > 9.8) return dx + dy < -7 ? 'W' : 'B';
    // The crescent: inside one circle and out of another one moved away from the light.
    if (d < 8.4 && Math.hypot(dx - 1.8, dy - 1.8) > 8.2) return 'W';
    if (Math.abs(x - 15) + Math.abs(y - 15) < 2) return 'W';
    return d > 8.4 || Math.hypot(dx + 2, dy + 2) > 9.4 ? 'C' : 'c';
  }).join(''),
);

// Cut in two, the cut wavy and white: each half in its place, to be pulled apart.
export const BURBUJA_PARTIDA = [1, -1].map((side) =>
  BURBUJA.map((row, y) =>
    [...row]
      .map((c, x) => {
        const from = (y - x + (Math.floor((x + y) / 4) % 2)) * side - (side < 0 ? 0 : 1);
        return c === '.' || from < 0 ? '.' : from < 2 ? 'W' : c;
      })
      .join(''),
  ),
);

// One paw's slash across the screen: the three scratches of a Golpe de gatito, giant.
export const GARRA = Array.from({ length: 110 }, (_, y) =>
  Array.from({ length: 110 }, (_, x) => {
    for (const lane of [-19, 0, 19]) {
      // Along the scratch, from 0 to 1, and across it. Pointed at both ends.
      const t = (x + y - 6) / 206;
      const off = Math.abs(x - y - lane) / 1.41;
      const half = t > 0 && t < 1 ? 4 * Math.sin(Math.PI * t) ** 0.7 : 0;
      if (off < half - 1.6) return 'W';
      if (off < half) return 'B';
    }
    return '.';
  }).join(''),
);

export const LENTES = [
  'ssssssssssssssss',
  'sKWKKKsKKsKWKKKs',
  'sKKKKKs..sKKKKKs',
  '.sKKKs....sKKKs.',
  '..sss......sss..',
];

export const MATE = [
  '.........SS.',
  '........SS..',
  '.......SS...',
  '......SS....',
  '..KKKKSKKK..',
  '.KSSSSSSSSK.',
  '.KGGGSGGGGK.',
  '..KMMMMMMK..',
  '.KMWMMMMMmK.',
  'KMWMMMMMMMmK',
  'KMMMMMMMMMmK',
  'KMMMMMMMMmmK',
  '.KMMMMMMmmK.',
  '..KmmmmmmK..',
  '...KKKKKK...',
];

// The Báculo, a wizard's staff: an orb held by golden claws.
export const BACULO = [
  '...KKKKK...',
  '..KRRRRrK..',
  '.KRWWRRRrK.',
  '.KRWRRRRrK.',
  'YKRRRRRRrKY',
  'YKRRRRRrrKY',
  'YYKrRRrrKYY',
  '.YYKKKKKYY.',
  '..YYYYYYY..',
  '...KYYYK...',
  '....KYK....',
  ...Array.from({ length: 21 }, (_, y) => (y === 9 || y === 13 ? '...KYYYK...' : y > 9 && y < 13 ? '...KmmmK...' : y % 7 === 3 ? '...KMmK....' : '....KMmK...')),
  '....KKKK...',
];

// The wizard's hat, its tip bent backwards.
export const GORRO = [
  '...KKKK...............',
  '..KVVVVKK.............',
  '..KVKKVVVKK...........',
  '...K..KVVVVK..........',
  '.......KVVVVK.........',
  '.......KVVVVVK........',
  '......KVVVYVVK........',
  '......KVVYYYVVK.......',
  '......KVVVYVVvK.......',
  '.....KVVVVVVVVvK......',
  '.....KVVVVVVVYvK......',
  '....KVVVVVVVVVVvK.....',
  '....KYYYYYYYYYYYYK....',
  '.KKKKYYYYYYYYYYYYKKKK.',
  'KVVVVVVVVVVVVVVVVVVvvK',
  '.KKKvvvvvvvvvvvvvvKKK.',
  '....KKKKKKKKKKKKKK....',
];

// White, to be tinted.
export const ESTRELLA = ['...W...', '...W...', '..WWW..', 'WWWWWWW', '..WWW..', '...W...', '...W...'];
export const NOTA = ['...WWWWW', '...WWWWW', '...W...W', '...W...W', '...W...W', '.WWW.WWW', 'WWWWWWWW', '.WW..WW.'];

// The mirror ball, turning.
export const BOLA = [0, 1, 2].map((turn) =>
  outlined(26, 26, (x, y) => {
    const [dx, dy] = [x - 12.5, y - 12.5];
    if (Math.hypot(dx, dy) > 11.5) return '.';
    if (y % 4 === 0 || (x + turn) % 4 === 0) return 'K';
    return ['S', 'W', 'S', 'R', 'S', 'Y'][(Math.floor((x + turn) / 4) + Math.floor(y / 4) * 2) % 6];
  }),
);
