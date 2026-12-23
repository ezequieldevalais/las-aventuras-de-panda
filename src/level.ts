// Level layout data.
export const WIDTH = 960;
export const HEIGHT = 540;
// The lowest the ground goes. With no techo, GROUND_TOP is the highest, and APOYO_TOP the highest of an apoyo.
export const GROUND_Y = 470;
const GROUND_TOP = 260;
const APOYO_TOP = 190;

// Panda's physics, here so the level can check itself against them.
export const GRAVITY = 1400;
export const SPEED = 260;
export const JUMP_SPEED = 620;

export const START_X = 120;
// A Chimango takes off when Panda is this close behind its x: off screen.
export const CHIMANGO_SIGHT = 600;
// A Liebre shows its ears when Panda is this close behind its x (on screen), and runs this far.
export const LIEBRE_SIGHT = 450;
export const LIEBRE_RUN = 900;
// Slower than Panda, so she can get away.
export const NINO_RUN = 140;
// A Murciélago on screen wakes when Panda is below it and this close to either side.
export const MURCIELAGO_SIGHT = 380;
// From the rock down to its middle.
export const MURCIELAGO_CUELGA = 16;

// How tall the solid of an apoyo is.
export const APOYO_HEIGHT = 24;

// Estorbos stand on the path, centred on x. The Derrumbe is taller than a jump.
export const ESTORBOS = {
  piedra: { width: 50, height: 40 },
  tronco: { width: 90, height: 34 },
  derrumbe: { width: 100, height: 240 },
};

// The Cortadora's speed and the size of what hurts: the man and his mower.
export const CORTADORA = { speed: 50, width: 52, height: 66 };

// A support over the Agua, or the losa of a trepada: x, y is the top-left corner of its deck, which goes to
// x + dx, y + dy (both positive) and back every `seconds`. `desfase` is where in its turn it starts: 0.5, at the far end.
export type PlataformaMovil = {
  kind: 'kayak' | 'tabla' | 'tronco' | 'losa';
  x: number;
  y: number;
  width: number;
  dx?: number;
  dy?: number;
  seconds: number;
  desfase?: number;
};

// Where its corner is after `seconds`, slowing at both ends.
export function plataformaEn({ x, y, dx = 0, dy = 0, seconds: turn, desfase = 0 }: Omit<PlataformaMovil, 'kind'>, seconds: number) {
  const t = (1 - Math.cos(2 * Math.PI * (seconds / turn + desfase))) / 2;
  return { x: x + dx * t, y: y + dy * t };
}

// A Fuga de gas: x, y is the middle of its mouth, `punta` where the fire goes and `desfase` as in fugaPhase.
type Fuga = { x: number; y: number; punta: 'arriba' | 'abajo' | 'izquierda' | 'derecha'; desfase?: number };
export const FUEGO = { largo: 140, ancho: 36 };

// All that the fire of a Fuga covers.
export function fuegoDe({ x, y, punta }: Fuga) {
  const { largo, ancho } = FUEGO;
  if (punta === 'arriba' || punta === 'abajo') return { x: x - ancho / 2, y: punta === 'arriba' ? y - largo : y, width: ancho, height: largo };
  return { x: punta === 'izquierda' ? x - largo : x, y: y - ancho / 2, width: largo, height: ancho };
}

// How far a tronco flotante goes down under Panda.
export const SINK = 8;

// The stretch an Enemigo walks.
type Caminante = { fromX: number; toX: number; x?: number; y?: number };

// Everything that changes from one level to the next. Add a field here and its entries to the levels below.
type LevelData = {
  width: number;
  // [x, y]: from this x on, the ground is at this height. A change in the middle of the path is an Escalón.
  suelo: [number, number][];
  // The same for the rock overhead: from this x on, it comes down to this height. None: open sky.
  techo: [number, number][];
  // x, y is the top-left corner; `punta` is where they point, away from the rock they grow out of.
  pinchos: { x: number; y: number; width: number; height: number; punta: 'abajo' | 'izquierda' | 'derecha' }[];
  fugas: Fuga[];
  // Lake or river: gaps in the path, only crossed on the Plataformas móviles.
  aguas: { x: number; width: number }[];
  plataformasMoviles: PlataformaMovil[];
  // Sectores de Ramas: gaps in the path far wider than a jump, only crossed from Rama to Rama.
  sectoresDeRamas: { x: number; width: number }[];
  // Still supports in the Agua, x, y the top-left corner of the top. Only solid from above.
  rocas: { x: number; y: number; width: number }[];
  // Decoration only: a waterfall behind the supports, falling from height y.
  cascadas: { x: number; y: number; width: number }[];
  // Gaps in the path.
  pozos: { x: number; width: number }[];
  // Apoyos, x, y the top-left corner, only solid from above: a Rama of a tree, or a rock ledge down to the ground.
  // A floja one is a Rama floja: it falls under Panda. A colgante one is a Saliente of a trepada: it comes out of the
  // rock behind instead of standing on the ground, so it may be over anything.
  platforms: { kind: 'rama' | 'saliente'; x: number; y: number; width: number; floja?: boolean; colgante?: boolean }[];
  thorns: number[];
  puntosDeControl: number[];
  // The two Puntos de control nearest a third and two thirds of the way (in the Cueva, at the end of each Sector);
  // with an Arena, then the one just before it.
  cajas: number[];
  // Where the Jefe is fought: a screen of flat, clear path from x on, before the Camita.
  arena?: { x: number; jefe: 'condor' | 'mochilero' | 'veterinario' | 'perro' };
  churros: { x: number; y: number }[];
  atunes: { x: number; y: number }[];
  // x: where it starts, toX unless given. y: the support it walks, the path unless given.
  gatitos: Caminante[];
  arbustos: { x: number; walk?: number }[];
  bandurrias: { fromX: number; toX: number }[][];
  teros: { x: number; y: number }[];
  // The middle of each Chaqueta amarilla's zigzag. It flies: there may be no ground under it.
  chaquetas: { x: number; y: number }[];
  estorbos: { kind: keyof typeof ESTORBOS; x: number }[];
  cortadoras: { fromX: number; toX: number }[];
  fogones: number[];
  ninos: Caminante[];
  // Where each takes off, flying left in a straight line at height y.
  chimangos: { x: number; y: number }[];
  // The middle of the hidden object that starts a Show.
  secreto?: { x: number; y: number; kind: 'lentes' | 'mate' | 'baculo' | 'burbujero' };
  // Where each Liebre hides, on the path; it runs to the left.
  liebres: number[];
  // Those of a Pantalla instead: x, y is where it hides, on any support, and hasta the end of it, where its run ends.
  liebresDePantalla?: { x: number; y: number; hasta: number }[];
  // Only in a Pantalla: how much faster than usual the Enemigos move, and whether it is mirrored.
  velocidad?: number;
  espejada?: boolean;
  // Where each Topo comes out of the ground, on the path.
  topos: number[];
  // In the Agua: x is where each Trucha jumps, y how high its arc gets.
  truchas: { x: number; y: number }[];
  // Where each Murciélago hangs: x, and y the underside of the rock it holds on to.
  murcielagos: { x: number; y: number }[];
};
export type Level = LevelData & {
  name: 'día' | 'tarde' | 'noche' | 'cueva';
  bedX: number;
  // Even stretches of path, with their height; between two there is a gap or an Escalón.
  ground: { fromX: number; toX: number; y: number }[];
  // The stretches of the techo.
  roof: { fromX: number; toX: number; y: number }[];
  // The height it goes up to: 0, one screen, unless its techo goes higher.
  top: number;
};

const rowAt = (x: number, y: number) => [0, 45, 90].map((dx) => ({ x: x + dx, y }));
const row = (x: number) => rowAt(x, 440);
const arc = (x: number, y: number, rise: number) => [-70, 0, 70].map((dx) => ({ x: x + dx, y: dx ? y : y - rise }));

// How high a jump reaches.
const jumpHeight = JUMP_SPEED ** 2 / (2 * GRAVITY);
// Whether a jump climbs `rise`, with some margin.
const canRise = (rise: number) => rise <= jumpHeight * 0.9;
// Time in the air until a jump comes down `rise` higher than it left.
const airTime = (rise: number) => (JUMP_SPEED + Math.sqrt(JUMP_SPEED ** 2 - 2 * GRAVITY * rise)) / GRAVITY;
// Whether a jump crosses a gap this wide to something `rise` higher, with some margin.
const canJump = (gap: number, rise: number) => canRise(rise) && gap <= SPEED * airTime(rise) * 0.75;
// The same with no margin, tip to tip of her 52 wide body: all that a jump could ever get to.
const couldJump = (gap: number, rise: number) => rise <= jumpHeight && gap <= SPEED * airTime(rise) + 52;
// The widest gap Panda crosses just by walking off, to something `drop` lower. Her body is 52 wide and Phaser still
// lands her over level gaps of up to about 70.
const walkOver = (drop: number) => 70 + SPEED * Math.sqrt((2 * Math.max(0, drop)) / GRAVITY);

// The Ramas of a Sector: [x, y, width, floja]. The wide ones hold a Punto de control.
const ramas = (list: [number, number, number, 'floja'?][]) =>
  list.map(([x, y, width, floja]) => ({ kind: 'rama' as const, x, y, width, floja: !!floja }));

// The Salientes of a trepada: [x, y, width].
const trepada = (list: [number, number, number][]) =>
  list.map(([x, y, width]) => ({ kind: 'saliente' as const, x, y, width, colgante: true }));

// Room to stand on a Rama at each side of a Planta con espinas, to land before jumping it.
const ESPINAS_ROOM = 90;

