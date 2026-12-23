// The Pantallas of the Supervivencia, from the sketches in .scratch/supervivencia/pantallas.html. No Phaser.
import { APOYO_HEIGHT, GROUND_Y, sinIdaYVuelta, WIDTH, type Level } from './level';

// In the same shape as a level, so that what draws and moves the levels serves here too.
export type Pantalla = Level & { inicio: number; velocidad: number; espejada: boolean };

// apoyos: [x, y, width]; a floja one is a Rama floja. The losa goes to `hasta` and back. suelo: the stretches of
// ground, with a Pozo wherever there is none. Walkers: [x, y of its feet, fromX, toX]. Flyers: [x, y of its middle].
// Liebres: [x, y of its feet]. Murciélagos: [x, y of what they hang from]. Topos: x.
// Bandurrias: [fromX, toX], on the ground. Chimangos: [x off screen where it comes in, the height it flies at].
type Point = [number, number];
type Walker = [number, number, number, number];
type Diseno = {
  inicio: number;
  apoyos: [number, number, number, 'floja'?][];
  losa?: [x: number, y: number, width: number, hasta: number];
  suelo?: [number, number][];
  gatitos: Walker[];
  ninos?: Walker[];
  topos?: number[];
  teros?: Point[];
  chaquetas?: Point[];
  liebres?: Point[];
  murcielagos?: Point[];
  bandurrias?: Point[];
  chimangos?: Point[];
  churro?: Point;
  // Added by hand up to 12, in the order the Vueltas take them.
  mas: Mas[];
};
type Tipo = Exclude<keyof Diseno, 'inicio' | 'apoyos' | 'losa' | 'suelo' | 'churro' | 'mas'>;
type Mas = { [T in Tipo]: [T, NonNullable<Diseno[T]>[number]] }[Tipo];

