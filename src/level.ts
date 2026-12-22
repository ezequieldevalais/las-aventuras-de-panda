// Level layout data.
export const WIDTH = 960;
export const HEIGHT = 540;
export const GROUND_Y = 470;

// Panda's physics, here so the level can check itself against them.
export const GRAVITY = 1400;
export const SPEED = 260;
export const JUMP_SPEED = 620;

export const START_X = 120;
// A Chimango takes off when Panda is this close behind its x: off screen.
export const CHIMANGO_SIGHT = 600;

// Estorbos stand on the path, centred on x. The pino is taller than a jump.
export const ESTORBOS = {
  piedra: { width: 50, height: 40 },
  tronco: { width: 90, height: 34 },
  pino: { width: 60, height: 160 },
};

// The Cortadora's speed and the size of what hurts: the man and his mower.
export const CORTADORA = { speed: 50, width: 60, height: 56 };

// Everything that changes from one level to the next. Add a field here and its entries to the levels below.
// A support over the Agua: x, y is the top-left corner of its deck, which goes to x + dx, y + dy (both positive)
// and back every `seconds`.
export type PlataformaMovil = {
  kind: 'kayak' | 'tabla' | 'tronco';
  x: number;
  y: number;
  width: number;
  dx?: number;
  dy?: number;
  seconds: number;
};

// How far a tronco flotante goes down under Panda.
export const SINK = 8;

type LevelData = {
  width: number;
  // Lake or river: gaps in the path, only crossed on the Plataformas móviles.
  aguas: { x: number; width: number }[];
  plataformasMoviles: PlataformaMovil[];
  // Still supports in the Agua, x, y the top-left corner of the top. Only solid from above.
  rocas: { x: number; y: number; width: number }[];
  // Decoration only: a waterfall behind the supports, falling from height y.
  cascadas: { x: number; y: number; width: number }[];
  // Gaps in the path.
  pozos: { x: number; width: number }[];
  platforms: { x: number; y: number; width: number }[];
  thorns: number[];
  puntosDeControl: number[];
  churros: { x: number; y: number }[];
  atunes: { x: number; y: number }[];
  gatitos: { fromX: number; toX: number }[];
  arbustos: { x: number; walk?: number }[];
  bandurrias: { fromX: number; toX: number }[][];
  teros: { x: number; y: number }[];
  estorbos: { kind: keyof typeof ESTORBOS; x: number }[];
  cortadoras: { fromX: number; toX: number }[];
  fogones: number[];
  ninos: { fromX: number; toX: number }[];
  // Where each takes off, flying left in a straight line at height y.
  chimangos: { x: number; y: number }[];
};
export type Level = LevelData & {
  name: string;
  bedX: number;
  // Stretches of path; a gap between two is a Pozo.
  ground: { fromX: number; toX: number }[];
};

const row = (x: number) => [0, 45, 90].map((dx) => ({ x: x + dx, y: 440 }));
const arc = (x: number, y: number, rise: number) => [-70, 0, 70].map((dx) => ({ x: x + dx, y: dx ? y : y - rise }));

// How high a jump reaches.
const jumpHeight = JUMP_SPEED ** 2 / (2 * GRAVITY);
// How far a jump from the ground carries.
const jumpDistance = SPEED * ((2 * JUMP_SPEED) / GRAVITY);

