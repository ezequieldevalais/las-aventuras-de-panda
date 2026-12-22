// Level layout data.
export const WIDTH = 960;
export const HEIGHT = 540;
export const LEVEL_WIDTH = 31600;
export const GROUND_Y = 470;

// Panda's physics, here so the level can check itself against them.
export const GRAVITY = 1400;
export const SPEED = 260;
export const JUMP_SPEED = 620;

export const START_X = 120;
export const BED_X = LEVEL_WIDTH - 180;

// Time to finish: jumping does not slow Panda, so the walk to the Camita is the floor, about 120 s
// ((31366 - 120) / 260). Lining up swipes, waiting on Enemigos and getting Churros add to it: 2 to 3 min.

const POZOS: { x: number; width: number }[] = [
  { x: 2400, width: 130 }, { x: 3700, width: 130 }, { x: 6200, width: 140 }, { x: 8400, width: 130 },
  { x: 8750, width: 130 }, { x: 11000, width: 150 }, { x: 12800, width: 140 }, { x: 15400, width: 160 },
  { x: 17300, width: 140 }, { x: 17640, width: 140 }, { x: 20200, width: 160 }, { x: 21900, width: 150 },
  { x: 23800, width: 140 }, { x: 24150, width: 140 }, { x: 24500, width: 140 }, { x: 26400, width: 170 },
  { x: 28300, width: 150 }, { x: 29950, width: 140 }, { x: 30290, width: 140 },
];

// Stretches of path; a gap between two is a Pozo.
const END = { x: LEVEL_WIDTH, width: 0 };
export const GROUND: { fromX: number; toX: number }[] = [...POZOS, END].map(({ x }, i) => ({
  fromX: i ? POZOS[i - 1].x + POZOS[i - 1].width : 0,
  toX: x,
}));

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
  1300, 3100, 4900, 7000, 9500, 11700, 13900, 14500, 16200, 18700, 19300, 22750, 25300, 27100, 28900, 31100,
];
// Where Panda reappears after falling into a Pozo.
export const PUNTOS_DE_CONTROL = [
  2150, 3450, 5950, 8150, 10750, 12550, 15150, 17050, 19950, 21650, 23550, 26150, 28000, 29700,
];
// Centre of each Churro.
export const CHURROS = [
  { x: 4660, y: 250 },
  { x: 13460, y: 250 },
  { x: 22360, y: 320 },
];
// Centre of each Atún. Rows on the path, arcs that follow a jump, and high arcs only the Alas reach.
const row = (x: number) => [0, 45, 90].map((dx) => ({ x: x + dx, y: 440 }));
const arc = (x: number, y: number, rise: number) => [-70, 0, 70].map((dx) => ({ x: x + dx, y: dx ? y : y - rise }));
export const ATUNES = [
  ...[350, 5450, 7600, 10150, 17900, 24800].flatMap(row),
  // Over Pozos.
  ...[2465, 3765, 6270, 11075, 15480, 20280, 26485, 28375].flatMap((x) => arc(x, 380, 50)),
  // Over Plantas con espinas.
  ...[1300, 9500, 16200].flatMap((x) => arc(x, 370, 50)),
  // After each Churro, above what a jump from the ground or a low platform reaches.
  ...[5350, 14100, 22750].flatMap((x) => arc(x, 150, 30)),
];
// Each Gatito bebé walks back and forth between fromX and toX.
export const GATITOS: { fromX: number; toX: number }[] = [
  { fromX: 600, toX: 850 }, { fromX: 1650, toX: 1950 }, { fromX: 2750, toX: 2950 },
  { fromX: 4150, toX: 4400 }, { fromX: 5400, toX: 5650 }, { fromX: 6600, toX: 6850 },
  { fromX: 7500, toX: 7800 }, { fromX: 9000, toX: 9300 }, { fromX: 10100, toX: 10400 },
  { fromX: 12100, toX: 12400 }, { fromX: 13200, toX: 13500 }, { fromX: 14750, toX: 14950 },
  { fromX: 15850, toX: 16050 }, { fromX: 18100, toX: 18400 }, { fromX: 19600, toX: 19800 },
  { fromX: 20700, toX: 21000 }, { fromX: 22950, toX: 23250 }, { fromX: 25700, toX: 25950 },
  { fromX: 27300, toX: 27550 }, { fromX: 28500, toX: 28750 }, { fromX: 29200, toX: 29450 },
  { fromX: 30650, toX: 30900 },
];
// Each Arbusto; with `walk`, a Gatito bebé hides in it and then walks that far to its left and back.
export const ARBUSTOS: { x: number; walk?: number }[] = [
  { x: 5250, walk: 200 }, { x: 7980 }, { x: 11500, walk: 200 },
  { x: 16700 }, { x: 21450, walk: 200 }, { x: 26950, walk: 200 },
];
// Bandurrias, alone or in pairs; each walks back and forth between fromX and toX.
export const BANDURRIAS: { fromX: number; toX: number }[][] = [
  [{ fromX: 1000, toX: 1100 }],
  [{ fromX: 9780, toX: 9850 }, { fromX: 9990, toX: 10060 }],
  [{ fromX: 16450, toX: 16520 }, { fromX: 16750, toX: 16820 }],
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
  { x: 29050, y: 170 },
  { x: 30700, y: 160 },
];