// Time to finish: jumping does not slow Panda, so the walk to the Camita is the floor, about 120 s
// ((31420 - 120) / 260). Lining up swipes, waiting on Enemigos and getting Churros add to it: 2 to 3 min.
const DIA: LevelData = {
  // The last screen is the Arena.
  width: 31600 + WIDTH,
  // 16 Trechos that go up, look out and come down. No two in a row are the same idea.
  suelo: [
    [0, 470],
    // La lomada.
    [1400, 400], [1900, 330], [2700, 400], [3200, 470],
    // Tres saltos distintos, then por arriba o por abajo.
    [3830, 400], [4490, 330], [5150, 470],
    // El puente flojo, over a hollow.
    [7400, 400], [7700, 330], [8000, 470],
    // El mirador, then the Copas.
    [8800, 330], [9500, 260], [9900, 470],
    // El claro alto.
    [13300, 330], [14000, 260], [14600, 330], [15000, 400],
    // Pilares, then Ramas sobre el Pozo and the Copas altas.
    [15440, 330], [15740, 400], [16040, 330], [16360, 260], [16690, 400], [17300, 470],
    // La pared.
    [22400, 330], [23000, 260],
    // Salto al vacío.
    [24100, 400], [24580, 470],
    // Dientes.
    [25400, 400], [25650, 470], [25950, 400], [26200, 330], [26450, 470], [26850, 400], [27100, 470],
    // Cañadón grande.
    [27500, 400], [27750, 330], [28100, 470], [29200, 330],
    // A dormir.
    [29700, 400], [30200, 470],
  ],
  techo: [],
  pinchos: [],
  fugas: [],
  aguas: [],
  sectoresDeRamas: [{ x: 10900, width: 2400 }, { x: 19000, width: 2370 }],
  plataformasMoviles: [],
  rocas: [],
  cascadas: [],
  pozos: [
    { x: 3700, width: 130 }, { x: 4350, width: 140 }, { x: 4950, width: 200 },
    { x: 15300, width: 140 }, { x: 15580, width: 160 }, { x: 15900, width: 140 }, { x: 16220, width: 140 }, { x: 16500, width: 190 },
    { x: 18150, width: 140 }, { x: 23900, width: 200 }, { x: 24400, width: 180 }, { x: 30350, width: 140 }, { x: 30690, width: 140 },
  ],
  platforms: [
    ...ramas([
      // Por arriba o por abajo.
      [5350, 370, 180], [5660, 300, 160], [5950, 300, 200], [6280, 250, 160], [6560, 300, 200], [6880, 370, 160],
      // El puente flojo.
      [8110, 330, 130, 'floja'], [8370, 330, 130, 'floja'], [8630, 330, 110, 'floja'],
      // El mirador, under the Lentes.
      [9600, 190, 200],
      // Copas.
      [11020, 400, 205], [11345, 330, 130], [11595, 260, 140], [11900, 330, 120, 'floja'], [12185, 400, 180], [12485, 340, 120],
      [12725, 270, 130], [13020, 330, 140],
      // Ramas sobre el Pozo.
      [17420, 370, 160], [17710, 300, 150, 'floja'], [17990, 240, 180], [18300, 300, 150, 'floja'], [18580, 370, 170],
      // Copas altas.
      [19120, 390, 185], [19425, 320, 110, 'floja'], [19700, 390, 130], [19950, 300, 120], [20190, 230, 120, 'floja'],
      [20475, 300, 180], [20820, 370, 120, 'floja'], [21105, 400, 100],
      // Cañadón grande.
      [28210, 330, 150], [28490, 270, 150], [28770, 330, 160],
      // The Arena: two low ones at the height the Cóndor flies, and a high one to fall on it from.
      [31440, 360, 200], [31740, 250, 180], [32020, 360, 200],
    ]),
    // The ways up: out of the puente flojo, to the mirador, up the pared and out of the cañadón.
    { kind: 'saliente', x: 8560, y: 400, width: 150 },
    { kind: 'saliente', x: 10000, y: 370, width: 160 },
    { kind: 'saliente', x: 22200, y: 400, width: 150 },
    { kind: 'saliente', x: 29000, y: 400, width: 140 },
  ],
  // Each Planta con espinas is centred on its x. Under a high way they go below a firm Rama, never where Panda falls.
  thorns: [1000, 5760, 6380, 17530, 22000, 25820, 28580, 29870],
  // Where Panda reappears after falling into a Pozo.
  puntosDeControl: [
    3000, 3550, 4720, 5200, 7250, 9300, 10750, 12275, 13500, 14900, 16130, 17160, 18880, 20010, 21650, 23700, 27900, 29350, 30040, 31300,
  ],
  cajas: [10750, 21650, 31300],
  arena: { x: 31350, jefe: 'condor' },
  // Centre of each Churro, all on the high way.
  churros: [{ x: 6360, y: 190 }, { x: 18080, y: 140 }, { x: 20565, y: 150 }, { x: 23400, y: 170 }],
  // Centre of each Atún. Most mark a high way, one over each Rama without a Churro.
  atunes: [
    ...row(330),
    ...rowAt(2000, 300),
    ...arc(3765, 370, 50),
    ...[
      // Por arriba o por abajo, and el puente flojo.
      [5440, 330], [5740, 260], [6050, 260], [6660, 260], [6960, 330], [8175, 290], [8435, 290], [8685, 290],
      // Under the Lentes, and down the drop of the mirador.
      [9640, 150], [9760, 150], [9935, 250], [9965, 340],
      // Copas.
      [11122, 360], [11410, 290], [11665, 220], [11960, 290], [12275, 360], [12545, 300], [12790, 230], [13090, 290],
    ].map(([x, y]) => ({ x, y })),
    // Over the Pozos of the pilares.
    ...arc(15660, 250, 50),
    ...arc(16290, 210, 50),
    ...[
      // Ramas sobre el Pozo.
      [17500, 330], [17785, 260], [18375, 260], [18665, 330],
      // Copas altas.
      [19212, 350], [19480, 280], [19765, 350], [20010, 260], [20250, 190], [20880, 330], [21155, 360],
      // Up the pared.
      [22275, 360], [22430, 280],
    ].map(([x, y]) => ({ x, y })),
    // On the cumbre, towards its Churro.
    ...rowAt(23080, 230),
    // Salto al vacío.
    ...arc(24000, 180, 40),
    ...rowAt(26280, 300),
    // Over the Ramas of the cañadón grande.
    { x: 28285, y: 290 }, { x: 28565, y: 230 }, { x: 28850, y: 290 },
    ...arc(30420, 380, 50),
  ],
  // Each Gatito bebé walks back and forth between fromX and toX.
  gatitos: [
    { fromX: 500, toX: 800 }, { fromX: 2150, toX: 2450 }, { fromX: 5500, toX: 5700 }, { fromX: 6050, toX: 6300 },
    { fromX: 6750, toX: 7000 }, { fromX: 8150, toX: 8400 }, { fromX: 13750, toX: 13950 }, { fromX: 16850, toX: 16970 },
    { fromX: 17620, toX: 17800 }, { fromX: 22600, toX: 22850 }, { fromX: 24750, toX: 25000 }, { fromX: 28150, toX: 28330 },
    { fromX: 28650, toX: 28850 }, { fromX: 30950, toX: 31150 },
  ],
  // Each Arbusto; with `walk`, a Gatito bebé hides in it and then walks that far to its left and back.
  arbustos: [{ x: 14450, walk: 180 }],
  // Bandurrias, alone or in pairs; each walks back and forth between fromX and toX.
  bandurrias: [[{ fromX: 9000, toX: 9070 }], [{ fromX: 14080, toX: 14150 }]],
  // Where each Tero hovers, far enough from the Puntos de control not to dive on a respawn.
  teros: [{ x: 1650, y: 120 }, { x: 6700, y: 130 }, { x: 10250, y: 170 }, { x: 25100, y: 160 }, { x: 26650, y: 160 }],
  // At Panda's height on the path; over a Rama, one guards each Churro above her head.
  chaquetas: [
    { x: 18150, y: 140 }, { x: 20635, y: 160 }, { x: 23250, y: 210 }, { x: 26650, y: 420 }, { x: 27300, y: 420 },
    { x: 28700, y: 420 }, { x: 29500, y: 280 },
  ],
  estorbos: [{ kind: 'tronco', x: 1235 }, { kind: 'piedra', x: 10350 }],
  cortadoras: [],
  fogones: [],
  ninos: [],
  chimangos: [],
  // High on the mirador: only a jump from its Rama gets there.
  secreto: { x: 9700, y: 50, kind: 'lentes' },
  liebres: [],
  topos: [],
  truchas: [],
  murcielagos: [],
};

export const enRamas = ({ sectoresDeRamas }: Pick<LevelData, 'sectoresDeRamas'>, x: number) =>
  sectoresDeRamas.some((s) => x >= s.x && x < s.x + s.width);

const enAgua = ({ aguas }: Pick<LevelData, 'aguas'>, x: number) => aguas.some((a) => x >= a.x && x < a.x + a.width);

// Where the path has a gap too wide to jump: a Sector de Ramas or the Agua.
export const enHueco = (data: Pick<LevelData, 'sectoresDeRamas' | 'aguas'>, x: number) => enRamas(data, x) || enAgua(data, x);

// What holds still at x over such a gap: the firm Ramas, or the rocas.
const firmes = (data: Pick<LevelData, 'sectoresDeRamas' | 'platforms' | 'rocas'>, x: number) =>
  enRamas(data, x) ? data.platforms.filter((p) => !p.floja) : data.rocas;

// The height of the ground at x, as if there were no gaps.
const sueloEn = ({ suelo }: Pick<LevelData, 'suelo'>, x: number) => (suelo.filter(([from]) => from <= x).at(-1) ?? suelo[0])[1];

// How far down the rock overhead comes at x.
export const techoEn = ({ techo }: Pick<LevelData, 'techo'>, x: number) => techo.filter(([from]) => from <= x).at(-1)?.[1] ?? -Infinity;

// The height of the path at x: over a gap, that of the firm support there (undefined over none).
// The only place that answers it: whatever stands on the ground asks here.
export function alturaEn(data: Pick<LevelData, 'suelo' | 'sectoresDeRamas' | 'aguas' | 'platforms' | 'rocas'>, x: number) {
  if (!enHueco(data, x)) return sueloEn(data, x);
  // Half of Panda's body from either tip, so she stands on it.
  return firmes(data, x).find((p) => x - 26 >= p.x && x + 26 <= p.x + p.width)?.y;
}

// How low Panda's middle gets at x before she counts as fallen: below the screen, or 400 below the lowest edge of a Pozo
// that is high up.
export function fondoEn(data: Pick<LevelData, 'suelo' | 'pozos'>, x: number) {
  const pozo = data.pozos.find((p) => x >= p.x && x < p.x + p.width);
  const borde = pozo ? Math.max(sueloEn(data, pozo.x - 1), sueloEn(data, pozo.x + pozo.width)) : HEIGHT;
  return Math.min(HEIGHT + 40, borde + 400);
}

// How much shows above the height the camera looks at.
export const VISTA_ARRIBA = 330;
// The height the camera looks at: the last support Panda stood on, so that it does not bounce with each jump, unless her
// feet are below it or more than a jump above.
export const miraEn = (apoyo: number, feet: number) => Math.max(feet, Math.min(apoyo, feet + jumpHeight));

// Something to stand on, at height y. A firm one neither moves nor falls.
// One with a `movil` moves along from..to, and y is its highest.
type Step = { from: number; to: number; y: number; firm: boolean; movil?: PlataformaMovil };
// The parts of a step that nothing higher in `solids` covers.
const uncovered = (step: Step, solids: Step[]) =>
  solids
    .filter((s) => s.y < step.y)
    .reduce(
      (parts, s) =>
        parts.flatMap((p) =>
          s.from >= p.to || s.to <= p.from
            ? [p]
            : [{ ...p, to: s.from }, { ...p, from: s.to }].filter(({ from, to }) => from < to),
        ),
      [step],
    );
