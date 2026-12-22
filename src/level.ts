// Level layout data.
export const WIDTH = 960;
export const HEIGHT = 540;
export const LEVEL_WIDTH = 28000;
export const GROUND_Y = 470;

// Panda's physics, here so the level can check itself against them.
export const GRAVITY = 1400;
export const SPEED = 260;
export const JUMP_SPEED = 620;

export const START_X = 120;
export const BED_X = LEVEL_WIDTH - 180;

// Time to finish (jumping does not slow Panda, so only waiting and lining up add to the walk):
//   walk: (27820 - 120) / 260 = 107 s
//   16 Pozos x 0.5 s + 14 plants x 0.5 s + 19 Gatitos x 1 s + 11 Teros x 2 s + 3 Churros x 3 s = 65 s
//   total: about 172 s; a flawless run that waits for nothing stays near 2 minutes.

// Each Pozo as [fromX, width].
const POZOS: [number, number][] = [
  [2400, 130], [3700, 130], [6200, 140], [8400, 130], [8750, 130], [11000, 150], [12800, 140], [15400, 160],
  [17300, 140], [17640, 140], [20200, 160], [21900, 150], [23800, 140], [24150, 140], [24500, 140], [26400, 170],
];

// Stretches of path as [fromX, toX]; a gap between two is a Pozo.
export const GROUND: [number, number][] = [...POZOS, [LEVEL_WIDTH, 0]].map(([to], i) => [
  i ? POZOS[i - 1][0] + POZOS[i - 1][1] : 0,
  to,
]);

// Solid from below too, so keep them away from Pozos and plants: they would block the jump.
export const PLATFORMS: { x: number; y: number; width: number }[] = [
  { x: 4300, y: 370, width: 200 },
  { x: 4580, y: 290, width: 160 },
  { x: 7150, y: 360, width: 240 },
  { x: 10450, y: 370, width: 200 },
  { x: 13100, y: 370, width: 200 },
  { x: 13380, y: 290, width: 160 },
  { x: 18100, y: 370, width: 200 },
  { x: 22260, y: 360, width: 200 },
  { x: 25500, y: 360, width: 240 },
];

// Each Planta con espinas is centred on its x.
export const THORNS = [
  1300, 3100, 4900, 7000, 9500, 11700, 13900, 14500, 16200, 18700, 19300, 22750, 25300, 27100,
];
// Where Panda reappears after falling into a Pozo.
export const CHECKPOINTS = [2150, 3450, 5950, 8150, 10750, 12550, 15150, 17050, 19950, 21650, 23550, 26150];
// Centre of each Churro.
export const CHURROS = [
  { x: 4660, y: 250 },
  { x: 13460, y: 250 },
  { x: 22360, y: 320 },
];
// Each Gatito bebé walks back and forth between [fromX, toX].
export const GATITOS: [number, number][] = [
  [600, 850], [1650, 1950], [2750, 2950], [4150, 4400], [5400, 5650], [6600, 6850], [7500, 7800],
  [9000, 9300], [10100, 10400], [12100, 12400], [13200, 13500], [14750, 14950], [15850, 16050],
  [18100, 18400], [19600, 19800], [20700, 21000], [22950, 23250], [25700, 25950], [27300, 27550],
];
// Where each Tero hovers, far enough from the Puntos de control not to dive on a respawn.
export const TEROS = [
  { x: 5150, y: 170 },
  { x: 7300, y: 160 },
  { x: 9900, y: 180 },
  { x: 11500, y: 170 },
  { x: 14200, y: 160 },
  { x: 16700, y: 170 },
  { x: 18900, y: 160 },
  { x: 21200, y: 180 },
  { x: 23000, y: 160 },
  { x: 25000, y: 170 },
  { x: 27450, y: 190 },
];

// Self-check, run on import (so by `npm test` too): a broken layout fails loudly.
function check(ok: boolean, what: string) {
  if (!ok) throw new Error(`Level: ${what}`);
}
const onPath = (from: number, to = from) => GROUND.some(([a, b]) => from >= a && to <= b);
const jumpDistance = SPEED * ((2 * JUMP_SPEED) / GRAVITY);
for (const [from, width] of POZOS) {
  check(width <= jumpDistance * 0.75, `Pozo at ${from} is too wide to jump`);
  check(CHECKPOINTS.some((c) => c < from && from - c <= 1000), `no Punto de control before the Pozo at ${from}`);
}
for (const p of PLATFORMS) {
  const clear = (from: number, to: number) => p.x >= to + 120 || p.x + p.width <= from - 120;
  const ok = POZOS.every(([from, width]) => clear(from, from + width)) && THORNS.every((x) => clear(x - 30, x + 30));
  check(ok, `platform at ${p.x} blocks a jump`);
}
for (const x of THORNS) check(onPath(x - 30, x + 30), `plant at ${x} is over a Pozo`);
for (const [from, to] of GATITOS) check(onPath(from - 18, to + 18), `Gatito at ${from} walks over a Pozo`);
for (const { x } of [...CHURROS, ...TEROS]) check(onPath(x), `something at ${x} is over a Pozo`);
for (const c of [START_X, ...CHECKPOINTS]) {
  const safe =
    onPath(c - 40, c + 40) &&
    THORNS.every((x) => Math.abs(x - c) >= 150) &&
    GATITOS.every(([from, to]) => c <= from - 150 || c >= to + 150) &&
    TEROS.every(({ x }) => Math.abs(x - c) >= 300);
  check(safe, `respawn at ${c} is not safe`);
}
