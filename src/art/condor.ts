// The Cóndor up close, facing Panda: 80x44 grids. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = {
  K: 0x14141a, // outline and pupils
  N: 0x2e3348, // feathers
  L: 0x465070, // their shine
  W: 0xf4f4ee, // collar and wing patches
  R: 0xc8746c, // bald head
  Y: 0xe8c050, // beak and feet
  E: 0xffe46b, // eyes
};

type Point = [number, number];
const inside = (x: number, y: number, points: Point[]) =>
  points.reduce((odd, [ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length];
    return ay > y !== by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay) ? !odd : odd;
  }, false);
const oval = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

// The head and its collar, `head` low: what it paints at x, y, if anything.
type Cabeza = (x: number, y: number, head: number) => string | undefined;
const deFrente: Cabeza = (x, y, head) => {
  const side = x < 40 ? x : 80 - x;
  if (oval(side, y, 36.5, head - 1, 1.6, 1.6)) return side > 36.5 ? 'K' : 'E';
  // Frowning.
  if (y > head - 4.5 && y < head - 2.5 && side > 34 && side < 39) return 'K';
  if (inside(x, y, [[37, head + 1], [43, head + 1], [40, head + 8]])) return 'Y';
  if (oval(x, y, 40, head, 7, 6.5)) return 'R';
  if (oval(x, y, 40, head + 6, 10, 3.5)) return 'W';
};
// Looking to the right.
const dePerfil: Cabeza = (x, y, head) => {
  if (oval(x, y, 53.5, head - 1, 1.6, 1.6)) return x > 53.5 ? 'K' : 'E';
  if (y > head - 4.5 && y < head - 2.5 && x > 51 && x < 56) return 'K';
  if (inside(x, y, [[56, head - 2], [66, head + 2], [64, head + 6], [56, head + 4]])) return 'Y';
  if (oval(x, y, 51, head, 7, 6.5)) return 'R';
  if (oval(x, y, 46, head + 6, 8, 4)) return 'W';
};

// `wing` is the left one; the right one mirrors it. `head` is how low the head hangs.
const frame = (wing: Point[], head: number, cabeza = deFrente) =>
  outlined(80, 44, (px, py) => {
    const x = px + 0.5;
    const y = py + 0.5;
    const side = x < 40 ? x : 80 - x;
    const pintada = cabeza(x, y, head);
    if (pintada) return pintada;
    if (oval(x, y, 40, 28, 11, 12)) return y < 24 ? 'L' : 'N';
    if (side > 31 && side < 36 && y > 39 && y < 43) return 'Y';
    if (!inside(side, y, wing)) return '.';
    // The white patch along the middle of the wing, and a shine over it.
    if (inside(side, y - 3, wing) && inside(side, y + 3, wing) && side > 14 && side < 30) return 'W';
    return inside(side, y - 2, wing) ? 'N' : 'L';
  });

const ALETEO: Point[][] = [
  [[34, 20], [2, 10], [1, 14], [7, 16], [3, 20], [11, 21], [8, 26], [34, 32]],
  [[34, 22], [6, 28], [1, 38], [8, 36], [9, 42], [16, 35], [20, 39], [34, 34]],
];
export const VUELA = ALETEO.map((wing) => frame(wing, 14));
// Flying somewhere, to the right.
export const PASEA = ALETEO.map((wing) => frame(wing, 11, dePerfil));
// Wings swept back.
export const PICADA = [frame([[34, 24], [12, 2], [6, 1], [13, 12], [10, 14], [20, 22], [34, 34]], 26)];
// Stuck: the wings spread on the ground and the beak in it.
export const CLAVADO = [frame([[34, 24], [14, 30], [1, 43], [34, 43]], 33)];