// Time to finish: jumping does not slow Panda, so the walk to the Camita is the floor, about 120 s
// ((31420 - 120) / 260). Lining up swipes, waiting on Enemigos and getting Churros add to it: 2 to 3 min.
const DIA: LevelData = {
  width: 31600,
  aguas: [],
  plataformasMoviles: [],
  rocas: [],
  cascadas: [],
  pozos: [
    { x: 2400, width: 130 }, { x: 3700, width: 130 }, { x: 6200, width: 140 }, { x: 8400, width: 130 },
    { x: 8750, width: 130 }, { x: 11000, width: 150 }, { x: 12800, width: 140 }, { x: 15400, width: 160 },
    { x: 17300, width: 140 }, { x: 17640, width: 140 }, { x: 20200, width: 160 }, { x: 21900, width: 150 },
    { x: 23800, width: 140 }, { x: 24150, width: 140 }, { x: 24500, width: 140 }, { x: 26400, width: 170 },
    { x: 28300, width: 150 }, { x: 29950, width: 140 }, { x: 30290, width: 140 },
  ],
  // Solid from below too, so keep them away from Pozos and plants: they would block the jump.
  platforms: [
    { x: 4300, y: 370, width: 200 },
    { x: 4580, y: 290, width: 160 },
    { x: 7150, y: 360, width: 240 },
    { x: 10450, y: 370, width: 200 },
    { x: 13100, y: 370, width: 200 },
    { x: 13380, y: 290, width: 160 },
    { x: 18100, y: 370, width: 200 },
    { x: 22260, y: 360, width: 200 },
    { x: 25500, y: 360, width: 240 },
  ],

  // Each Planta con espinas is centred on its x.
  thorns: [
    1300, 3100, 4900, 7000, 9500, 11700, 13900, 14500, 16200, 18700, 19300, 22750, 25300, 27100, 28900, 31100,
  ],
  // Where Panda reappears after falling into a Pozo.
  puntosDeControl: [
    2150, 3450, 5950, 8150, 10750, 12550, 15150, 17050, 19950, 21650, 23550, 26150, 28000, 29700,
  ],
  // Centre of each Churro.
  churros: [
    { x: 4660, y: 250 },
    { x: 13460, y: 250 },
    { x: 22360, y: 320 },
  ],
  // Centre of each Atún. Rows on the path, arcs that follow a jump, and high arcs only the Alas reach.
  atunes: [
    ...[350, 5450, 7600, 10150, 17900, 24800].flatMap(row),
    // Over Pozos.
    ...[2465, 3765, 6270, 11075, 15480, 20280, 26485, 28375].flatMap((x) => arc(x, 380, 50)),
    // Over Plantas con espinas.
    ...[1300, 9500, 16200].flatMap((x) => arc(x, 370, 50)),
    // After each Churro, above what a jump from the ground or a low platform reaches.
    ...[5350, 14100, 22750].flatMap((x) => arc(x, 150, 30)),
  ],
  // Each Gatito bebé walks back and forth between fromX and toX.
  gatitos: [
    { fromX: 600, toX: 850 }, { fromX: 1650, toX: 1950 }, { fromX: 2750, toX: 2950 },
    { fromX: 4150, toX: 4400 }, { fromX: 5400, toX: 5650 }, { fromX: 6600, toX: 6850 },
    { fromX: 7500, toX: 7800 }, { fromX: 9000, toX: 9300 }, { fromX: 10100, toX: 10400 },
    { fromX: 12100, toX: 12400 }, { fromX: 13200, toX: 13500 }, { fromX: 14750, toX: 14950 },
    { fromX: 15850, toX: 16050 }, { fromX: 18100, toX: 18400 }, { fromX: 19600, toX: 19800 },
    { fromX: 20700, toX: 21000 }, { fromX: 22950, toX: 23250 }, { fromX: 25700, toX: 25950 },
    { fromX: 27300, toX: 27550 }, { fromX: 28500, toX: 28750 }, { fromX: 29200, toX: 29450 },
    { fromX: 30650, toX: 30900 },
  ],
  // Each Arbusto; with `walk`, a Gatito bebé hides in it and then walks that far to its left and back.
  arbustos: [
    { x: 5250, walk: 200 }, { x: 7980 }, { x: 11500, walk: 200 },
    { x: 16700 }, { x: 21450, walk: 200 }, { x: 26950, walk: 200 },
  ],
  // Bandurrias, alone or in pairs; each walks back and forth between fromX and toX.
  bandurrias: [
    [{ fromX: 1000, toX: 1100 }],
    [{ fromX: 9780, toX: 9850 }, { fromX: 9990, toX: 10060 }],
    [{ fromX: 16450, toX: 16520 }, { fromX: 16750, toX: 16820 }],
  ],
  // Where each Tero hovers, far enough from the Puntos de control not to dive on a respawn.
  teros: [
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
  ],
  estorbos: [
    { kind: 'tronco', x: 1500 },
    { kind: 'piedra', x: 2050 },
    { kind: 'tronco', x: 3300 },
    { kind: 'piedra', x: 5820 },
    { kind: 'tronco', x: 19500 },
    { kind: 'piedra', x: 27900 },
  ],
  cortadoras: [],
  fogones: [],
  ninos: [],
  chimangos: [],
};

