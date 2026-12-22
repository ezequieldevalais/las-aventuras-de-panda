// A man in a musculosa pushing his mower, facing right: 32x30 grids, feet on the bottom row. No Phaser here.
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

const MAN = [
  '...hhhh...',
  '..hhhhhh..',
  '..hSSSSS..',
  '..SSSKSS..',
  '..SSShhhS.',
  '...SSSS...',
  '..WSSSW...',
  '.WWWSWWW..',
  'SWWWWWWW..',
  'SSWWWWWSS.',
  '.SWWWWWSSS',
  '..WWWWW.SS',
  '..WWWWW...',
  '..JJJJJ...',
];

const inBox = (x: number, y: number, left: number, top: number, width: number, height: number) =>
  x >= left && x < left + width && y >= top && y < top + height;

function frame(step: number) {
  const mower = outlined(32, 30, (x, y) => {
    for (const wheel of [18, 28]) {
      const r = Math.abs(x - wheel) + Math.abs(y - 26);
      // The hubs turn.
      if (r <= 3) return x === wheel + step && y === 26 ? 'M' : 'K';
    }
    if (inBox(x, y, 16, 20, 15, 6)) return 'R';
    if (inBox(x, y, 20, 16, 7, 4)) return 'M';
    // The handle, up to his hands.
    if (x >= 11 && x <= 18 && y === x + 4) return 'M';
    // Grass flying out in front.
    return x === 31 && y % 3 === step ? 'G' : '.';
  });
  const legs = outlined(12, 9, (x, y) => (inBox(x, y, 3 - step * Math.floor(y / 3), 0, 3, 8) || inBox(x, y, 6 + step * Math.floor(y / 3), 0, 3, 8) ? 'J' : '.'));
  return stamp(32, 30, [
    [legs, 0, 21],
    [MAN, 2, 8],
    [mower, 0, 0],
  ]);
}

export const MOW = [0, 1].map(frame);