const DISENOS: Diseno[] = [
  // El claro.
  {
    inicio: 100,
    apoyos: [[100, 350, 260], [600, 350, 260], [350, 230, 260]],
    gatitos: [[320, 350, 120, 340], [820, 350, 620, 840], [560, 230, 370, 590]],
    mas: [
      ['ninos', [700, 470, 500, 940]], ['chimangos', [990, 290]], ['topos', 860], ['chaquetas', [480, 130]], ['teros', [800, 120]],
      ['ninos', [470, 230, 370, 590]], ['bandurrias', [600, 760]], ['topos', 380], ['liebres', [920, 470]],
    ],
  },
  // La escalera.
  {
    inicio: 100,
    apoyos: [[60, 350, 300], [330, 230, 300], [600, 110, 300]],
    gatitos: [[800, 470, 500, 900], [320, 350, 80, 340], [590, 230, 350, 610]],
    ninos: [[850, 110, 620, 880]],
    mas: [
      ['chaquetas', [200, 190]], ['topos', 420], ['chimangos', [990, 170]], ['teros', [150, 120]],
      ['ninos', [580, 230, 350, 610]], ['liebres', [920, 470]], ['chaquetas', [780, 290]], ['bandurrias', [600, 720]],
    ],
  },
  // El puente.
  {
    inicio: 100,
    apoyos: [[0, 350, 280], [680, 350, 280], [240, 230, 480]],
    // The first one is 20 px right of its sketch, which was too close to Panda.
    gatitos: [[260, 350, 20, 260], [920, 350, 700, 940]],
    ninos: [[600, 230, 260, 700]],
    topos: [400, 700],
    churro: [480, 200],
    mas: [
      ['teros', [480, 110]], ['chaquetas', [820, 180]], ['bandurrias', [500, 620]], ['ninos', [900, 470, 760, 940]],
      ['teros', [150, 120]], ['liebres', [700, 230]], ['chimangos', [990, 290]],
    ],
  },
  // El nido.
  {
    inicio: 100,
    apoyos: [[360, 350, 240], [80, 230, 240], [640, 230, 240], [360, 110, 240]],
    gatitos: [[300, 230, 100, 300], [860, 230, 660, 860]],
    topos: [620],
    teros: [[400, 190], [860, 120]],
    mas: [
      ['chaquetas', [480, 290]], ['ninos', [800, 470, 660, 940]], ['chimangos', [990, 170]], ['bandurrias', [400, 520]],
      ['murcielagos', [200, 254]], ['ninos', [580, 350, 370, 590]], ['chaquetas', [740, 330]],
    ],
  },
  // Las dos torres.
  {
    inicio: 480,
    apoyos: [[60, 350, 220], [60, 230, 220], [60, 110, 220], [680, 350, 220], [680, 230, 220], [680, 110, 220]],
    gatitos: [[240, 350, 80, 260], [860, 350, 700, 880]],
    ninos: [[170, 110, 80, 260], [790, 110, 700, 880]],
    chaquetas: [[400, 250], [560, 170]],
    mas: [
      ['chimangos', [990, 290]], ['teros', [480, 90]], ['gatitos', [260, 230, 80, 260]], ['topos', 800], ['bandurrias', [720, 840]],
      ['murcielagos', [645, 0]],
    ],
  },
  // La pista.
  {
    inicio: 100,
    apoyos: [[0, 350, 740], [220, 230, 740], [0, 110, 740]],
    liebres: [[900, 470], [920, 230]],
    gatitos: [[600, 350, 300, 720], [500, 110, 200, 720]],
    chaquetas: [[850, 130]],
    ninos: [[150, 110, 20, 300]],
    mas: [
      ['liebres', [720, 350]], ['bandurrias', [600, 760]], ['topos', 360], ['teros', [850, 290]], ['chaquetas', [350, 180]],
      ['chimangos', [990, 290]],
    ],
  },
  // Los Murciélagos.
  {
    inicio: 100,
    apoyos: [[100, 350, 180], [390, 350, 180], [680, 350, 180], [245, 230, 180], [535, 230, 180]],
    gatitos: [],
    // Those on the ceiling hang between what is written up there, mirrored or not.
    murcielagos: [[335, 254], [645, 0], [315, 0]],
    topos: [480, 800],
    ninos: [[800, 350, 700, 840]],
    churro: [335, 200],
    mas: [
      ['murcielagos', [770, 374]], ['chimangos', [990, 290]], ['chaquetas', [480, 130]], ['murcielagos', [480, 374]],
      ['bandurrias', [560, 700]], ['topos', 640],
    ],
  },
  // Ramas flojas.
  {
    inicio: 100,
    apoyos: [[60, 350, 240], [360, 350, 240, 'floja'], [660, 350, 240], [210, 230, 240, 'floja'], [510, 230, 240, 'floja'], [360, 110, 240]],
    teros: [[130, 170], [830, 170]],
    chaquetas: [[480, 302]],
    gatitos: [[260, 350, 80, 280], [860, 350, 680, 880]],
    ninos: [[560, 110, 380, 580]],
    topos: [620],
    mas: [
      ['chimangos', [990, 170]], ['ninos', [900, 470, 700, 940]], ['murcielagos', [480, 134]], ['bandurrias', [340, 460]],
      ['topos', 820],
    ],
  },
  // El Pozo.
  {
    inicio: 80,
    suelo: [[0, 340], [620, 960]],
    apoyos: [[390, 350, 180], [100, 230, 240], [620, 230, 240], [360, 110, 240]],
    ninos: [[900, 470, 640, 940]],
    topos: [720],
    gatitos: [[310, 230, 120, 320]],
    chimangos: [[990, 170]],
    teros: [[480, 290]],
    murcielagos: [[645, 0]],
    chaquetas: [[200, 130]],
    mas: [
      ['gatitos', [580, 110, 380, 580]], ['chaquetas', [780, 130]], ['topos', 300], ['murcielagos', [740, 254]],
      ['bandurrias', [700, 820]],
    ],
  },
  // La losa.
  {
    inicio: 100,
    apoyos: [[0, 350, 220], [740, 350, 220], [300, 110, 360]],
    losa: [240, 230, 140, 580],
    chaquetas: [[200, 182], [770, 182]],
    murcielagos: [[430, 134]],
    gatitos: [],
    bandurrias: [[560, 700]],
    ninos: [[900, 350, 760, 940]],
    liebres: [[920, 470]],
    topos: [480],
    mas: [
      ['gatitos', [780, 350, 760, 940]], ['teros', [850, 90]], ['chimangos', [990, 290]], ['murcielagos', [560, 134]],
      ['ninos', [400, 110, 320, 640]],
    ],
  },
  // Las piedritas.
  {
    inicio: 100,
    apoyos: [
      [60, 350, 120], [300, 350, 120], [540, 350, 120], [780, 350, 120], [180, 230, 120], [420, 230, 120], [660, 230, 120],
      [60, 110, 120], [300, 110, 120], [540, 110, 120], [780, 110, 120],
    ],
    gatitos: [],
    teros: [[120, 190], [850, 190]],
    chaquetas: [[360, 302], [600, 180]],
    murcielagos: [[645, 0]],
    topos: [740],
    chimangos: [[990, 170]],
    liebres: [[920, 470]],
    churro: [360, 80],
    mas: [
      ['chaquetas', [480, 170]], ['murcielagos', [840, 134]], ['bandurrias', [540, 660]], ['murcielagos', [600, 134]],
    ],
  },
  // Todos juntos.
  {
    inicio: 230,
    suelo: [[180, 780]],
    apoyos: [[0, 350, 200], [320, 350, 320], [760, 350, 200], [130, 230, 240], [590, 230, 240], [330, 110, 300]],
    gatitos: [[350, 230, 150, 350]],
    bandurrias: [[500, 640]],
    ninos: [[800, 230, 610, 810]],
    topos: [620],
    liebres: [[740, 470]],
    teros: [[860, 170]],
    chaquetas: [[480, 190]],
    murcielagos: [[315, 0], [355, 134]],
    mas: [
      ['chimangos', [990, 290]], ['ninos', [580, 110, 340, 620]], ['topos', 470],
    ],
  },
];