// Whether Panda gets from s to t in one jump or fall, with no Alas de vampiro. Something in between higher than both
// is in the way: she has to go over its top, which is a step too.
function connects(s: Step, t: Step, solids: Step[], jumps = canJump, momento = MOMENTO): boolean {
  if (s.movil || t.movil) {
    const longest = momentoDe(s, t, (a, b) => connects(a, b, solids, jumps), jumps);
    return longest > 0 && longest >= momento;
  }
  const [a, b] = [Math.min(s.to, t.to), Math.max(s.from, t.from)];
  return jumps(Math.max(0, b - a), s.y - t.y) && !solids.some((w) => w.from < b && w.to > a && w.y < s.y && w.y < t.y);
}
// The least there has to be, each turn, to jump to or from what moves, in seconds.
const MOMENTO = 0.8;
// The longest stretch of a turn in which a jump from s, as it is then, meets t, as it is when she comes down on it.
function momentoDe(s: Step, t: Step, meets: (s: Step, t: Step) => boolean, jumps: typeof canJump) {
  // Not even with each at its best: most pairs end here.
  if (!jumps(Math.max(0, t.from - s.to, s.from - t.to), s.y - t.y - (t.movil?.dy ?? 0))) return 0;
  const at = (step: Step, seconds: number): Step => {
    if (!step.movil) return step;
    const { x, y } = plataformaEn(step.movil, seconds);
    return { from: x, to: x + step.movil.width, y, firm: false };
  };
  const PASO = 0.05;
  const turn = (s.movil ?? t.movil)!.seconds;
  let [run, longest] = [0, 0];
  // Two turns, for a stretch that goes on into the next one.
  for (let i = 0; i < (2 * turn) / PASO; i++) {
    const leaves = at(s, i * PASO);
    // From the top of the jump down to t.
    let air = JUMP_SPEED / GRAVITY;
    while (leaves.y - JUMP_SPEED * air + (GRAVITY * air ** 2) / 2 < at(t, i * PASO + air).y) air += 1 / 60;
    run = meets(leaves, at(t, i * PASO + air)) ? run + PASO : 0;
    longest = Math.max(longest, run);
  }
  return Math.min(longest, turn);
}
// `start` and every one of `steps` it leads to, from one to the next.
function reach(start: Step[], steps: Step[], leads: (s: Step, t: Step) => boolean) {
  const reached = new Set(start);
  // for...of also visits what is added while it runs.
  for (const s of reached) for (const t of steps) if (!reached.has(t) && leads(s, t)) reached.add(t);
  return [...reached];
}

// The first of `apoyos` that Panda, with no Alas de vampiro, does not get to from x on the ground, or cannot come back
// from to it.
export function sinIdaYVuelta(ground: Level['ground'], apoyos: Level['platforms'], x: number, losas: PlataformaMovil[] = []) {
  const floor: Step[] = ground.map(({ fromX, toX, y }) => ({ from: fromX, to: toX, y, firm: true }));
  const altos: Step[] = apoyos.map((p) => ({ from: p.x, to: p.x + p.width, y: p.y, firm: true }));
  const moviles: Step[] = losas.map((p) => ({ from: p.x, to: p.x + p.width + (p.dx ?? 0), y: p.y, firm: false, movil: p }));
  const steps = [...[...floor, ...altos].flatMap((s) => uncovered(s, floor)), ...moviles];
  const start = steps.filter((s) => x >= s.from && x <= s.to && floor.some((f) => f.y === s.y));
  const leads = (s: Step, t: Step) => connects(s, t, floor);
  const reached = reach(start, steps, leads);
  const leaves = reach(start, steps, (s, t) => leads(t, s));
  const todos = [...altos, ...moviles];
  return [...apoyos, ...losas].find((_, i) => !reached.includes(todos[i]) || !leaves.includes(todos[i]));
}

// The most between two Puntos de control in a Sector de Ramas: 4 or 5 jumps.
const RAMAS_SIN_CONTROL = 1600;

// The longest stretch with no Escalón, apoyo or Agua: about 6 seconds.
const LLANO = 1500;
// With a techo, whose changes break it too. The first Trecho of the Cueva, with its first Topo, needs the room.
const LLANO_CON_TECHO = 1700;