// Self-check, run on import (so by `npm test` too): a broken layout fails loudly.
function check(ok: boolean, what: string) {
  if (!ok) throw new Error(`Level: ${what}`);
}
const onPath = (from: number, to = from) => GROUND.some(({ fromX, toX }) => from >= fromX && to <= toX);
const jumpDistance = SPEED * ((2 * JUMP_SPEED) / GRAVITY);
// The spec asks for 2 to 3 minutes: the walk alone covers the minimum.
check((BED_X - START_X) / SPEED >= 120, 'the walk takes under 2 minutes');
for (const { x: from, width } of POZOS) {
  check(width <= jumpDistance * 0.75, `Pozo at ${from} is too wide to jump`);
  const covered = PUNTOS_DE_CONTROL.some((c) => c < from && from - c <= 1000);
  check(covered, `no Punto de control before the Pozo at ${from}`);
}
for (const p of PLATFORMS) {
  const clear = (from: number, to: number) => p.x >= to + 120 || p.x + p.width <= from - 120;
  const ok =
    POZOS.every(({ x: from, width }) => clear(from, from + width)) && THORNS.every((x) => clear(x - 30, x + 30));
  check(ok, `platform at ${p.x} blocks a jump`);
}
for (const x of THORNS) check(onPath(x - 30, x + 30), `plant at ${x} is over a Pozo`);
const WALKS = [...GATITOS, ...ARBUSTOS.flatMap(({ x, walk }) => (walk ? [{ fromX: x - walk, toX: x }] : []))];
for (const { x } of ARBUSTOS) check(onPath(x - 36, x + 36), `Arbusto at ${x} is over a Pozo`);
for (const { fromX, toX } of WALKS) check(onPath(fromX - 18, toX + 18), `Gatito at ${fromX} walks over a Pozo`);
for (const { fromX, toX } of BANDURRIAS.flat()) {
  check(onPath(fromX - 34, toX + 34), `Bandurria at ${fromX} walks over a Pozo`);
  check(THORNS.every((x) => x <= fromX - 100 || x >= toX + 100), `Bandurria at ${fromX} is on a plant`);
}
for (const { x } of [...CHURROS, ...TEROS]) check(onPath(x), `something at ${x} is over a Pozo`);
for (const { x, y } of ATUNES) {
  // One at walking height must not lead into a plant or a Pozo.
  if (y > 400) check(onPath(x) && THORNS.every((t) => Math.abs(t - x) >= 80), `Atún at ${x} is a trap`);
}
for (const c of [START_X, ...PUNTOS_DE_CONTROL]) {
  const safe =
    onPath(c - 40, c + 40) &&
    THORNS.every((x) => Math.abs(x - c) >= 150) &&
    WALKS.every(({ fromX, toX }) => c <= fromX - 150 || c >= toX + 150) &&
    TEROS.every(({ x }) => Math.abs(x - c) >= 300) &&
    BANDURRIAS.flat().every(({ fromX, toX }) => c <= fromX - 150 || c >= toX + 150);
  check(safe, `respawn at ${c} is not safe`);
}
