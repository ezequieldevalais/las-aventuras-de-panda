// The Churro: a generic sachet with orange cream, glowing. No Phaser here.
export const PALETTE: Record<string, number> = {
  K: 0x1c1c22,
  W: 0xf4f1ea,
  g: 0xc9c9d6,
  O: 0xf28c28,
  o: 0xffb866,
  Y: 0xffe46b, // glow
};

const SACHET = [
  '......oo..',
  '....ooOOO.',
  '..ooOOOOO.',
  '.oOOOOOO..',
  '.oOOOOOOO.',
  '..OOOOOO..',
  '.KKKOOKKK.',
  'KWWWWWWWgK',
  'KWWWWWWWgK',
  'KWWWWWWWgK',
  'KWWWWWWWgK',
  'KWWWWWWWgK',
  'KWWWWWWWgK',
  'KOOOOOOOOK',
  'KOooOOOOOK',
  'KOoOOOOOOK',
  'KOoOOOOOOK',
  'KOOOOOOOOK',
  'KOOOOOOOOK',
  'KOOOOOOOOK',
  'KWWWWWWWgK',
  'KWWWWWWWgK',
  'KWWWWWWWgK',
  'KgWWWWWWgK',
  '.KKKKKKKK.',
];

// Where each sparkle is, centred on its middle pixel.
const SPARKLES = [[2, 7], [17, 4], [18, 22], [2, 26]];

// 21x31; the halo pulses and the sparkles take turns.
export const GLOW = [0, 1, 2, 3].map((step) =>
  Array.from({ length: 31 }, (_, y) =>
    Array.from({ length: 21 }, (_, x) => {
      const c = SACHET[y - 3]?.[x - 5] ?? '.';
      if (c !== '.') return c;
      const reach = step % 2 ? 2 : 1;
      const halo = [-reach, 0, reach].some((dy) =>
        [-reach, 0, reach].some((dx) => (SACHET[y - 3 + dy]?.[x - 5 + dx] ?? '.') !== '.'),
      );
      const sparkle = SPARKLES.some(([sx, sy], i) => {
        const size = (i + step) % 4 < 2 ? 2 : 0;
        return (x === sx && Math.abs(y - sy) <= size) || (y === sy && Math.abs(x - sx) <= size);
      });
      // The halo is dithered so the forest shows through.
      return sparkle || (halo && (x + y) % 2 === 0) ? 'Y' : '.';
    }).join(''),
  ),
);