// Self-check, run on import (so by `npm test` too): a broken layout fails loudly.
// `llano` is only for the invented levels of the tests, which are flat.
export function defineLevel(name: Level['name'], data: LevelData, llano = data.techo.length ? LLANO_CON_TECHO : LLANO): Level {
  const { width, suelo, techo, pinchos, fugas, aguas, sectoresDeRamas, plataformasMoviles, rocas, pozos, platforms, thorns, puntosDeControl, churros, atunes, gatitos, arbustos, bandurrias, teros, chaquetas, estorbos, ninos, chimangos, liebres, topos, truchas, cajas, arena } = data;
  const bedX = width - 180;
  const end = { x: width, width: 0 };
  const gaps = [...pozos, ...aguas, ...sectoresDeRamas].sort((a, b) => a.x - b.x);

  function check(ok: boolean, what: string) {
    if (!ok) throw new Error(`Level ${name}: ${what}`);
  }
  const ordered = (list: [number, number][]) => list[0]?.[0] === 0 && list.every(([x], i) => !i || x > list[i - 1][0]);
  check(ordered(suelo), 'the suelo must go from 0 on, in path order');
  check(!techo.length || ordered(techo), 'the techo must go from 0 on, in path order');
  // Under a techo a level may be taller than the screen: the checks of the room it leaves are the limit.
  const [groundTop, apoyoTop] = techo.length ? [-Infinity, -Infinity] : [GROUND_TOP, APOYO_TOP];
  for (const [x, y] of suelo) check(y >= groundTop && y <= GROUND_Y, `the ground at ${x} is out of range`);
  for (const { x, y } of [...platforms, ...rocas, ...plataformasMoviles]) check(y >= apoyoTop, `the apoyo at ${x} is too high`);

  const ground = [...gaps, end].flatMap(({ x: toX }, i) => {
    const fromX = i ? gaps[i - 1].x + gaps[i - 1].width : 0;
    const cuts = [fromX, ...suelo.map(([x]) => x).filter((x) => x > fromX && x < toX), toX];
    return cuts.slice(1).map((to, j) => ({ fromX: cuts[j], toX: to, y: alturaEn(data, cuts[j])! }));
  });
  const cambios = [
    ...suelo.filter(([, y], i) => i && y !== suelo[i - 1][1]).map(([x]) => ({ x, width: 0 })),
    ...techo.slice(1).map(([x]) => ({ x, width: 0 })),
    ...platforms, ...aguas, ...(arena ? [{ x: arena.x, width: WIDTH }] : []), end,
  ].sort((a, b) => a.x - b.x);
  let from = 0;
  for (const { x, width } of cambios) {
    check(x - from <= llano, `nothing but flat ground from ${from} to ${x}`);
    from = Math.max(from, x + width);
  }
  const onPath = (from: number, to = from) => ground.some(({ fromX, toX }) => from >= fromX && to <= toX);
  if (arena) check(cajas.length === 3, 'a level with a Jefe needs three Cajas');
  else check(cajas.length === 2, 'a level needs two Cajas');
  check(cajas.every((x, i) => !i || x > cajas[i - 1]), 'the Cajas must be different and in path order');
  for (const x of cajas) check(puntosDeControl.includes(x), `the Caja at ${x} is not on a Punto de control`);
  for (const { x: from, width } of pozos) {
    const drop = sueloEn(data, from + width) - sueloEn(data, from - 1);
    // Or climbed over: that its apoyos lead across is checked with the whole path.
    const climbed = platforms.some((p) => p.colgante && p.x >= from && p.x + p.width <= from + width);
    check(climbed || canJump(width, -drop), `Pozo at ${from} is too wide to jump`);
    check(width > walkOver(drop), `Panda could walk over the Pozo at ${from}`);
    const covered = puntosDeControl.some((c) => c < from && from - c <= 1000);
    check(covered, `no Punto de control before the Pozo at ${from}`);
  }
  for (const { x: from, width } of aguas) {
    const to = from + width;
    check(puntosDeControl.some((c) => c < from && from - c <= 400), `no Punto de control before the Agua at ${from}`);
    for (const c of puntosDeControl.filter((c) => c >= from && c < to))
      check(alturaEn(data, c) !== undefined, `the Punto de control at ${c} is in the air`);
    // Every jump from one support to the next must work wherever the two happen to be.
    const shore = { kind: 'shore', width: 0, dx: 0, dy: 0 };
    const supports = [
      { ...shore, x: from, y: sueloEn(data, from - 1) },
      ...[...plataformasMoviles, ...rocas.map((r) => ({ kind: 'roca', dx: 0, dy: 0, ...r }))]
        .filter((p) => p.x >= from && p.x < to)
        .sort((a, b) => a.x - b.x),
      { ...shore, x: to, y: sueloEn(data, to) },
    ];
    supports.slice(1).forEach((next, i) => {
      const { kind, x, width, y, dx = 0, dy = 0 } = supports[i];
      const widest = next.x + (next.dx ?? 0) - (x + width);
      const narrowest = next.x - (x + width + dx);
      const rise = y + dy + (kind === 'tronco' ? SINK : 0) - next.y;
      check(canRise(rise), `cannot jump up from ${x} to ${next.x}`);
      check(canJump(widest, rise), `cannot jump from ${x} to ${next.x}`);
      // Panda's body is 52 wide and Phaser still lands her over gaps of up to about 70.
      check(narrowest >= 80, `Panda could walk from ${x} to ${next.x}`);
    });
  }
  const roof = techo.map(([fromX, y], i) => ({ fromX, toX: techo[i + 1]?.[0] ?? width, y }));
  // Whether the rock overhead leaves this much free over height y, all the way from..to.
  const headroom = (from: number, to: number, y: number, free: number) =>
    roof.every((r) => r.toX <= from || r.fromX >= to || y - r.y >= free);
  for (const g of ground) check(headroom(g.fromX, g.toX, g.y, 120), `the techo after ${g.fromX} is too low to walk`);
  // A jump rises 137 and Panda's body is 52 tall.
  const JUMP_ROOM = 200;
  for (const { x, width } of [...pozos, ...suelo.slice(1).map(([x]) => ({ x, width: 0 }))]) {
    const [before, after] = [sueloEn(data, x - 1), sueloEn(data, x + width)];
    if (width || after < before) check(headroom(x - 80, x + width + 60, Math.min(before, after), JUMP_ROOM), `no room to jump at ${x}`);
    // Down an Escalón: her whole body, 52 wide and tall, leaves the edge before it starts to fall.
    else check(headroom(x, x + 60, before, 60), `no room to walk off at ${x}`);
  }
  for (const p of platforms) check(headroom(p.x, p.x + p.width, p.y, 195), `no room over the apoyo at ${p.x}`);
  // Those of a trepada: unlike over the Agua, each jump waits for its moment.
  const losas = plataformasMoviles
    .filter((p) => !enAgua(data, p.x))
    .map((p) => ({ from: p.x, to: p.x + p.width + (p.dx ?? 0), y: p.y, firm: false, movil: p }));
  check(new Set(losas.map((s) => s.movil.seconds)).size <= 1, 'the Plataformas móviles of a trepada must share their turn');
  for (const { from, to, y, movil } of losas) {
    check(headroom(from, to, y, 195), `no room over the Plataforma móvil at ${from}`);
    const bottom = y + (movil.dy ?? 0) + APOYO_HEIGHT;
    check(ground.every((g) => g.toX <= from || g.fromX >= to || bottom <= g.y), `the Plataforma móvil at ${from} goes into the ground`);
  }
  // Whether it is all rock at x, from height `top` down to `bottom`.
  const rock = (x: number, top: number, bottom: number) => top >= sueloEn(data, x) || bottom <= techoEn(data, x);
  const asStep = (p: { x: number; y: number; width: number; floja?: boolean }): Step => ({ from: p.x, to: p.x + p.width, y: p.y, firm: !p.floja });
  for (const { x, y, width, height, punta } of pinchos) {
    const [left, right] = [x, x + width];
    const rooted =
      punta === 'abajo'
        ? roof.some((r) => left >= r.fromX && right <= r.toX && r.y === y)
        : rock(punta === 'derecha' ? left - 1 : right, y, y + height) && !rock(punta === 'derecha' ? left : right - 1, y, y + height);
    check(rooted, `the Pinchos at ${x} grow out of no rock`);
    const passable = punta !== 'abajo' || ground.every((g) => g.toX <= left || g.fromX >= right || y + height + 10 <= g.y - 52);
    check(passable, `the Pinchos at ${x} block the way`);
    for (const { from, to, y: top, movil } of [...platforms.map(asStep), ...losas]) {
      const off = right <= from || left >= to || y + height <= top - 52 || y >= top + (movil?.dy ?? 0);
      check(off, `the Pinchos at ${x} are on the apoyo at ${from}`);
    }
  }
  for (const { x, y, punta } of fugas) {
    const [top, bottom] = [y - FUEGO.ancho / 2, y + FUEGO.ancho / 2];
    const rooted =
      punta === 'arriba'
        ? onPath(x) && y === sueloEn(data, x)
        : punta === 'abajo'
          ? Number.isFinite(techoEn(data, x)) && y >= techoEn(data, x)
          : rock(punta === 'derecha' ? x - 1 : x, top, bottom) && !rock(punta === 'derecha' ? x : x - 1, top, bottom);
    check(rooted, `the Fuga at ${x} comes out of nothing`);
  }

  for (const { x: from, width } of sectoresDeRamas) {
    const to = from + width;
    const near = { from, to: from, y: sueloEn(data, from - 1), firm: true };
    const far = { from: to, to, y: sueloEn(data, to), firm: true };
    const ramas = platforms.filter((p) => p.x >= from && p.x < to).map(asStep);
    const crossed = reach([near], [...ramas, far], (s, t) => connects(s, t, []));
    check(crossed.includes(far), `the Sector de Ramas at ${from} cannot be crossed`);
    const before = puntosDeControl.filter((c) => c < from && from - c <= 400);
    check(before.length > 0, `no Punto de control before the Sector de Ramas at ${from}`);
    const inside = puntosDeControl.filter((c) => c >= from && c < to).sort((a, b) => a - b);
    for (const c of inside) {
      check(alturaEn(data, c) !== undefined, `the Punto de control at ${c} is in the air`);
      const rama = platforms.find((p) => c >= p.x && c <= p.x + p.width)!;
      check(!thorns.some((x) => x >= rama.x && x <= rama.x + rama.width), `the Rama of the Punto de control at ${c} has espinas`);
    }
    const marks = [Math.max(...before), ...inside, to];
    marks.slice(1).forEach((c, i) => {
      check(c - marks[i] <= RAMAS_SIN_CONTROL, `too long without a Punto de control after ${marks[i]}`);
    });
  }
  const solids = estorbos.map(({ kind, x }) => {
    const { width, height } = ESTORBOS[kind];
    return { from: x - width / 2, to: x + width / 2, y: sueloEn(data, x) - height, height, firm: true };
  });
  const floor = ground.map(({ fromX, toX, y }) => ({ from: fromX, to: toX, y, firm: true }));
  const walls = [...floor, ...solids];
  // Over the Agua, a Plataforma móvil counts anywhere along its way: the Agua has its own checks.
  const flotantes = plataformasMoviles
    .filter((p) => enAgua(data, p.x))
    .map((p) => ({ from: p.x, to: p.x + p.width + (p.dx ?? 0), y: p.y, firm: false }));
  const steps: Step[] = [...[...floor, ...solids, ...[...platforms, ...rocas].map(asStep), ...flotantes].flatMap((s) => uncovered(s, walls)), ...losas];
  const leads = (s: Step, t: Step) => connects(s, t, walls);
  // From the path just before each Estorbo, over what comes before it.
  for (const { from, to } of solids) {
    const before = steps.filter((s) => s.to <= from || (s.from === from && s.to === to));
    const climbed = reach(before.filter((s) => s.to === from), before, leads).some((s) => s.from === from);
    check(climbed, `Estorbo at ${from} cannot be climbed`);
  }
  // All that Panda gets to from the start, and all from where she can get to the Camita.
  const at = (x: number) => steps.filter((s) => x >= s.from && x <= s.to && s.y === alturaEn(data, x));
  const reached = reach(at(START_X), steps, leads);
  const leaves = reach(at(bedX), steps, (s, t) => leads(t, s));
  check(reached.some((s) => leaves.includes(s)), `the path is cut after ${Math.max(...reached.map((s) => s.to))}`);
  for (const p of platforms.filter((p) => p.colgante))
    check(reached.some((s) => s.from === p.x && s.y === p.y), `the apoyo at ${p.x} is out of reach`);
  for (const s of losas) check(reached.includes(s), `the Plataforma móvil at ${s.from} is out of reach`);
  // After the path: without one of its apoyos, a trepada is first of all cut.
  for (const { x, y } of data.murcielagos) {
    const saliente = platforms.some((p) => p.colgante && x >= p.x && x <= p.x + p.width && y === p.y + APOYO_HEIGHT);
    check(saliente || y === techoEn(data, x), `the Murciélago at ${x} hangs from nothing`);
    // It wakes when Panda, standing, has it near, above her and on screen.
    const middle = y + MURCIELAGO_CUELGA;
    const below = (s: Step) => s.from <= x + MURCIELAGO_SIGHT && s.to >= x - MURCIELAGO_SIGHT && s.y - 32 > middle + 20;
    // In a trepada, from one of its apoyos: from the path above, she is already out.
    const tramo = (at: number) => suelo.filter(([from]) => from <= at).length;
    const trepada = [...platforms.filter((p) => p.colgante).map(asStep), ...losas].filter((s) => below(s) && tramo(s.from) === tramo(x));
    const wakes = (trepada.length ? trepada : reached.filter(below)).some((s) => middle >= Math.min(0, s.y - VISTA_ARRIBA));
    check(wakes, `the Murciélago at ${x} never wakes`);
  }
  // The spec asks for 2 to 3 minutes: the walk alone covers the minimum, with the zigzag of the trepadas.
  check(recorrido() / SPEED >= 120, 'the walk takes under 2 minutes');
  // The least she moves sideways from the start to the Camita, from one step to the nearest point of the next.
  function recorrido() {
    const best = new Map(at(START_X).map((s) => [s, { x: START_X, walked: 0 }]));
    // A step found again by a shorter way goes back to the end of the Map, so that this visits it again.
    for (const [s, { x: from, walked }] of best)
      for (const t of steps) {
        if (!leads(s, t)) continue;
        const x = Math.max(t.from, Math.min(t.to, from));
        const total = walked + Math.abs(x - from);
        if (total >= (best.get(t)?.walked ?? Infinity)) continue;
        best.delete(t);
        best.set(t, { x, walked: total });
      }
    return Math.min(...at(bedX).map((s) => best.get(s)!).map(({ x, walked }) => walked + bedX - x));
  }
  // Getting in counts with the longest jump, getting out only with a comfortable one.
  const couldReach = reach(at(START_X), steps, (s, t) => connects(s, t, walls, couldJump, 0));
  for (const s of couldReach) check(leaves.includes(s), `there is no way out of ${s.from}`);

  // Whole on one stretch: the Caja (84 wide) with where Panda lands out of it, and the Camita (132 wide).
  for (const x of [START_X, ...cajas]) check(onPath(x - 42, x + 96), `the Caja at ${x} is not on firm ground`);
  check(onPath(bedX - 66, bedX + 66), 'the Camita is not on firm ground');
  // What holds up an apoyo comes out of one stretch, below its top.
  const rooted = (p: LevelData['platforms'][number], to: number) =>
    ground.some((g) => p.x >= g.fromX && to <= g.toX && p.y < g.y);
  const hazards = [...gaps.map((g) => [g.x, g.x + g.width]), ...thorns.map((x) => [x - 30, x + 30])];
  // The x of the first apoyo of the chain that leads to x.
  function tramoStart(x: number) {
    let start = x;
    for (const q of [...platforms].sort((a, b) => b.x - a.x))
      if (q.x < start && q.x + q.width >= start - 200) start = q.x;
    return start;
  }
  for (const p of platforms) {
    // Its tree comes up from below the screen, and the Sector has its own checks.
    if (p.kind === 'rama' && enRamas(data, p.x)) continue;
    if (p.colgante) continue;
    const clear = (margin: number, from = p.x, to = p.x + p.width) =>
      hazards.every(([a, b]) => from >= b + margin || to <= a - margin);
    if (p.kind === 'saliente') {
      check(clear(120), `platform at ${p.x} blocks a jump`);
      check(rooted(p, p.x + p.width), `the Saliente at ${p.x} does not stand on one stretch of ground`);
      continue;
    }
    // A Rama is passed through from below, so it may hang over a hazard; its tree may not stand on one.
    check(clear(0, p.x, p.x + 40), `the trunk of the Rama at ${p.x} is on a hazard`);
    check(rooted(p, p.x + 40), `the trunk of the Rama at ${p.x} does not stand on one stretch of ground`);
    // Hazards in the gaps before this Rama count too.
    const start = tramoStart(p.x);
    if (clear(0, start)) continue;
    const covered = puntosDeControl.some((c) => c < start && start - c <= 400);
    check(covered, `no Punto de control before the tramo at ${start}`);
  }
  for (const x of thorns) {
    if (!enRamas(data, x)) check(onPath(x - 30, x + 30), `plant at ${x} is over a Pozo`);
    else {
      const room = 30 + ESPINAS_ROOM;
      const ok = platforms.some((p) => !p.floja && x - p.x >= room && p.x + p.width - x >= room);
      check(ok, `the plant at ${x} is not on a firm Rama with room to jump it`);
    }
  }
  const WALKS = [...gatitos, ...ninos, ...arbustos.flatMap(({ x, walk }) => (walk ? [{ fromX: x - walk, toX: x }] : []))];
  for (const { x } of arbustos) check(onPath(x - 36, x + 36), `Arbusto at ${x} is over a Pozo`);
  for (const { fromX, toX } of WALKS) check(onPath(fromX - 18, toX + 18), `Enemigo at ${fromX} walks over a Pozo`);
  for (const { fromX, toX } of bandurrias.flat()) {
    check(onPath(fromX - 34, toX + 34), `Bandurria at ${fromX} walks over a Pozo`);
    check(thorns.every((x) => x <= fromX - 100 || x >= toX + 100), `Bandurria at ${fromX} is on a plant`);
  }
  const aguaAbierta = (x: number, margin: number) => aguas.some((a) => x - margin > a.x && x + margin < a.x + a.width);
  // Whether a jump straight up from somewhere Panda gets to touches what is at x, y and reaches `radius` around it.
  // A standing Panda's body is 52 tall.
  const inReach = (x: number, y: number, radius: number, standing = reached) =>
    standing.some((s) => x >= s.from && x <= s.to && s.y > y && canRise(s.y - 52 - (y + radius)));
  const firm = reached.filter((s) => s.firm);
  for (const { x, y } of churros) {
    const ok = inReach(x, y, 22, firm);
    check(ok, `the Churro at ${x} is out of reach`);
    check(y - 22 >= techoEn(data, x), `the Churro at ${x} is in the rock`);
  }
  // Over a gap, a Chaqueta amarilla stays above whoever waits there: its flight and body reach 74 to each side and 42 down.
  const supports = [...platforms, ...rocas, ...plataformasMoviles.map((p) => ({ ...p, width: p.width + (p.dx ?? 0) }))];
  for (const { x, y } of chaquetas.filter((c) => enHueco(data, c.x)))
    check(
      supports.every((p) => p.x >= x + 74 || p.x + p.width <= x - 74 || y + 42 <= p.y - 52),
      `the Chaqueta at ${x} comes down on a support`,
    );
  // Its arc and body reach 34 to each side: water no support ever covers.
  const apoyosEnAgua = [...plataformasMoviles, ...rocas.map((r) => ({ dx: 0, ...r }))];
  for (const { x } of truchas)
    check(
      aguaAbierta(x, 40) && apoyosEnAgua.every((p) => x + 34 <= p.x || x - 34 >= p.x + p.width + (p.dx ?? 0)),
      `the Trucha at ${x} has no open Agua to jump from`,
    );
  for (const { x } of teros) check(onPath(x), `something at ${x} is over a Pozo`);
  // Its mound, 48 wide.
  for (const x of topos) check(onPath(x - 24, x + 24), `the Topo at ${x} is over a Pozo`);
  for (const { x, y } of atunes) {
    // Over a gap there is only the Agua or the void, always at the bottom.
    const floorY = enHueco(data, x) ? GROUND_Y : sueloEn(data, x);
    check(y < floorY, `Atún at ${x} is under the ground`);
    check(y - 11 >= techoEn(data, x), `Atún at ${x} is in the rock`);
    // One at walking height must not lead into a plant or a Pozo.
    if (y > floorY - 70)
      check(
        onPath(x) &&
          thorns.every((t) => Math.abs(t - x) >= 80) &&
          // Those of the techo stay over a walking Panda.
          pinchos.every((p) => p.punta === 'abajo' || x <= p.x - 80 || x >= p.x + p.width + 80) &&
          [...data.fogones, ...fugas.filter((f) => f.punta === 'arriba').map((f) => f.x)].every((f) => Math.abs(f - x) >= 80) &&
          data.cortadoras.every((c) => x <= c.fromX - 50 || x >= c.toX + 50),
        `Atún at ${x} is a trap`,
      );
  }
  for (const c of [START_X, ...puntosDeControl]) {
    const feet = alturaEn(data, c)!;
    const safe =
      (enHueco(data, c) || onPath(c - 40, c + 40)) &&
      thorns.every((x) => Math.abs(x - c) >= 150) &&
      // Only those she could touch from there: not under her feet nor above her jump.
      pinchos.every((p) => c <= p.x - 150 || c >= p.x + p.width + 150 || p.y >= feet || p.y + p.height <= feet - JUMP_ROOM) &&
      fugas.map(fuegoDe).every((f) => c <= f.x - 100 || c >= f.x + f.width + 100 || f.y >= feet || f.y + f.height <= feet - JUMP_ROOM) &&
      WALKS.every(({ fromX, toX }) => c <= fromX - 150 || c >= toX + 150) &&
      teros.every(({ x }) => Math.abs(x - c) >= 300) &&
      chaquetas.every(({ x }) => Math.abs(x - c) >= 150) &&
      liebres.every((x) => c >= x + 150 || x - c >= LIEBRE_SIGHT) &&
      topos.every((x) => Math.abs(x - c) >= 150) &&
      bandurrias.flat().every(({ fromX, toX }) => c <= fromX - 150 || c >= toX + 150);
    check(safe, `respawn at ${c} is not safe`);
    check(chimangos.every(({ x }) => x <= c || x - c >= CHIMANGO_SIGHT), `a Chimango takes off on the respawn at ${c}`);
  }

  // From where it takes off to the farthest back Panda can be when they cross; 20 is its body under its middle.
  for (const { x, y } of chimangos)
    check(
      ground.every((g) => g.toX <= x - CHIMANGO_SIGHT || g.fromX >= x || y + 20 <= g.y),
      `the Chimango at ${x} flies through the ground`,
    );

  if (arena) {
    const [from, to] = [arena.x, arena.x + WIDTH];
    check(from > cajas[2] && from - cajas[2] <= 200, 'the third Caja is not just before the Arena');
    check(to <= bedX - 66, 'the Arena has the Camita in sight');
    check(onPath(from, to), 'the Arena is not flat path');
    // All that each thing covers; firm Ramas are the only ones allowed in.
    const cosas = [
      ...thorns.map((x) => [x - 30, x + 30]),
      ...[...pinchos, ...fugas.map(fuegoDe)].map((p) => [p.x, p.x + p.width]),
      ...[...atunes, ...churros, ...(data.secreto ? [data.secreto] : [])].map(({ x }) => [x, x]),
      ...[...WALKS, ...bandurrias.flat(), ...data.cortadoras].map((w) => [w.fromX, w.toX]),
      ...arbustos.map(({ x }) => [x - 36, x + 36]),
      // As far as a Tero dives and a Chaqueta amarilla zigzags.
      ...teros.map(({ x }) => [x - 240, x + 240]),
      ...chaquetas.map(({ x }) => [x - 74, x + 74]),
      ...data.fogones.map((x) => [x - 30, x + 30]),
      ...solids.map((s) => [s.from, s.to]),
      ...liebres.map((x) => [x - LIEBRE_RUN, x]),
      ...topos.map((x) => [x - 24, x + 24]),
      ...data.murcielagos.map(({ x }) => [x - MURCIELAGO_SIGHT, x + MURCIELAGO_SIGHT]),
      // It flies left from its x on.
      ...chimangos.map(({ x }) => [-Infinity, x]).filter(([, x]) => x > from),
      ...platforms.filter((p) => p.floja).map((p) => [p.x, p.x + p.width]),
    ];
    check(cosas.every(([a, b]) => b < from || a > to), 'the Arena is not clear');
  }

  const { secreto } = data;
  if (secreto) {
    const { x, y } = secreto;
    // The object reaches 16 above and below its middle.
    const ok = inReach(x, y, 16);
    check(ok, `the Secreto at ${x} is out of reach`);
  }
  for (const { from, to, y: top, height } of solids) {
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
        atunes.every(({ x, y }) => y < top - 10 || off(x, x, 15)),
      `${at} is on top of something`,
    );
    // Platforms are not to be in the way of the jump; next to a tall Estorbo they are its steps.
    const margin = canRise(height) ? 60 : 0;
    check(platforms.every((p) => off(p.x, p.x + p.width, margin)), `${at} is under a platform`);
  }

  for (const x of liebres) {
    const from = x - LIEBRE_RUN;
    check(onPath(from, x + 30) && solids.every((s) => s.to <= from || s.from >= x + 30), `the Liebre at ${x} has no path to run`);
    // Where Panda meets it, it is the only thing to deal with on the ground.
    const fuegos = [...data.fogones.map((f) => ({ fromX: f, toX: f })), ...data.cortadoras, ...fugas.map((f) => ({ fromX: f.x, toX: f.x }))];
    check(fuegos.every((f) => f.toX <= x - LIEBRE_SIGHT || f.fromX >= x + 30), `the Liebre at ${x} comes out of a Fogón, a Cortadora or a Fuga`);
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

  const fuegosDelPiso = [
    ...data.fogones.map((x) => ({ x, kind: 'Fogón' })),
    ...fugas.filter((f) => f.punta === 'arriba').map(({ x }) => ({ x, kind: 'Fuga' })),
  ];
  for (const { x, kind } of fuegosDelPiso) {
    const open =
      onPath(x - 150, x + 150) &&
      thorns.every((t) => Math.abs(t - x) >= 200) &&
      platforms.every((p) => p.x >= x + 150 || p.x + p.width <= x - 150) &&
      arbustos.every((a) => Math.abs(a.x - x) >= 150) &&
      topos.every((t) => Math.abs(t - x) >= 150) &&
      [...WALKS, ...bandurrias.flat()].every(({ fromX, toX }) => x <= fromX - 150 || x >= toX + 150) &&
      [START_X, ...puntosDeControl].every((c) => Math.abs(c - x) >= 150) &&
      solids.every(({ from, to }) => to <= x - 150 || from >= x + 150);
    check(open, `no room to wait and jump at the ${kind} at ${x}`);
  }

  return { ...data, name, bedX, ground, roof, top: Math.min(0, ...techo.map(([, y]) => y)) };
}

