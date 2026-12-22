// A big man in a musculosa pushing his mower, facing right: 32x36 grids, feet on the bottom row. No Phaser here.
import { outlined } from './outline';
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22, // outline
  S: 0xd99a72, // skin
  h: 0x4a2f1e, // hair and moustache
  W: 0xf4f4f4, // musculosa
  J: 0x3f5f8f, // jeans
  R: 0xc8383f, // mower
  M: 0x9a9aa8, // handle and hubs
  G: 0x4d9157, // cut grass
};

// Head, broad shoulders and arms down to the handle.
const MAN = [
  '.....hhhhh......',
  '....hhhhhhh.....',
  '....hSSSSSS.....',
  '....hSSSSKS.....',
  '....SSSSSSSS....',
  '....SSSShhhhh...',
  '.....SSSSSS.....',
  '......SSSS......',
  '...WWSSSSSWW....',
  '.SSWWWSSSWWWSS..',
  'SSSWWWWWWWWWSSS.',
  'SSSWWWWWWWWWSSS.',
  'SSSWWWWWWWWWSSS.',
  '.SSWWWWWWWW.SSS.',
  '.SSWWWWWWWW..SSS',
  '..SSWWWWWWW..SSS',
  '...WWWWWWW....SS',
  '...WWWWWWW......',
  '...WWWWWWW......',
  '...JJJJJJJ......',
  '...JJJJJJJ......',
];

const inBox = (x: number, y: number, left: number, top: number, width: number, height: number) =>
  x >= left && x < left + width && y >= top && y < top + height;

function frame(step: number) {
  const mower = outlined(32, 36, (x, y) => {
    for (const wheel of [18, 28]) {
      const r = Math.abs(x - wheel) + Math.abs(y - 32);
      // The hubs turn.
      if (r <= 3) return x === wheel + step && y === 32 ? 'M' : 'K';
    }
    if (inBox(x, y, 16, 26, 15, 6)) return 'R';
    if (inBox(x, y, 20, 22, 7, 4)) return 'M';
    // The handle, up to his hands.
    if (x >= 15 && x <= 18 && y === x + 4) return 'M';
    // Grass flying out in front.
    return x === 31 && y > 28 && y % 3 === step ? 'G' : '.';
  });
  const legs = outlined(16, 15, (x, y) => {
    // Shoes, toes forward.
    const shoe = y >= 12;
    const stride = step * Math.floor(y / 5);
    const leg = (left: number) => inBox(x, y, left, 0, shoe ? 5 : 4, 14);
    return leg(3 - stride) || leg(9 + stride) ? (shoe ? 'h' : 'J') : '.';
  });
  const man = outlined(18, 23, (x, y) => MAN[y - 1]?.[x - 1] ?? '.');
  return stamp(32, 36, [
    [legs, 0, 21],
    [man, 0, 0],
    [mower, 0, 0],
  ]);
}

export const MOW = [0, 1].map(frame);
