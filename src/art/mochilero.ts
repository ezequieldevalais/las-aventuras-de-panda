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
  W: 0xf4f4ee, // sole, and the middle of the explosion
  Y: 0xf2c53d, // bastones and fire
  h: 0x6e6a70, // smoke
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

// How far he crouches under his raised bastones.
const AGACHADO = 6;

// The bastones raised over his head: one across, or two crossed.
const alzados = (x: number, y: number, bastones: number) => {
  if (x < 2 || x > 37) return '.';
  if (bastones === 1) return y === 5 || y === 6 ? (x < 5 || x > 34 ? 'K' : 'Y') : '.';
  const sube = Math.round(((x - 2) * 9) / 35);
  if (![sube, sube + 1, 9 - sube, 10 - sube].includes(y)) return '.';
  // Their tips, up.
  return y < 3 ? 'K' : 'Y';
};

// Resting on the ground, a hand on each; the second one goes with the other leg.
const apoyados = (x: number, y: number, bastones: number, stride: number) => {
  for (const left of [32 + stride, ...(bastones > 1 ? [37 - 2 * stride] : [])]) {
    if (rect(x, y, left - 1, 29, left + 1, 31)) return 'S';
    if (rect(x, y, left, 27, left + 1, 55)) return y < 33 ? 'H' : y > 52 ? 'K' : 'Y';
  }
  return '.';
};

type Pose = { mochila: boolean; bastones: number; tapado: boolean };

// 40x56, feet on the bottom row; `stride` opens the legs.
const figure = (stride: number, { mochila: conMochila, bastones, tapado }: Pose) =>
  outlined(40, 56, (x, y) => {
    const baston = tapado ? alzados(x, y, bastones) : apoyados(x, y, bastones, stride);
    // A hand at each end of what is over his head.
    const mano = bastones > 1 ? 7 : 4;
    if (tapado && (rect(x, y, 7, mano, 10, mano + 3) || rect(x, y, 31, mano, 34, mano + 3))) return 'S';
    if (baston !== '.') return baston;
    // His body, lower when he covers himself.
    const b = tapado ? y - AGACHADO : y;
    if (tapado && (rect(x, y, 8, 8, 10, 27) || rect(x, y, 31, 8, 33, 27) || rect(x, y, 28, 25, 33, 28) || (!conMochila && rect(x, y, 8, 25, 18, 28)))) return 'c';
    if (x === 27 && b === 9) return 'K';
    // Cap of hair, face and beard.
    if (oval(x, b, 23, 10, 7, 8)) return b < 6 || x < 19 ? 'H' : b > 12 ? 'H' : 'S';
    // The arm reaches for the bastón, and swings with it.
    if (!tapado && (rect(x, y, 22 + stride, 22, 25 + stride, 31) || rect(x, y, 22 + stride, 29, 30 + stride, 31))) return 'c';
    const bulto = conMochila ? mochila(x - 2, b - 13) : '.';
    if (bulto !== '.') return bulto;
    if (rect(x, b, 17, 18, 29, 37)) return x < 20 ? 'c' : 'C';
    for (const leg of [18 - stride, 24 + stride]) {
      if (b > 37 && rect(x, y, leg, 38, leg + 4, 50)) return 'P';
      if (rect(x, y, leg, 51, leg + 6, 54)) return 'Z';
    }
    return '.';
  });

export const anda = (pose: Pose) => [figure(0, pose), figure(3, pose)];
export const MOCHILA = [outlined(19, 34, (x, y) => mochila(x - 1, y - 1))];
export const TERMO = [outlined(9, 17, (x, y) => (rect(x, y, 2, 1, 6, 4) ? 'K' : rect(x, y, 1, 4, 7, 15) ? (x < 3 ? 'W' : 'G') : '.'))];
export const ZAPATILLA = [
  outlined(14, 9, (x, y) => (rect(x, y, 1, 6, 12, 7) ? 'W' : rect(x, y, 1, 1, 5, 5) || rect(x, y, 6, 3, 12, 5) ? 'R' : '.')),
];

// What is left of the mochila.
export const TROZO = [outlined(11, 10, (x, y) => (oval(x, y, 5, 4.5, 4 + ((x * y) % 3) / 2, 3.5) ? (x + y > 10 ? 'r' : 'R') : '.'))];
export const COLCHONETA = [outlined(12, 8, (x, y) => (rect(x, y, 1, 1, 10, 6) && x + y > 3 ? (x > 7 ? 'K' : 'M') : '.'))];

// It blows up, frame by frame: a flash, a ball of fire, and the smoke that opens and breaks up.
export const EXPLOSION = [
  { r: 9, fuego: 1, hueco: 0 },
  { r: 19, fuego: 1, hueco: 0 },
  { r: 24, fuego: 0.75, hueco: 0 },
  { r: 27, fuego: 0.35, hueco: 0.3 },
  { r: 28, fuego: 0, hueco: 0.68 },
].map(({ r, fuego, hueco }) =>
  outlined(64, 64, (x, y) => {
    const a = Math.atan2(y - 31.5, x - 31.5);
    // Its edge, with spikes: 0 in the middle, 1 at the rim.
    const d = Math.hypot(x - 31.5, y - 31.5) / (r * (1 + 0.13 * Math.sin(a * 9 + r)));
    if (d > 1 || d < hueco || (hueco > 0.5 && Math.sin(a * 5) > 0.45)) return '.';
    if (d > fuego) return d > 0.85 ? 'h' : 'G';
    return d < fuego * 0.4 ? 'W' : d < fuego * 0.7 ? 'Y' : 'R';
  }),
);
