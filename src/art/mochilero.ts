// The Mochilero, facing right, and what flies out of his mochila. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = {
  K: 0x14141a, // outline and eyes
  H: 0x5a3a20, // hair and beard
  S: 0xe8b48c, // skin
  C: 0x2f8f6b, // jacket
  c: 0x226b50, // jacket in shadow
  P: 0x6a5a44, // trousers
  Z: 0x3a2c22, // boots
  R: 0xd9662b, // mochila
  r: 0xa84a1c, // mochila in shadow
  M: 0x4a6ea8, // mat rolled on top
  G: 0xc8ccd4, // steel
  W: 0xf4f4ee, // sole
};

const rect = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const oval = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

// The mochila with its top left at 0, 0: 17 wide, 32 high.
const mochila = (x: number, y: number) => {
  if (rect(x, y, 0, 0, 16, 6)) return 'M';
  if (!rect(x, y, 1, 7, 15, 31) || (y > 29 && (x < 3 || x > 13))) return '.';
  // Its pocket and a strap.
  if (rect(x, y, 3, 19, 12, 28)) return y === 19 ? 'K' : 'r';
  return x === 8 ? 'r' : 'R';
};

// 40x56, feet on the bottom row; `stride` opens the legs.
const figure = (stride: number, conMochila: boolean) =>
  outlined(40, 56, (x, y) => {
    if (x === 27 && y === 9) return 'K';
    // Cap of hair, face and beard.
    if (oval(x, y, 23, 10, 7, 8)) return y < 6 || x < 19 ? 'H' : y > 12 ? 'H' : 'S';
    // The arm swings.
    if (rect(x, y, 22 + stride, 22, 25 + stride, 34)) return y > 31 ? 'S' : 'c';
    const bulto = conMochila ? mochila(x - 2, y - 13) : '.';
    if (bulto !== '.') return bulto;
    if (rect(x, y, 17, 18, 29, 37)) return x < 20 ? 'c' : 'C';
    for (const leg of [18 - stride, 24 + stride]) {
      if (rect(x, y, leg, 38, leg + 4, 50)) return 'P';
      if (rect(x, y, leg, 51, leg + 6, 54)) return 'Z';
    }
    return '.';
  });

export const ANDA = [figure(0, true), figure(3, true)];
export const SIN_MOCHILA = [figure(2, false)];
export const MOCHILA = [outlined(19, 34, (x, y) => mochila(x - 1, y - 1))];
export const TERMO = [outlined(9, 17, (x, y) => (rect(x, y, 2, 1, 6, 4) ? 'K' : rect(x, y, 1, 4, 7, 15) ? (x < 3 ? 'W' : 'G') : '.'))];
export const ZAPATILLA = [
  outlined(14, 9, (x, y) => (rect(x, y, 1, 6, 12, 7) ? 'W' : rect(x, y, 1, 1, 5, 5) || rect(x, y, 6, 3, 12, 5) ? 'R' : '.')),
];
