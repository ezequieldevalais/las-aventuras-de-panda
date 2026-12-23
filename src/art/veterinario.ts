// The Veterinario, facing left: 52x60 grids, feet on the bottom row. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = {
  K: 0x14141a, // outline and eyes
  H: 0x55555f, // hair and moustache
  S: 0xf1c7a0, // skin
  W: 0xf4f4f4, // coat
  w: 0xc4ccd8, // coat in shadow
  G: 0x3f9a8a, // scrubs and gloves
  J: 0x2f3b52, // trousers
  Z: 0x6b3f22, // shoes and pole
  M: 0xb8b8c4, // hoop and needle
  m: 0x8a8a9a, // mesh
  V: 0x9be05a, // vacuna
  R: 0xd8342c, // cuernitos
};

type Point = [number, number];
const box = (x: number, y: number, left: number, top: number, width: number, height: number) =>
  x >= left && x < left + width && y >= top && y < top + height;
const oval = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
// Within `r` of the segment from a to b.
const line = (x: number, y: number, [ax, ay]: Point, [bx, by]: Point, r = 1) => {
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) <= r;
};

type Pose = {
  // The middle of the hoop; without it, he holds the jeringa.
  red?: Point;
  // Beaten: no jeringa either, but the last vacuna stuck in his belly; and then crosses for eyes.
  clavada?: boolean;
  cruces?: boolean;
  // Where his hands are.
  mano: Point;
  // How far apart his feet are, and how low he bends.
  paso: number;
  bajo: number;
};

const frame = ({ red, clavada, cruces, mano, paso, bajo }: Pose) =>
  outlined(52, 60, (x, fila) => {
    // Four rows over his head, for the cuernitos.
    const y = fila - 4;
    const hy = y - bajo;
    // The cuernitos, in front of everything: wide at the head, and out to a point.
    for (const [base, side] of [[26, -1], [36, 1]] as const) {
      const alto = 5 - hy;
      if (alto >= 0 && alto <= 7 && Math.abs(x - base - (side * alto) / 3) <= 2 - alto / 4) return 'R';
    }
    if (clavada) {
      if (box(x, y, 17, 37, 6, 1)) return 'M';
      if (box(x, y, 9, 35, 8, 5)) return x < 11 ? 'W' : 'V';
      if (box(x, y, 6, 37, 3, 1) || box(x, y, 5, 35, 1, 5)) return 'M';
    } else if (red) {
      const [cx, cy] = red;
      if (oval(x, y, cx, cy, 9, 9)) {
        if (!oval(x, y, cx, cy, 7, 7)) return 'M';
        if ((x + y) % 4 === 0 || (x - y + 56) % 4 === 0) return 'm';
      }
    } else {
      // The jeringa, up in his hand.
      const [mx, my] = mano;
      if (box(x, y, mx - 2, my - 11, 5, 9)) return y > my - 9 ? 'V' : 'M';
      if (box(x, y, mx, my - 16, 1, 5)) return 'M';
    }
    if (box(x, y, mano[0] - 2, mano[1] - 2, 5, 5)) return 'G';
    // The arm, from the shoulder.
    if (line(x, y, [28, 23 + bajo], mano, 2.5)) return 'w';
    if (red) {
      // The pole, from behind his hands to the hoop.
      const d = Math.hypot(red[0] - mano[0], red[1] - mano[1]);
      const at = (k: number): Point => [mano[0] + ((red[0] - mano[0]) * k) / d, mano[1] + ((red[1] - mano[1]) * k) / d];
      if (line(x, y, at(-6), at(d - 8))) return 'Z';
    }
    // Head: bald on top, grey on the sides, glasses and moustache.
    if (cruces && (box(x, hy, 22, 6, 7, 7) || box(x, hy, 30, 6, 7, 7))) {
      return Math.abs(x - (x < 30 ? 25 : 33)) === Math.abs(hy - 9) ? 'K' : 'W';
    }
    if (oval(x, hy, 31, 11, 8, 8.5)) {
      if (box(x, hy, 24, 9, 4, 3) || box(x, hy, 30, 9, 4, 3)) return x === 25 || x === 31 ? (hy === 10 ? 'K' : 'W') : 'K';
      if (box(x, hy, 23, 14, 10, 2)) return 'H';
      if (x > 34 || (hy < 6 && x > 31)) return 'H';
      return 'S';
    }
    if (box(x, hy, 21, 11, 3, 3)) return 'S';
    // A wide coat open over the scrubs.
    if (box(x, hy, 23, 19, 18, 23) || box(x, hy, 21, 34, 22, 8)) {
      if (x >= 26 && x < 31 && hy < 34) return 'G';
      return x > 36 ? 'w' : 'W';
    }
    if (y < 42 + bajo) return '.';
    for (const [left, side] of [[25, -1], [33, 1]] as const) {
      const corrido = left + side * paso * Math.min(1, (y - 42) / 8);
      if (box(x, y, corrido, 42, 6, 10)) return 'J';
      if (box(x, y, corrido - 2, 52, 8, 3)) return 'Z';
    }
    return '.';
  });

export const CAMINA = [0, 4].map((paso) => frame({ red: [11, 17], mano: [20, 31], paso, bajo: 0 }));
// The warning: the red over his head.
export const ARRIBA = [frame({ red: [16, 10], mano: [20, 22], paso: 2, bajo: 0 })];
export const CARGA = [0, 5].map((paso) => frame({ red: [10, 36], mano: [21, 33], paso, bajo: 2 }));
// Bent over, pulling at the red caught on the ground.
export const TRABADO = [frame({ red: [10, 46], mano: [21, 36], paso: 5, bajo: 6 })];
export const JERINGA = [frame({ mano: [15, 24], paso: 2, bajo: 0 })];
// The same, overhead: to the sky.
export const AL_CIELO = [frame({ mano: [18, 13], paso: 2, bajo: 0 })];
// Beaten: the vacuna just got stuck, and on the ground. The scene lays him down.
export const VENCIDO = [false, true].map((cruces) => frame({ clavada: true, cruces, mano: [15, 27], paso: 2, bajo: 0 }));

// The vacuna in the air, needle first: 16x7.
export const VACUNA = [
  outlined(16, 7, (x, y) => {
    if (box(x, y, 1, 3, 4, 1)) return 'M';
    if (box(x, y, 5, 2, 7, 3)) return x < 10 ? 'V' : 'W';
    if (box(x, y, 12, 3, 2, 1) || box(x, y, 14, 1, 1, 5)) return 'M';
    return '.';
  }),
];