// Self-check, run on import (so by `npm test` too): a broken layout fails loudly.
export function defineLevel(name: string, data: LevelData): Level {
  const { width, aguas, plataformasMoviles, rocas, pozos, platforms, thorns, puntosDeControl, churros, atunes, gatitos, arbustos, bandurrias, teros, estorbos, ninos, chimangos } = data;
  const bedX = width - 180;
  const end = { x: width, width: 0 };
  const gaps = [...pozos, ...aguas].sort((a, b) => a.x - b.x);
  const ground = [...gaps, end].map(({ x }, i) => ({
    fromX: i ? gaps[i - 1].x + gaps[i - 1].width : 0,
    toX: x,
  }));

  function check(ok: boolean, what: string) {
    if (!ok) throw new Error(`Level ${name}: ${what}`);
  }
  const onPath = (from: number, to = from) => ground.some(({ fromX, toX }) => from >= fromX && to <= toX);
  // The spec asks for 2 to 3 minutes: the walk alone covers the minimum.
  check((bedX - START_X) / SPEED >= 120, 'the walk takes under 2 minutes');
  for (const { x: from, width } of pozos) {
    check(width <= jumpDistance * 0.75, `Pozo at ${from} is too wide to jump`);
    const covered = puntosDeControl.some((c) => c < from && from - c <= 1000);
    check(covered, `no Punto de control before the Pozo at ${from}`);
  }
  for (const { x: from, width } of aguas) {
    const to = from + width;
    check(puntosDeControl.some((c) => c < from && from - c <= 400), `no Punto de control before the Agua at ${from}`);
    // Every jump from one support to the next must work wherever the two happen to be.
    const shore = { kind: 'shore', x: 0, width: 0, y: GROUND_Y, dx: 0, dy: 0 };
    const supports = [
      { ...shore, x: from },
      ...[...plataformasMoviles, ...rocas.map((r) => ({ kind: 'roca', dx: 0, dy: 0, ...r }))]
        .filter((p) => p.x >= from && p.x < to)
        .sort((a, b) => a.x - b.x),
      { ...shore, x: to },
    ];
    supports.slice(1).forEach((next, i) => {
      const { kind, x, width, y, dx = 0, dy = 0 } = supports[i];
      const widest = next.x + (next.dx ?? 0) - (x + width);
      const narrowest = next.x - (x + width + dx);
      const rise = y + dy + (kind === 'tronco' ? SINK : 0) - next.y;
      check(rise <= jumpHeight * 0.9, `cannot jump up from ${x} to ${next.x}`);
      // Time in the air until she comes down on the next deck.
      const airTime = (JUMP_SPEED + Math.sqrt(JUMP_SPEED ** 2 - 2 * GRAVITY * rise)) / GRAVITY;
      check(widest <= SPEED * airTime * 0.75, `cannot jump from ${x} to ${next.x}`);
      // Panda's body is 52 wide.
      check(narrowest >= 60, `Panda could walk from ${x} to ${next.x}`);
    });
  }
  for (const p of platforms) {
    const clear = (from: number, to: number) => p.x >= to + 120 || p.x + p.width <= from - 120;
    const ok =
      gaps.every(({ x: from, width }) => clear(from, from + width)) && thorns.every((x) => clear(x - 30, x + 30));
    check(ok, `platform at ${p.x} blocks a jump`);
  }
  for (const x of thorns) check(onPath(x - 30, x + 30), `plant at ${x} is over a Pozo`);
  const WALKS = [...gatitos, ...ninos, ...arbustos.flatMap(({ x, walk }) => (walk ? [{ fromX: x - walk, toX: x }] : []))];
  for (const { x } of arbustos) check(onPath(x - 36, x + 36), `Arbusto at ${x} is over a Pozo`);
  for (const { fromX, toX } of WALKS) check(onPath(fromX - 18, toX + 18), `Enemigo at ${fromX} walks over a Pozo`);
  for (const { fromX, toX } of bandurrias.flat()) {
    check(onPath(fromX - 34, toX + 34), `Bandurria at ${fromX} walks over a Pozo`);
    check(thorns.every((x) => x <= fromX - 100 || x >= toX + 100), `Bandurria at ${fromX} is on a plant`);
  }
  for (const { x } of [...churros, ...teros]) check(onPath(x), `something at ${x} is over a Pozo`);
  for (const { x, y } of atunes) {
    // One at walking height must not lead into a plant or a Pozo.
    if (y > 400) check(onPath(x) && thorns.every((t) => Math.abs(t - x) >= 80), `Atún at ${x} is a trap`);
  }
  for (const c of [START_X, ...puntosDeControl]) {
    const safe =
      onPath(c - 40, c + 40) &&
      thorns.every((x) => Math.abs(x - c) >= 150) &&
      WALKS.every(({ fromX, toX }) => c <= fromX - 150 || c >= toX + 150) &&
      teros.every(({ x }) => Math.abs(x - c) >= 300) &&
      bandurrias.flat().every(({ fromX, toX }) => c <= fromX - 150 || c >= toX + 150);
    check(safe, `respawn at ${c} is not safe`);
    check(chimangos.every(({ x }) => x <= c || x - c >= CHIMANGO_SIGHT), `a Chimango takes off on the respawn at ${c}`);
  }

  const solids = estorbos.map(({ kind, x }) => {
    const { width, height } = ESTORBOS[kind];
    return { kind, from: x - width / 2, to: x + width / 2, height };
  });
  // What Panda can stand on, with its height above the path.
  const steps = [...solids, ...platforms.map((p) => ({ from: p.x, to: p.x + p.width, height: GROUND_Y - p.y }))];
  for (const { kind, from, to, height } of solids) {
    // Whether something `margin` wide around x1..x2 stays off the Estorbo.
    const off = (x1: number, x2: number, margin: number) => to + margin <= x1 || from - margin >= x2;
    const at = `Estorbo at ${from}`;
    check(onPath(from - 120, to + 120), `${at} is too close to a Pozo`);
    check(
      thorns.every((x) => off(x, x, 150)) &&
        [START_X, ...puntosDeControl].every((c) => off(c, c, 60)) &&
        WALKS.every((w) => off(w.fromX, w.toX, 30)) &&
        arbustos.every(({ x }) => off(x, x, 60)) &&
        bandurrias.flat().every((w) => off(w.fromX, w.toX, 60)) &&
        atunes.every(({ x, y }) => y < GROUND_Y - height - 10 || off(x, x, 15)),
      `${at} is on top of something`,
    );
    // Platforms are not to be in the way of the jump; next to a pino they are its step.
    const margin = kind === 'pino' ? 0 : 60;
    check(platforms.every((p) => off(p.x, p.x + p.width, margin)), `${at} is under a platform`);
    // Either a jump from the path clears it, or one from a step that is just before it.
    const climbable =
      height <= jumpHeight * 0.9 ||
      steps.some(
        (s) => s.to <= from && from - s.to <= 80 && s.height <= jumpHeight * 0.9 && height - s.height <= jumpHeight * 0.9,
      );
    check(climbable, `${at} cannot be climbed`);
  }

  // Jumping over a Cortadora that moves away is the tight case: the time above it has to cover both bodies.
  const airtime = (2 * Math.sqrt(JUMP_SPEED ** 2 - 2 * GRAVITY * CORTADORA.height)) / GRAVITY;
  check((SPEED - CORTADORA.speed) * airtime > 52 + CORTADORA.width, 'a Cortadora is too big to jump');
  // Nothing within this of where one mows, so there is always room to jump it.
  const ROOM = 180;
  for (const { fromX, toX } of data.cortadoras) {
    const [from, to] = [fromX - ROOM, toX + ROOM];
    const busy = [
      ...platforms.map((p) => [p.x, p.x + p.width]),
      ...thorns.map((x) => [x - 30, x + 30]),
      ...[...WALKS, ...bandurrias.flat()].map((w) => [w.fromX, w.toX]),
      ...[START_X, ...puntosDeControl].map((c) => [c, c]),
      ...solids.map((s) => [s.from, s.to]),
      // A Fogón needs its own room to wait before it.
      ...data.fogones.map((x) => [x - 150, x + 150]),
    ];
    const ok = onPath(from, to) && busy.every(([a, b]) => b <= from || a >= to);
    check(ok, `no room to jump the Cortadora at ${fromX}`);
  }

  for (const x of data.fogones) {
    const open =
      onPath(x - 150, x + 150) &&
      thorns.every((t) => Math.abs(t - x) >= 200) &&
      platforms.every((p) => p.x >= x + 150 || p.x + p.width <= x - 150) &&
      [...WALKS, ...bandurrias.flat()].every(({ fromX, toX }) => x <= fromX - 150 || x >= toX + 150) &&
      [START_X, ...puntosDeControl].every((c) => Math.abs(c - x) >= 150) &&
      solids.every(({ from, to }) => to <= x - 150 || from >= x + 150);
    check(open, `no room to wait and jump at the Fogón at ${x}`);
  }

  return { ...data, name, bedX, ground };
}