const walkers = (list: Walker[] = []) => list.map(([x, y, fromX, toX]) => ({ x, y, fromX, toX }));
const points = (list: Point[] = []) => list.map(([x, y]) => ({ x, y }));

// From the second Vuelta on.
const VELOCIDADES = [1, 1.15, 1.3, 1.45, 1.6];
const ENEMIGOS = 12;

// The one list of the kinds of Enemigo, with where each is in a Pantalla. A kind left out does not type-check.
const ENEMIGOS_DE: Record<Tipo, (p: Pantalla) => unknown[]> = {
  gatitos: (p) => p.gatitos,
  ninos: (p) => p.ninos,
  topos: (p) => p.topos,
  teros: (p) => p.teros,
  chaquetas: (p) => p.chaquetas,
  liebres: (p) => p.liebresDePantalla!,
  murcielagos: (p) => p.murcielagos,
  bandurrias: (p) => p.bandurrias.flat(),
  chimangos: (p) => p.chimangos,
};

export const cuantosEnemigos = (p: Pantalla) => Object.values(ENEMIGOS_DE).reduce((n, de) => n + de(p).length, 0);

const delBoceto = (d: Diseno) => (Object.keys(ENEMIGOS_DE) as Tipo[]).reduce((n, tipo) => n + (d[tipo]?.length ?? 0), 0);

// The first `cuantos` Enemigos of a design, and no fewer than those of its sketch.
function conEnemigos(boceto: Diseno, cuantos: number) {
  const d = { ...boceto };
  for (const [tipo, enemigo] of d.mas.slice(0, Math.max(0, cuantos - delBoceto(boceto)))) d[tipo] = [...(d[tipo] ?? []), enemigo] as never;
  return d;
}

// The landscape, and its music, move on every 4 Pantallas.
const PAISAJES: Level['name'][] = ['día', 'tarde', 'noche', 'cueva'];