// Tarde and noche give each feature its own stretch, so that no landing ends on the next one.
// A Chimango meets Panda at about its x - 296: at walking height she jumps over it; higher up she stays down,
// so nothing to jump goes near that spot.

// The lago Nahuel Huapi, in three stretches with islands between them.
const kayak = (x: number) => ({ kind: 'kayak' as const, x, y: 460, width: 130, dx: 40, seconds: 3.2 });
// A tabla goes down `dy` and back; the ones with a long way are the ascensores.
const tabla = (x: number, y = 420, dy = 20) => ({ kind: 'tabla' as const, x, y, width: 110, dy, seconds: dy > 20 ? 3.6 : 2.6 });

const TARDE: LevelData = {
  // The last screen is the Arena.
  width: 31600 + WIDTH,
  // 16 Trechos: mesetas, down to the lago, its islands and up to the camping. No two in a row are the same idea.
  suelo: [
    // La meseta, then el bajo.
    [0, 330], [1240, 400], [1700, 470],
    // Los barrancos, then the Derrumbe and entre las copas.
    [3200, 400], [3500, 330], [4680, 400], [5130, 330], [5500, 470],
    // El acantilado, over the muelles.
    [8850, 400], [9150, 330],
    // La isla alta, low under the Mate so its Show has the whole screen.
    [12000, 400], [12450, 470], [13700, 400],
    // La playa.
    [16370, 470], [17500, 400],
    // Terrazas.
    [21060, 470], [21900, 400], [22900, 330], [23900, 260],
    // La hondonada.
    [24500, 470], [25200, 400],
    // Puente sobre el campamento.
    [26750, 260], [27100, 470],
    // Camping de abajo, then último fuego.
    [27950, 330], [28400, 400], [29300, 470], [29640, 400], [30480, 470],
  ],
  techo: [],
  pinchos: [],
  fugas: [],
  aguas: [{ x: 9850, width: 2150 }, { x: 14000, width: 2370 }, { x: 18000, width: 3060 }],
  sectoresDeRamas: [],
  plataformasMoviles: [
    // Muelles.
    kayak(9950), tabla(10210), kayak(10430), tabla(10690), kayak(11250), tabla(11510), kayak(11730),
    // Las rocas: down from the highest one.
    tabla(14980, 320, 60), kayak(15470), tabla(16130, 400),
    // Ascensores.
    kayak(18110), tabla(18370, 360, 60), tabla(18850, 300, 80), tabla(19370, 340, 80), kayak(19590), tabla(19850, 360, 60),
    tabla(20310, 360, 60), kayak(20530), tabla(20790),
  ],
  rocas: [
    { x: 10910, y: 420, width: 240 },
    { x: 14110, y: 390, width: 120 }, { x: 14360, y: 320, width: 110 }, { x: 14600, y: 250, width: 250 },
    { x: 15220, y: 400, width: 120 }, { x: 15740, y: 390, width: 260 },
    { x: 18600, y: 330, width: 120 }, { x: 19080, y: 300, width: 190 }, { x: 20070, y: 360, width: 130 },
  ],
  cascadas: [],
  pozos: [{ x: 1080, width: 160 }, { x: 3900, width: 150 }, { x: 4500, width: 180 }, { x: 5000, width: 130 }, { x: 29500, width: 140 }],
  platforms: [
    ...ramas([
      // Two trees, then over the Derrumbe.
      [6640, 370, 140], [6890, 290, 140],
      // Entre las copas.
      [7750, 370, 160], [8030, 300, 160], [8320, 300, 150], [8600, 240, 150],
      // Up to the Mate, on la isla alta.
      [12650, 370, 140], [12800, 270, 140], [12950, 190, 150],
      // La playa.
      [17120, 370, 140], [17350, 300, 140],
      // Puente sobre el campamento. The second one is firm: there are espinas under it.
      [27210, 260, 130, 'floja'], [27480, 260, 130],
    ]),
    // The ways up: out of la hondonada and out of the campamento.
    { kind: 'saliente', x: 26480, y: 330, width: 180 },
    { kind: 'saliente', x: 27740, y: 400, width: 150 },
  ],
  // Past where a jump into la hondonada comes down, and never where Panda falls from a high way.
  thorns: [700, 2690, 5950, 17860, 24860, 25070, 27580],
  puntosDeControl: [
    900, 3040, 4330, 6300, 9460, 11030, 12200, 13850, 14725, 15870, 16560, 17650, 19175, 20135, 21460, 23050, 24330, 26850, 28150, 29400, 31300,
  ],
  cajas: [9460, 21460, 31300],
  arena: { x: 31350, jefe: 'mochilero' },
  churros: [{ x: 8690, y: 160 }, { x: 14780, y: 100 }, { x: 26900, y: 170 }],
  // High on la isla alta: only a jump from the top Rama gets there.
  secreto: { x: 13025, y: 50, kind: 'mate' },
  // Most mark a high way, one over each Rama without a Churro.
  atunes: [
    ...rowAt(800, 300),
    ...row(2350),
    // Over the Pozos of los barrancos.
    ...arc(3975, 230, 50),
    ...arc(4590, 230, 50),
    ...[
      // From tree to tree and over the Derrumbe.
      [6710, 330], [6960, 250], [7100, 200],
      // Entre las copas.
      [7830, 330], [8110, 260], [8395, 260],
    ].map(([x, y]) => ({ x, y })),
    ...rowAt(9200, 300),
    // Muelles.
    ...arc(10265, 350, 40),
    ...arc(11565, 350, 40),
    ...rowAt(12430, 300),
    ...[
      // Under the Mate.
      [12985, 150], [13065, 150],
      // Las rocas.
      [14170, 350], [14415, 280], [15280, 360], [15800, 350],
      // La playa.
      [17190, 330], [17420, 260],
      // Ascensores.
      [18660, 290], [18905, 230], [19130, 260], [19220, 260], [19425, 270], [20135, 320], [20365, 290],
    ].map(([x, y]) => ({ x, y })),
    ...rowAt(22600, 370),
    ...rowAt(23950, 230),
    // Down the drop into la hondonada.
    { x: 24535, y: 250 }, { x: 24565, y: 340 },
    ...rowAt(25850, 370),
    // Up the pared, over the puente and out of the campamento.
    { x: 26555, y: 290 }, { x: 26780, y: 210 }, { x: 27275, y: 220 }, { x: 27545, y: 220 }, { x: 27815, y: 360 },
    ...arc(29570, 330, 50),
    ...rowAt(29860, 370),
    ...row(30900),
  ],
  gatitos: [
    { fromX: 300, toX: 500 }, { fromX: 1330, toX: 1430 }, { fromX: 2150, toX: 2250 }, { fromX: 3270, toX: 3370 },
    { fromX: 4800, toX: 4950 }, { fromX: 5600, toX: 5750 }, { fromX: 6460, toX: 6640 }, { fromX: 8180, toX: 8400 },
    { fromX: 8920, toX: 9080 }, { fromX: 13400, toX: 13550 }, { fromX: 21620, toX: 21720 }, { fromX: 23210, toX: 23380 },
    { fromX: 27130, toX: 27250 }, { fromX: 27660, toX: 27780 }, { fromX: 28480, toX: 28620 },
  ],
  arbustos: [{ x: 12650, walk: 150 }],
  bandurrias: [
    [{ fromX: 7850, toX: 7920 }, { fromX: 8060, toX: 8130 }],
    [{ fromX: 16720, toX: 16790 }, { fromX: 16860, toX: 16930 }],
  ],
  teros: [{ x: 500, y: 110 }, { x: 2100, y: 170 }, { x: 3650, y: 110 }, { x: 5300, y: 110 }, { x: 7300, y: 170 }],
  // At Panda's height on the path; over the lago, one guards the Churro above whoever stands on its roca.
  chaquetas: [{ x: 1500, y: 350 }, { x: 14880, y: 130 }, { x: 24130, y: 210 }, { x: 29820, y: 350 }],
  estorbos: [{ kind: 'tronco', x: 2900 }, { kind: 'derrumbe', x: 7100 }],
  // Each Cortadora mows back and forth between fromX and toX.
  cortadoras: [{ fromX: 22250, toX: 22420 }, { fromX: 30080, toX: 30200 }],
  // Centre of each Fogón, with open path around it to wait and jump.
  fogones: [23600, 28850, 30750],
  // Each Niño waits at toX and chases Panda without leaving fromX..toX.
  ninos: [
    { fromX: 1850, toX: 2050 }, { fromX: 4100, toX: 4180 }, { fromX: 7360, toX: 7580 }, { fromX: 13000, toX: 13200 },
    { fromX: 25500, toX: 25700 }, { fromX: 30980, toX: 31150 },
  ],
  // Where each takes off, flying left in a straight line at height y.
  chimangos: [{ x: 2696, y: 445 }, { x: 5900, y: 250 }, { x: 26000, y: 270 }],
  // The first one, on la playa.
  liebres: [17460, 26130],
  topos: [],
  truchas: [],
  murcielagos: [],
};