// Each Niño waits at toX and chases Panda without leaving fromX..toX.
const NINOS_TARDE = [
  { fromX: 3880, toX: 4100 }, { fromX: 17820, toX: 18060 }, { fromX: 24720, toX: 25080 },
  { fromX: 27620, toX: 27840 },
];

// A piedra right before each pino, to climb it from.
const pinoConPiedra = (x: number) => [{ kind: 'piedra', x: x - 55 }, { kind: 'pino', x }] as const;

// Chimangos: at y 445 Panda jumps over them; at 340 and 250 she stays down.
const CHIMANGOS_TARDE = [
  { x: 1900, y: 445 },
  { x: 5600, y: 340 },
  { x: 7900, y: 250 },
  { x: 10000, y: 340 },
  { x: 14400, y: 445 },
  { x: 18600, y: 250 },
  { x: 25100, y: 340 },
];

// The lago Nahuel Huapi: a short stretch before the Camita, on extra length past the day's layout.
const LAGO = { x: 31600, width: 1270 };
const kayak = (x: number) => ({ kind: 'kayak' as const, x, y: 460, width: 130, dx: 90, seconds: 3.2 });
const tabla = (x: number) => ({ kind: 'tabla' as const, x, y: 420, width: 110, dy: 40, seconds: 2.6 });