export function pantalla(numero: number): Pantalla {
  const name = PAISAJES[Math.floor((numero - 1) / 4) % PAISAJES.length];
  const vuelta = Math.ceil(numero / DISENOS.length);
  // At least 8 in the second Vuelta, 10 in the third, 12 from the fourth on.
  const cuantos = [0, 8, 10][vuelta - 1] ?? ENEMIGOS;
  const velocidad = VELOCIDADES[Math.min(vuelta, VELOCIDADES.length) - 1];
  const p = { ...armar(name, conEnemigos(DISENOS[(numero - 1) % DISENOS.length], cuantos)), velocidad };
  return vuelta % 2 ? p : espejar(p);
}

// Left for right: everything, and which way it all goes.
function espejar(p: Pantalla): Pantalla {
  const punto = <T extends { x: number }>(e: T) => ({ ...e, x: WIDTH - e.x });
  const reflejar = <T extends { x: number; width: number }>(e: T) => ({ ...e, x: WIDTH - e.x - e.width });
  const camino = <T extends { fromX: number; toX: number; x?: number }>(e: T) => ({
    ...e,
    fromX: WIDTH - e.toX,
    toX: WIDTH - e.fromX,
    ...(e.x !== undefined && { x: WIDTH - e.x }),
  });
  return {
    ...p,
    espejada: true,
    inicio: WIDTH - p.inicio,
    ground: p.ground.map(camino).reverse(),
    pozos: p.pozos.map(reflejar).reverse(),
    platforms: p.platforms.map(reflejar),
    // It covers the mirrored stretch, starting from the other end of it.
    plataformasMoviles: p.plataformasMoviles.map((m) => ({ ...reflejar({ ...m, x: m.x + m.dx! }), desfase: 0.5 })),
    gatitos: p.gatitos.map(camino),
    ninos: p.ninos.map(camino),
    topos: p.topos.map((x) => WIDTH - x),
    teros: p.teros.map(punto),
    chaquetas: p.chaquetas.map(punto),
    murcielagos: p.murcielagos.map(punto),
    bandurrias: p.bandurrias.map((pareja) => pareja.map(camino)),
    chimangos: p.chimangos.map(punto),
    liebresDePantalla: p.liebresDePantalla!.map((l) => ({ ...punto(l), hasta: WIDTH - l.hasta })),
    churros: p.churros.map(punto),
  };
}

function armar(name: Level['name'], d: Diseno): Omit<Pantalla, 'velocidad'> {
  const { inicio, apoyos, losa, suelo = [[0, WIDTH]], gatitos, ninos, topos = [], teros, chaquetas, churro } = d;
  const ground = suelo.map(([fromX, toX]) => ({ fromX, toX, y: GROUND_Y }));
  // From the start of each Pozo to where the ground comes back.
  const bordes = [0, ...suelo.flat(), WIDTH];
  const pozos = bordes.flatMap((x, i) => (i % 2 || bordes[i + 1] === x ? [] : [{ x, width: bordes[i + 1] - x }]));
  // A Liebre runs left to the end of what it stands on.
  const liebresDePantalla = (d.liebres ?? []).map(([x, y]) => {
    const desde = y === GROUND_Y
      ? ground.find((g) => g.fromX <= x && g.toX >= x)!.fromX
      : apoyos.find(([from, alto, width]) => alto === y && from <= x && from + width >= x)![0];
    return { x, y, hasta: desde };
  });
  return {
    espejada: false,
    name,
    inicio,
    width: WIDTH,
    top: 0,
    // No Camita: nothing asks for it here.
    bedX: 0,
    suelo: [[0, GROUND_Y]],
    ground,
    pozos,
    platforms: apoyos.map(([x, y, width, floja]) => {
      // A floja one falls, so it stays a Rama in the Cueva too.
      const roca = name === 'cueva' && !floja;
      return { kind: roca ? 'saliente' : 'rama', x, y, width, floja: !!floja, colgante: roca };
    }),
    plataformasMoviles: losa ? [{ kind: 'losa', x: losa[0], y: losa[1], width: losa[2], dx: losa[3] - losa[0], seconds: 5 }] : [],
    gatitos: walkers(gatitos),
    ninos: walkers(ninos),
    topos,
    teros: points(teros),
    chaquetas: points(chaquetas),
    murcielagos: points(d.murcielagos),
    liebresDePantalla,
    bandurrias: (d.bandurrias ?? []).map(([fromX, toX]) => [{ fromX, toX }]),
    chimangos: points(d.chimangos),
    churros: points(churro && [churro]),
    techo: [], roof: [], pinchos: [], fugas: [], aguas: [], sectoresDeRamas: [], rocas: [],
    cascadas: [], thorns: [], puntosDeControl: [], cajas: [], atunes: [], arbustos: [],
    estorbos: [], cortadoras: [], fogones: [], liebres: [], truchas: [],
  };
}

