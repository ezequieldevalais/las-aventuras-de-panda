// The Pantallas of the Supervivencia, from the sketches in .scratch/supervivencia/pantallas.html. No Phaser.
import { APOYO_HEIGHT, GROUND_Y, sinIdaYVuelta, WIDTH, type Level } from './level';

// In the same shape as a level, so that what draws and moves the levels serves here too.
export type Pantalla = Level & { inicio: number };

// apoyos: [x, y, width]; a floja one is a Rama floja. The losa goes to `hasta` and back. suelo: the stretches of
// ground, with a Pozo wherever there is none. Walkers: [x, y of its feet, fromX, toX]. Flyers: [x, y of its middle].
// Liebres: [x, y of its feet]. Murciélagos: [x, y of what they hang from]. Topos: x.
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
  churro?: Point;
};

const DISENOS: Diseno[] = [
  // El claro.
  {
    inicio: 100,
    apoyos: [[100, 350, 260], [600, 350, 260], [350, 230, 260]],
    gatitos: [[320, 350, 120, 340], [820, 350, 620, 840], [560, 230, 370, 590]],
  },
  // La escalera.
  {
    inicio: 100,
    apoyos: [[60, 350, 300], [330, 230, 300], [600, 110, 300]],
    gatitos: [[800, 470, 500, 900], [320, 350, 80, 340], [590, 230, 350, 610]],
    ninos: [[850, 110, 620, 880]],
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
  },
  // El nido.
  {
    inicio: 100,
    apoyos: [[360, 350, 240], [80, 230, 240], [640, 230, 240], [360, 110, 240]],
    gatitos: [[300, 230, 100, 300], [860, 230, 660, 860]],
    topos: [620],
    teros: [[400, 190], [860, 120]],
  },
  // Las dos torres.
  {
    inicio: 480,
    apoyos: [[60, 350, 220], [60, 230, 220], [60, 110, 220], [680, 350, 220], [680, 230, 220], [680, 110, 220]],
    gatitos: [[240, 350, 80, 260], [860, 350, 700, 880]],
    ninos: [[170, 110, 80, 260], [790, 110, 700, 880]],
    chaquetas: [[400, 250], [560, 170]],
  },
  // La pista.
  {
    inicio: 100,
    apoyos: [[0, 350, 740], [220, 230, 740], [0, 110, 740]],
    liebres: [[900, 470], [920, 230]],
    gatitos: [[600, 350, 300, 720], [500, 110, 200, 720]],
    chaquetas: [[850, 130]],
    ninos: [[150, 110, 20, 300]],
  },
  // Los Murciélagos.
  {
    inicio: 100,
    apoyos: [[100, 350, 180], [390, 350, 180], [680, 350, 180], [245, 230, 180], [535, 230, 180]],
    gatitos: [],
    murcielagos: [[335, 254], [625, 0], [160, 0]],
    topos: [480, 800],
    ninos: [[800, 350, 700, 840]],
    churro: [335, 200],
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
  },
  // El Pozo.
  {
    inicio: 80,
    suelo: [[0, 340], [620, 960]],
    apoyos: [[390, 350, 180], [100, 230, 240], [620, 230, 240], [360, 110, 240]],
    ninos: [[900, 470, 640, 940]],
    topos: [720],
    gatitos: [[310, 230, 120, 320], [820, 230, 640, 840]],
    teros: [[480, 290]],
    murcielagos: [[480, 0]],
    chaquetas: [[200, 130]],
  },
  // La losa.
  {
    inicio: 100,
    apoyos: [[0, 350, 220], [740, 350, 220], [300, 110, 360]],
    losa: [240, 230, 140, 580],
    chaquetas: [[200, 182], [770, 182]],
    murcielagos: [[430, 134]],
    gatitos: [[600, 110, 320, 640]],
    ninos: [[900, 350, 760, 940]],
    liebres: [[920, 470]],
    topos: [480],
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
    murcielagos: [[480, 0]],
    topos: [400, 740],
    liebres: [[920, 470]],
    churro: [360, 80],
  },
  // Todos juntos.
  {
    inicio: 230,
    suelo: [[180, 780]],
    apoyos: [[0, 350, 200], [320, 350, 320], [760, 350, 200], [130, 230, 240], [590, 230, 240], [330, 110, 300]],
    gatitos: [[600, 350, 340, 620], [350, 230, 150, 350]],
    ninos: [[800, 230, 610, 810]],
    topos: [620],
    liebres: [[740, 470]],
    teros: [[860, 170]],
    chaquetas: [[480, 190]],
    murcielagos: [[240, 0], [355, 134]],
  },
];

const walkers = (list: Walker[] = []) => list.map(([x, y, fromX, toX]) => ({ x, y, fromX, toX }));
const points = (list: Point[] = []) => list.map(([x, y]) => ({ x, y }));

// The landscape, and its music, move on every 4 Pantallas.
const PAISAJES: Level['name'][] = ['día', 'tarde', 'noche', 'cueva'];

export function pantalla(numero: number): Pantalla {
  const name = PAISAJES[Math.floor((numero - 1) / 4) % PAISAJES.length];
  const d = DISENOS[(numero - 1) % DISENOS.length];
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
    churros: points(churro && [churro]),
    techo: [], roof: [], pinchos: [], fugas: [], aguas: [], sectoresDeRamas: [], rocas: [],
    cascadas: [], thorns: [], puntosDeControl: [], cajas: [], atunes: [], arbustos: [],
    bandurrias: [], estorbos: [], cortadoras: [], fogones: [], chimangos: [], liebres: [], truchas: [],
  };
}

// No Enemigo starts this close to where Panda does.
const LEJOS = 200;

export function revisar(p: Pantalla) {
  const { inicio, ground, platforms, plataformasMoviles, gatitos, ninos, topos, teros, chaquetas, murcielagos, liebresDePantalla = [] } = p;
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
}

// Self-check, run on import (so by `npm test` too), like the levels.
DISENOS.forEach((_, i) => revisar(pantalla(i + 1)));
