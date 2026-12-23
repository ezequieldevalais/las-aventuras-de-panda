// The Perro, facing left: 48x36 grids, feet on the bottom row. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = {
  K: 0x14141a, // outline and eyes
  C: 0xd99a55, // coat
  c: 0xa96d38, // ears, back and far legs
  W: 0xf6e7c8, // muzzle and belly
  N: 0x33262a, // nose
  R: 0xe8504f, // collar
  L: 0xf27a93, // tongue
  Y: 0xffe45e, // stars and ondas
};

type Point = [number, number];
const box = (x: number, y: number, left: number, top: number, width: number, height: number) =>
  x >= left && x < left + width && y >= top && y < top + height;
const oval = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

type Pose = {
  // The middle of his head and of each end of the body.
  cabeza: Point;
  pecho: Point;
  anca: Point;
  // The feet, far ones first: where each touches down.
  patas: [number, number, number, number];
  boca?: 'abierta' | 'lengua';
  // Where the stars are around his head, if he is dizzy.
  estrellas?: Point[];
};

// A leg 4 wide from `top` down to the floor at `pie`.
const pata = (x: number, y: number, [cx, cy]: Point, pie: number) => {
  const t = (y - cy) / (33 - cy);
  return t >= 0 && y < 35 && Math.abs(x - (cx + (pie - cx) * Math.min(1, t))) <= (y > 31 ? 3 : 2);
};

const frame = ({ cabeza: [hx, hy], pecho, anca, patas, boca, estrellas = [] }: Pose) =>
  outlined(48, 36, (x, y) => {
    if (estrellas.some(([sx, sy]) => (x === sx && Math.abs(y - sy) <= 2) || (y === sy && Math.abs(x - sx) <= 2))) return 'Y';
    // Muzzle and nose.
    if (box(x, y, hx - 13, hy - 1, 3, 3)) return 'N';
    if (boca && box(x, y, hx - 11, hy + 5, 8, boca === 'abierta' ? 3 : 1)) return 'N';
    if (boca && box(x, y, hx - 9, hy + 6, 3, boca === 'lengua' ? 6 : 2)) return 'L';
    if (oval(x, y, hx - 7, hy + 2, 6, 4)) return 'W';
    // A floppy ear over the head.
    if (oval(x, y, hx + 4, hy - 1, 3, 7)) return 'c';
    if (oval(x, y, hx, hy, 8, 8)) {
      if (estrellas.length && box(x, y, hx - 5, hy - 4, 3, 3)) return (x - hx + 5) === (y - hy + 4) || (x - hx + 5) === 2 - (y - hy + 4) ? 'K' : 'C';
      if (!estrellas.length && box(x, y, hx - 4, hy - 4, 2, 3)) return 'K';
      return 'C';
    }
    // Near legs over the body, far ones behind it.
    const cadera: Point = [anca[0], anca[1] + 3];
    const hombro: Point = [pecho[0], pecho[1] + 3];
    if (pata(x, y, hombro, patas[2]) || pata(x, y, cadera, patas[3])) return y > 31 ? 'W' : 'C';
    // The collar, between head and chest.
    if (oval(x, y, hx + 4, hy + 7, 5, 2)) return 'R';
    // The body: the chest, the haunch and what joins them.
    const k = Math.max(0, Math.min(1, (x - pecho[0]) / (anca[0] - pecho[0])));
    const lomo = pecho[1] + (anca[1] - pecho[1]) * k;
    if (oval(x, y, pecho[0], pecho[1], 8, 9) || oval(x, y, anca[0], anca[1], 8, 8) || (x >= pecho[0] && x <= anca[0] && Math.abs(y - lomo) <= 7)) {
      return y > lomo + 3 ? 'W' : y < lomo - 4 ? 'c' : 'C';
    }
    if (pata(x, y, hombro, patas[0]) || pata(x, y, cadera, patas[1])) return 'c';
    // The tail, up from the haunch.
    if (Math.abs(x - anca[0] - 6 - (anca[1] - y) * 0.35) <= 1.5 && y <= anca[1] && y > anca[1] - 14) return 'C';
    return '.';
  });

const PARADO = { cabeza: [13, 12] as Point, pecho: [19, 21] as Point, anca: [34, 22] as Point };

export const CORRE = [
  frame({ ...PARADO, patas: [12, 42, 16, 38] }),
  frame({ ...PARADO, patas: [23, 31, 19, 34], boca: 'lengua' }),
];
// The warning: head low and haunch up, ready to go.
export const AGACHADO = [frame({ cabeza: [13, 21], pecho: [20, 26], anca: [34, 19], patas: [11, 39, 15, 36], boca: 'abierta' })];
export const MAREADO = [
  [[6, 8], [23, 5]],
  [[10, 4], [19, 9]],
].map((estrellas) => frame({ cabeza: [14, 18], pecho: [20, 27], anca: [34, 27], patas: [8, 40, 14, 35], boca: 'lengua', estrellas: estrellas as Point[] }));
// Sitting, he takes a breath and lets it out.
const SENTADO = { pecho: [21, 21] as Point, anca: [32, 26] as Point, patas: [18, 36, 22, 31] as Pose['patas'] };
export const TOMA = [frame({ ...SENTADO, cabeza: [18, 10] })];
export const LADRA = [frame({ ...SENTADO, cabeza: [14, 11], boca: 'abierta' })];
export const JADEA = [11, 13].map((y) => frame({ ...SENTADO, cabeza: [14, y], boca: 'lengua' }));

// The onda of a bark, going left: 10x20.
export const ONDA = [0, 1].map((n) =>
  outlined(10, 20, (x, y) => {
    for (const [left, r] of [[1 + n, 8], [6 - n, 6]]) if (Math.abs(x - left - (((y - 9.5) / r) ** 2) * 3) < 1 && Math.abs(y - 9.5) <= r) return 'Y';
    return '.';
  }),
);