const TARDE: LevelData = {
  ...DIA,
  width: 33200,
  aguas: [LAGO],
  plataformasMoviles: [kayak(31665), tabla(31950), kayak(32125), tabla(32410), kayak(32585)],
  puntosDeControl: [...DIA.puntosDeControl, 31450],
  atunes: [...DIA.atunes, ...[31950, 32410].flatMap((x) => arc(x + 55, 350, 40))],
  estorbos: [...DIA.estorbos, ...[13700, 21155, 23405].flatMap(pinoConPiedra)],
  // Each Cortadora mows back and forth between fromX and toX.
  cortadoras: [{ fromX: 14110, toX: 14290 }, { fromX: 18930, toX: 19080 }],
  ninos: NINOS_TARDE,
  chimangos: CHIMANGOS_TARDE,
};

// The night river: long, with cascadas that take the way up and down between three heights.
// Climbed by rocas and troncos, left by dropping off.
const RIO = { x: 31600, width: 3260 };
const [BAJO, MEDIO, ALTO] = [456, 360, 260];
const flota = (x: number, y: number) => ({ kind: 'tronco' as const, x, y, width: 130, dx: 60, seconds: 3.4 });
const roca = (x: number, y: number) => ({ x, y, width: 100 });

const NOCHE: LevelData = {
  ...DIA,
  width: 35200,
  aguas: [RIO],
  plataformasMoviles: [
    flota(31665, BAJO), flota(32080, MEDIO), flota(32495, ALTO), flota(32920, MEDIO),
    flota(33345, BAJO), flota(33760, MEDIO), flota(34175, ALTO), flota(34605, BAJO),
  ],
  rocas: [
    roca(31915, MEDIO), roca(32330, ALTO), roca(32750, ALTO), roca(33180, BAJO),
    roca(33595, MEDIO), roca(34010, ALTO), roca(34435, MEDIO),
  ],
  cascadas: [
    { x: 31890, y: MEDIO, width: 400 }, { x: 32300, y: ALTO, width: 560 }, { x: 32880, y: MEDIO, width: 250 },
    { x: 33570, y: MEDIO, width: 390 }, { x: 33980, y: ALTO, width: 390 }, { x: 34400, y: MEDIO, width: 160 },
  ],
  puntosDeControl: [...DIA.puntosDeControl, 31450],
  // Over the high stretches.
  atunes: [...DIA.atunes, ...[32560, 34240].flatMap((x) => arc(x, 200, 30))],
  // Centre of each Fogón, with open path around it to wait and jump.
  fogones: [7950, 11900, 13700, 18900, 23400],
  ninos: [...NINOS_TARDE, { fromX: 6380, toX: 6560 }, { fromX: 20420, toX: 20660 }],
  chimangos: [
    ...CHIMANGOS_TARDE,
    { x: 3000, y: 340 },
    { x: 11500, y: 445 },
    { x: 21100, y: 250 },
    { x: 27700, y: 445 },
  ],
};

export const LEVELS: Level[] = [
  defineLevel('día', DIA),
  defineLevel('tarde', TARDE),
  defineLevel('noche', NOCHE),
];