// A sierra: pilares, abismos and a river that climbs. No two Trechos in a row are the same idea.
const flota = (x: number, y: number) => ({ kind: 'tronco' as const, x, y, width: 130, dx: 40, seconds: 2.6 });

const NOCHE: LevelData = {
  // The last screen is the Arena.
  width: 31600 + WIDTH,
  suelo: [
    [0, 470],
    // Pilares, then la cornisa.
    [700, 400], [1200, 330], [1530, 260], [1900, 400], [2210, 330], [2900, 400],
    // El Derrumbe, then el cañadón.
    [3500, 470], [5750, 400], [6050, 330], [6400, 470],
    // Dientes con espinas.
    [7300, 330], [7800, 400], [8100, 330], [8400, 400], [8600, 330], [8850, 260],
    // Tres abismos, then the Copas con espinas.
    [9350, 400], [9740, 330], [10190, 470],
    // Puente sobre espinas.
    [13760, 330], [14300, 470], [15300, 330],
    // Pilares finos, then the Copas altas.
    [15840, 260], [16140, 330], [16490, 470], [16780, 400], [17080, 330],
    // El río, la represa, la cascada, los rápidos and la última caída, each to a bank at another height.
    [20900, 470], [22652, 400], [24094, 330], [26160, 260], [28310, 400],
    // A dormir.
    [30535, 470],
  ],
  techo: [],
  pinchos: [],
  fugas: [],
  aguas: [
    { x: 21450, width: 1202 }, { x: 22892, width: 1202 }, { x: 24900, width: 1260 }, { x: 26400, width: 1910 }, { x: 29000, width: 1535 },
  ],
  sectoresDeRamas: [{ x: 11330, width: 2430 }, { x: 17600, width: 3300 }],
  plataformasMoviles: [
    // El río.
    flota(21532, 456), flota(21966, 260), flota(22400, 456), flota(22974, 360), flota(23408, 260), flota(23842, 360),
    // La cascada.
    flota(25200, 330), flota(25675, 190),
    // Los rápidos, level with the Agua.
    flota(26490, 456), flota(26745, 456), flota(27000, 456), flota(27545, 456), flota(27800, 456), flota(28055, 456),
    // La última caída.
    flota(29280, 260), flota(29830, 290), flota(30280, 456),
  ],
  rocas: [
    { x: 21784, y: 360, width: 100 }, { x: 22218, y: 360, width: 100 }, { x: 23226, y: 260, width: 100 }, { x: 23660, y: 360, width: 100 },
    { x: 24990, y: 260, width: 100 }, { x: 25465, y: 250, width: 100 }, { x: 25970, y: 260, width: 100 },
    // The only rest in the rápidos.
    { x: 27260, y: 420, width: 200 },
    { x: 29090, y: 330, width: 100 }, { x: 29540, y: 190, width: 200 }, { x: 30080, y: 380, width: 100 },
  ],
  // Behind the high part of each climb; the rápidos have none.
  cascadas: [
    { x: 21750, y: 260, width: 520 }, { x: 23192, y: 260, width: 520 }, { x: 25440, y: 190, width: 520 }, { x: 29380, y: 190, width: 520 },
  ],
  pozos: [
    { x: 1060, width: 140 }, { x: 1390, width: 140 }, { x: 1700, width: 200 }, { x: 2080, width: 130 },
    { x: 9150, width: 200 }, { x: 9600, width: 140 }, { x: 10000, width: 190 },
    { x: 15700, width: 140 }, { x: 15980, width: 160 }, { x: 16290, width: 200 }, { x: 16650, width: 130 }, { x: 16940, width: 140 },
  ],
  platforms: [
    ...ramas([
      // Three trees over espinas, then over the Derrumbe.
      [4720, 370, 150], [4950, 290, 140], [5150, 210, 130],
      // El cañadón.
      [6510, 330, 130, 'floja'], [6780, 270, 150], [7060, 330, 130, 'floja'],
      // Copas con espinas.
      [11450, 390, 145], [11715, 320, 100, 'floja'], [11980, 390, 240], [12340, 320, 100, 'floja'], [12560, 250, 160],
      [12885, 320, 100, 'floja'], [13150, 390, 240], [13510, 330, 110],
      // Puente sobre espinas: the floja is over clear ground. The Báculo is over the last one.
      [14430, 330, 160], [14700, 330, 100, 'floja'], [14900, 330, 170],
      // Copas altas.
      [17720, 260, 145], [17985, 200, 100, 'floja'], [18250, 270, 240], [18655, 340, 100, 'floja'], [18920, 410, 160],
      [19200, 340, 100, 'floja'], [19420, 270, 100], [19640, 200, 100, 'floja'], [19905, 270, 240], [20310, 340, 160], [20635, 400, 100],
    ]),
    // The ways out of the cañadón and from under the puente.
    { kind: 'saliente', x: 7070, y: 400, width: 150 },
    { kind: 'saliente', x: 15150, y: 400, width: 110 },
  ],
  thorns: [
    4390, 4830, 5060, 7970, 8570, 10920,
    // On the longest Ramas.
    12100, 13270, 18370, 20025,
    // Below the firm Ramas of the puente, never where Panda falls.
    14510, 14980,
  ],
  puntosDeControl: [
    880, 1300, 2280, 3650, 4620, 6250, 8980, 9830, 11180, 12640, 14120, 15500, 16215, 17400, 19000, 20390, 21150, 22772, 24180,
    24800, 26280, 27360, 28850, 31300,
  ],
  cajas: [11180, 21150, 31300],
  arena: { x: 31350, jefe: 'veterinario' },
  churros: [{ x: 8900, y: 170 }, { x: 13565, y: 200 }, { x: 19470, y: 130 }, { x: 25515, y: 100 }, { x: 29640, y: 60 }],
  secreto: { x: 15000, y: 140, kind: 'baculo' },
  atunes: [
    ...row(200),
    // Over the Pozos of the pilares.
    ...arc(1130, 310, 50), ...arc(1460, 240, 50), ...arc(2145, 310, 50),
    ...rowAt(3560, 440),
    ...[
      // From tree to tree and over the Derrumbe.
      [4800, 340], [5020, 260], [5215, 180], [5340, 190],
      // Over the Ramas of the cañadón.
      [6575, 290], [6855, 230], [7125, 290],
    ].map(([x, y]) => ({ x, y })),
    // Over the espinas of the dientes.
    ...arc(7950, 300, 50), ...arc(8500, 300, 50),
    // Over the first two abismos.
    ...arc(9250, 190, 40), ...arc(9670, 310, 50),
    ...rowAt(10250, 440),
    ...[
      // Copas con espinas, high over the plants.
      [11522, 350], [11765, 280], [12100, 280], [12390, 280], [12640, 210], [12935, 280], [13270, 280],
      // Puente sobre espinas.
      [14510, 290], [14750, 290],
    ].map(([x, y]) => ({ x, y })),
    // Pilares finos.
    ...arc(15770, 240, 50), ...arc(17010, 310, 50),
    ...[
      // Copas altas.
      [17792, 220], [18035, 160], [18370, 160], [18705, 300], [19000, 370], [19250, 300], [19690, 160], [20025, 160], [20390, 300],
      [20685, 360],
      // Over the rocas of the river, and the troncos of the rápidos.
      [21834, 300], [22268, 300], [23276, 200], [23710, 300], [25040, 200], [26020, 200], [26575, 390], [27085, 390], [27360, 360],
      [27630, 390], [28140, 390], [29140, 270], [30130, 320],
    ].map(([x, y]) => ({ x, y })),
    ...row(31150),
  ],
  gatitos: [
    { fromX: 350, toX: 500 }, { fromX: 2950, toX: 3050 }, { fromX: 5550, toX: 5650 }, { fromX: 6600, toX: 6750 },
    { fromX: 7450, toX: 7600 }, { fromX: 13850, toX: 13950 }, { fromX: 14690, toX: 14840 }, { fromX: 17150, toX: 17230 },
    { fromX: 28450, toX: 28650 }, { fromX: 30700, toX: 30900 },
  ],
  arbustos: [{ x: 3420, walk: 150 }],
  bandurrias: [[{ fromX: 6820, toX: 6890 }, { fromX: 6950, toX: 7020 }]],
  teros: [{ x: 450, y: 170 }, { x: 5900, y: 120 }, { x: 7600, y: 110 }, { x: 8300, y: 110 }, { x: 31000, y: 170 }],
  // One on the cornisa; then one guards each Churro over a gap, above Panda's head.
  chaquetas: [{ x: 2810, y: 280 }, { x: 13635, y: 230 }, { x: 19550, y: 130 }, { x: 25380, y: 130 }, { x: 29740, y: 90 }],
  estorbos: [{ kind: 'derrumbe', x: 5340 }],
  cortadoras: [{ fromX: 3890, toX: 4060 }, { fromX: 10500, toX: 10670 }],
  fogones: [2530, 24420],
  ninos: [{ fromX: 600, toX: 680 }, { fromX: 5850, toX: 5950 }, { fromX: 30950, toX: 31150 }],
  // The first crosses the climb to the Derrumbe.
  chimangos: [{ x: 5346, y: 170 }, { x: 31000, y: 340 }],
  liebres: [],
  topos: [],
  // Each between two supports, to meet Panda in mid jump.
  truchas: [
    { x: 22177, y: 230 }, { x: 22359, y: 330 }, { x: 23185, y: 230 }, { x: 23619, y: 230 }, { x: 25159, y: 230 }, { x: 25620, y: 160 },
    { x: 26703, y: 400 }, { x: 26958, y: 400 }, { x: 27503, y: 390 }, { x: 27758, y: 400 }, { x: 28013, y: 400 },
    { x: 29239, y: 230 }, { x: 29789, y: 160 }, { x: 30039, y: 260 }, { x: 30239, y: 350 },
  ],
  murcielagos: [],
};