// No Enemigo starts this close to where Panda does.
export const LEJOS = 200;

export function revisar(p: Pantalla) {
  const { inicio, ground, platforms, plataformasMoviles, gatitos, ninos, topos, teros, chaquetas, murcielagos, liebresDePantalla = [], bandurrias, chimangos } = p;
  function check(ok: boolean, what: string) {
    if (!ok) throw new Error(`Pantalla: ${what}`);
  }
  const suelto = sinIdaYVuelta(ground, platforms, inicio, plataformasMoviles);
  check(!suelto, `sin ida y vuelta: el apoyo en ${suelto?.x}`);
  // What an Enemigo can stand on: nothing that falls or moves.
  const supports = [...ground.map((g) => ({ x: g.fromX, width: g.toX - g.fromX, y: g.y })), ...platforms.filter((a) => !a.floja)];
  function lejos(x: number, y: number) {
    check(Math.hypot(x - inicio, y - GROUND_Y) >= LEJOS, `el Enemigo en ${x} empieza demasiado cerca de Panda`);
  }
  for (const { x, y } of [...teros, ...chaquetas]) lejos(x, y);
  for (const { x, y } of murcielagos) {
    const cuelga = y === 0 || platforms.some((a) => !a.floja && x >= a.x && x <= a.x + a.width && y === a.y + APOYO_HEIGHT);
    check(cuelga, `el Murciélago en ${x} no cuelga de nada`);
    lejos(x, y);
  }
  for (const x of topos) {
    // Its mound, 48 wide.
    check(ground.some((g) => g.fromX <= x - 24 && g.toX >= x + 24), `el Enemigo en ${x} está sin apoyo`);
    lejos(x, GROUND_Y);
  }
  const quietos = liebresDePantalla.map(({ x, y }) => ({ x, y, fromX: x, toX: x }));
  for (const { fromX, toX, x = toX, y = GROUND_Y } of [...gatitos, ...ninos, ...quietos]) {
    const stands = supports.some((s) => s.y === y && s.x <= fromX && s.x + s.width >= toX && x >= fromX && x <= toX);
    check(stands, `el Enemigo en ${x} está sin apoyo`);
    lejos(x, y);
  }
  for (const { fromX, toX } of bandurrias.flat()) {
    // As in the levels: with room for its body, never over a Pozo nor off the screen.
    check(ground.some((g) => g.fromX <= fromX - 34 && g.toX >= toX + 34), `la Bandurria en ${fromX} está sin apoyo`);
    lejos(fromX, GROUND_Y);
  }
  for (const { x, y } of chimangos) {
    check(x < 0 || x > WIDTH, `el Chimango en ${x} no entra desde un costado`);
    lejos(x, y);
  }
}

// Self-check, run on import (so by `npm test` too), like the levels: the sketches, and all 12 mirrored and not.
DISENOS.forEach((d, i) => {
  if (delBoceto(d) + d.mas.length !== ENEMIGOS) throw new Error(`Pantalla: el diseño ${i + 1} no tiene ${ENEMIGOS} Enemigos`);
  for (const vuelta of [0, 3, 4]) revisar(pantalla(vuelta * DISENOS.length + i + 1));
});