// The slabs that hang in la caldera. They share one turn, so that the moment to jump between two comes back in each.
const losa = (x: number, y: number, width: number, way: { dx?: number; dy?: number; desfase?: number }) => ({ kind: 'losa' as const, x, y, width, seconds: 5, ...way });

// The approved map, with what is still to be built: .scratch/cueva/diseno.md.
const CUEVA: LevelData = {
  width: 29760,
  suelo: [
    // La boca, then techo bajo.
    [0, 470], [2250, 400],
    // Columnas.
    [3940, 330], [4520, 400],
    // La pared con dientes, el jardín de hongos and colgados.
    [5700, 260], [6300, 330], [7300, 400],
    // La corrida.
    [8670, 470],
    // Up la garganta to el balcón, up la chimenea to la cornisa, and up el pozo negro to la cima.
    [11860, 50], [13760, -1210], [15800, -1630],
    // La bajada.
    [16700, -1420], [17050, -1210], [17450, -930],
    // Tres caños, fuego sobre el vacío and down to la laguna de hongos.
    [20100, -1000], [21630, -930], [22180, -860], [22600, -720], [23000, -440], [23250, -160],
    // Up la caldera to the examen, then la gran bajada.
    [24300, -1330], [26800, -970], [27100, -610], [27400, -250], [27700, 110], [28000, 470],
  ],
  techo: [
    [0, 150], [1700, 300], [2100, 120], [2640, 230], [2900, 60], [4150, 120], [4230, 30], [5300, -60], [6400, -200], [7300, 120],
    [9300, 300], [9700, 150],
    // Each trepada has it low enough for its last apoyo to see the Murciélago that hangs there.
    [11000, -160],
    // Up over la chimenea and la cornisa, then over el pozo negro and la cima.
    [11860, -280], [12760, -1430], [13760, -1530], [14350, -1380], [14650, -1530], [15000, -1860], [15800, -1960],
    // La bajada. Its end is past the edge she walks off, or it would stop her there.
    [16700, -1840], [17120, -1390], [17280, -1640], [17600, -1250],
    // Low for the Pinchos and the caño of tres caños, high over the void.
    [18980, -1110], [19220, -1250], [19480, -1110], [19960, -1300], [20800, -1280], [22600, -1200],
    // The wall of la caldera, with the way in under it: with the Alas nobody gets round the trepada.
    [23420, -282], [23500, -1550], [24300, -1660],
    [25000, -1500], [25300, -1660], [27100, -1300], [27400, -940], [27700, -580], [28000, -220],
  ],
  pinchos: [
    { x: 1720, y: 300, width: 360, height: 20, punta: 'abajo' },
    { x: 2660, y: 230, width: 220, height: 20, punta: 'abajo' },
    // Before the third Pozo: jump from the very edge.
    { x: 4160, y: 120, width: 65, height: 30, punta: 'abajo' },
    // At the foot of the pared.
    { x: 5680, y: 345, width: 20, height: 50, punta: 'izquierda' },
    { x: 9320, y: 300, width: 360, height: 20, punta: 'abajo' },
    // La garganta.
    { x: 11000, y: -20, width: 20, height: 170, punta: 'derecha' },
    { x: 11840, y: 190, width: 20, height: 140, punta: 'izquierda' },
    // La chimenea, up both walls.
    { x: 12760, y: -440, width: 20, height: 160, punta: 'derecha' },
    { x: 13740, y: -500, width: 20, height: 80, punta: 'izquierda' },
    { x: 13740, y: -720, width: 20, height: 100, punta: 'izquierda' },
    { x: 12760, y: -780, width: 20, height: 220, punta: 'derecha' },
    { x: 13740, y: -1080, width: 20, height: 80, punta: 'izquierda' },
    { x: 12760, y: -985, width: 20, height: 85, punta: 'derecha' },
    // Over the Liebre of la cornisa.
    { x: 14370, y: -1380, width: 260, height: 20, punta: 'abajo' },
    // El pozo negro.
    { x: 15000, y: -1700, width: 20, height: 170, punta: 'derecha' },
    { x: 15780, y: -1520, width: 20, height: 140, punta: 'izquierda' },
    // La bajada. Not from the very corner of the rock, which she slides down when she walks off the first drop.
    { x: 17150, y: -1390, width: 120, height: 20, punta: 'abajo' },
    // El primer silbido, then between the first two caños.
    { x: 18990, y: -1110, width: 220, height: 20, punta: 'abajo' },
    { x: 19760, y: -1110, width: 180, height: 20, punta: 'abajo' },
    // La caldera.
    { x: 23500, y: -720, width: 20, height: 140, punta: 'derecha' },
    { x: 24280, y: -930, width: 20, height: 110, punta: 'izquierda' },
    // Over a Niño.
    { x: 25020, y: -1500, width: 260, height: 20, punta: 'abajo' },
  ],
  fugas: [
    // The first one, alone.
    { x: 18750, y: -930, punta: 'arriba' },
    // Tres caños, one at a time.
    { x: 19600, y: -1110, punta: 'abajo', desfase: 0.5 },
    { x: 20100, y: -965, punta: 'izquierda' },
    { x: 20420, y: -1000, punta: 'arriba', desfase: 0.4 },
    // Fuego sobre el vacío: out of a caño that hangs over the first Pozo and over the third.
    { x: 20975, y: -1150, punta: 'abajo' },
    { x: 21250, y: -1000, punta: 'arriba', desfase: 0.6 },
    { x: 22090, y: -1080, punta: 'abajo', desfase: 0.3 },
    // La caldera, a third of a turn apart.
    { x: 23500, y: -300, punta: 'derecha' },
    { x: 24300, y: -465, punta: 'izquierda', desfase: 1 / 3 },
    { x: 24300, y: -1005, punta: 'izquierda', desfase: 2 / 3 },
    // El examen.
    { x: 26010, y: -1330, punta: 'arriba' },
  ],
  aguas: [],
  sectoresDeRamas: [],
  // La caldera: to and fro, up and down, to and fro, and the two of the last crossing in opposite ways.
  plataformasMoviles: [
    losa(23730, -340, 110, { dx: 140 }),
    losa(24010, -700, 120, { dy: 180, desfase: 0.5 }),
    losa(23860, -880, 120, { dx: 170 }),
    losa(23560, -1150, 120, { dx: 160, desfase: 0.5 }),
    losa(23920, -1240, 120, { dx: 210 }),
  ],
  rocas: [],
  cascadas: [],
  pozos: [
    { x: 3250, width: 150 }, { x: 3800, width: 140 }, { x: 4340, width: 180 }, { x: 8500, width: 170 }, { x: 15180, width: 620 },
    // Fuego sobre el vacío, then the one of the examen.
    { x: 20900, width: 150 }, { x: 21450, width: 180 }, { x: 22000, width: 180 }, { x: 26200, width: 150 },
  ],
  platforms: [
    // Up the pared, then el jardín.
    { kind: 'saliente', x: 5450, y: 330, width: 160 },
    { kind: 'saliente', x: 6450, y: 225, width: 160 },
    { kind: 'saliente', x: 6720, y: 120, width: 180 },
    // La laguna de hongos.
    { kind: 'saliente', x: 22750, y: -825, width: 160 },
    ...trepada([
      // La garganta.
      [11510, 365, 180], [11230, 260, 200], [11540, 155, 200],
      // La chimenea, with a rest at the fifth and at the tenth.
      [12840, -47, 180], [13060, -144, 180], [13360, -241, 220], [13620, -338, 140], [12900, -435, 610],
      [13620, -532, 140], [13310, -629, 280], [13000, -726, 200], [12760, -823, 140], [13010, -920, 320],
      [13440, -1017, 140], [13620, -1114, 140],
      // The repisa of the Burbujero, a detour from the second rest.
      [12760, -1017, 130],
      // El pozo negro.
      [15280, -1294, 140], [15530, -1378, 140], [15290, -1462, 140], [15540, -1546, 150],
      // La caldera, with a rest at the third. The other five move.
      [23500, -250, 120], [23990, -430, 310], [23500, -790, 620], [24170, -970, 130], [23920, -1060, 140],
    ]),
  ],
  thorns: [],
  // On its repisa, in la chimenea.
  secreto: { x: 12815, y: -1067, kind: 'burbujero' },
  puntosDeControl: [3050, 3590, 4660, 5400, 6250, 7150, 8370, 10700, 12050, 13900, 14850, 15980, 18000, 20650, 21720, 22300, 23400, 24480, 25850, 28500],
  cajas: [10700, 18000, 28500],
  arena: { x: 28550, jefe: 'perro' },
  // In el jardín, over the first rest of la chimenea, over el pozo negro and over la laguna.
  churros: [{ x: 6810, y: -20 }, { x: 12960, y: -570 }, { x: 15360, y: -1600 }, { x: 22830, y: -965 }],
  atunes: [
    ...row(400), ...row(1150),
    // At walking height, under the Pinchos.
    ...row(1980), ...rowAt(2720, 370),
    // Over the first two Pozos.
    ...arc(3325, 330, 50), { x: 3830, y: 290 }, { x: 3900, y: 250 },
    // Up the pared.
    { x: 5490, y: 290 }, { x: 5570, y: 290 }, { x: 5655, y: 230 }, { x: 5790, y: 230 },
    // El jardín.
    { x: 6500, y: 185 }, { x: 6560, y: 185 }, { x: 6750, y: 80 }, { x: 6865, y: 80 }, ...rowAt(6950, 300),
    // Colgados, and over its Pozo.
    ...rowAt(7400, 370), { x: 8585, y: 290 },
    ...row(10480),
    ...[
      // La garganta.
      [11570, 325], [11630, 325], [11330, 220], [11640, 115],
      // El balcón.
      [12120, 20], [12165, 20], [12210, 20], [12650, 20],
      // La chimenea, one over each apoyo that leads up.
      [12930, -87], [13150, -184], [13470, -281], [13670, -378], [13200, -475], [13670, -572],
      [13450, -669], [13100, -766], [12850, -863], [13170, -960], [13510, -1057], [13670, -1154],
      // La cornisa.
      [14000, -1240], [14045, -1240], [14090, -1240], [14135, -1240], [14180, -1240],
      // El pozo negro.
      [15350, -1334], [15600, -1418], [15615, -1586],
    ].map(([x, y]) => ({ x, y })),
    // La cima, then down the first drop and the last.
    ...rowAt(16100, -1660), ...rowAt(16400, -1660),
    { x: 16790, y: -1620 }, { x: 16830, y: -1550 }, { x: 17560, y: -1135 }, { x: 17620, y: -1030 },
    // El primer silbido, then after the second caño and over each Pozo.
    ...rowAt(18400, -960), ...rowAt(20180, -1030),
    { x: 20975, y: -1080 }, { x: 21540, y: -1080 }, { x: 22090, y: -1010 },
    // La laguna.
    { x: 22790, y: -865 }, { x: 22870, y: -865 }, ...rowAt(23050, -470),
    ...[
      // La caldera, one over each apoyo.
      [23560, -290], [23855, -380], [24060, -470], [24070, -640], [23700, -830], [24005, -920], [24235, -1010], [23990, -1100],
      [23700, -1190], [24085, -1280],
      // El examen.
      [24600, -1360], [26275, -1430],
    ].map(([x, y]) => ({ x, y })),
    // La gran bajada: down each drop, as she falls when she walks off.
    ...[[26800, -1330], [27100, -970], [27400, -610], [27700, -250], [28000, 110]].flatMap(([x, y]) => [
      { x: x + 115, y: y + 55 }, { x: x + 180, y: y + 220 },
    ]),
  ],
  gatitos: [],
  arbustos: [],
  bandurrias: [],
  teros: [],
  chaquetas: [],
  estorbos: [],
  cortadoras: [],
  fogones: [],
  ninos: [
    { fromX: 4900, toX: 5250 }, { fromX: 10250, toX: 10420 }, { fromX: 12300, toX: 12500 }, { fromX: 17680, toX: 17820 },
    { fromX: 24950, toX: 25150 }, { fromX: 26480, toX: 26640 },
  ],
  chimangos: [],
  // The first two, under the Pinchos: no jumping them.
  liebres: [10050, 14680, 25700],
  topos: [800, 1900, 2380, 4180, 6050, 8120, 8950, 9820, 16950, 17200, 19100, 21880, 24850, 25460],
  truchas: [],
  murcielagos: [
    { x: 7650, y: 120 }, { x: 8180, y: 120 },
    // La garganta, la chimenea and el pozo negro.
    { x: 11620, y: -160 }, { x: 13450, y: -411 }, { x: 13100, y: -896 }, { x: 13400, y: -1430 }, { x: 15460, y: -1860 },
    { x: 17320, y: -1640 }, { x: 21540, y: -1280 }, { x: 23700, y: -1550 }, { x: 24700, y: -1660 }, { x: 26275, y: -1660 },
  ],
};

export const LEVELS: Level[] = [
  defineLevel('día', DIA),
  defineLevel('tarde', TARDE),
  defineLevel('noche', NOCHE),
  defineLevel('cueva', CUEVA),
];
