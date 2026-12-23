// The Pantallas of the Supervivencia, from the sketches in .scratch/supervivencia/pantallas.html. No Phaser.
import { GROUND_Y, sinIdaYVuelta, WIDTH, type Level } from './level';

// In the same shape as a level, so that what draws and moves the levels serves here too.
export type Pantalla = Level & { inicio: number };

// apoyos: [x, y, width]. Walkers: [x, y of its feet, fromX, toX]. Flyers: [x, y of its middle]. Topos: x.
type Point = [number, number];
type Walker = [number, number, number, number];
type Diseno = {
  inicio: number;
  apoyos: [number, number, number][];
  gatitos: Walker[];
  ninos?: Walker[];
  topos?: number[];
  teros?: Point[];
  chaquetas?: Point[];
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
];

const walkers = (list: Walker[] = []) => list.map(([x, y, fromX, toX]) => ({ x, y, fromX, toX }));
const points = (list: Point[] = []) => list.map(([x, y]) => ({ x, y }));

export function pantalla(numero: number): Pantalla {
  const { inicio, apoyos, gatitos, ninos, topos = [], teros, chaquetas, churro } = DISENOS[(numero - 1) % DISENOS.length];
  return {
    name: 'día',
    inicio,
    width: WIDTH,
    top: 0,
    // No Camita: nothing asks for it here.
    bedX: 0,
    suelo: [[0, GROUND_Y]],
    ground: [{ fromX: 0, toX: WIDTH, y: GROUND_Y }],
    platforms: apoyos.map(([x, y, width]) => ({ kind: 'rama', x, y, width })),
    gatitos: walkers(gatitos),
    ninos: walkers(ninos),
    techo: [], roof: [], pinchos: [], fugas: [], aguas: [], plataformasMoviles: [], sectoresDeRamas: [], rocas: [],
    topos,
    teros: points(teros),
    chaquetas: points(chaquetas),
    churros: points(churro && [churro]),
    cascadas: [], pozos: [], thorns: [], puntosDeControl: [], cajas: [], atunes: [], arbustos: [],
    bandurrias: [], estorbos: [], cortadoras: [], fogones: [], chimangos: [], liebres: [],
    truchas: [], murcielagos: [],
  };
}

// No Enemigo starts this close to where Panda does.
const LEJOS = 200;

export function revisar({ inicio, ground, platforms, gatitos, ninos, topos, teros, chaquetas }: Pantalla) {
  function check(ok: boolean, what: string) {
    if (!ok) throw new Error(`Pantalla: ${what}`);
  }
  const suelto = sinIdaYVuelta(ground, platforms, inicio);
  check(!suelto, `sin ida y vuelta: el apoyo en ${suelto?.x}`);
  const supports = [...ground.map((g) => ({ x: g.fromX, width: g.toX - g.fromX, y: g.y })), ...platforms];
  function lejos(x: number, y: number) {
    check(Math.hypot(x - inicio, y - GROUND_Y) >= LEJOS, `el Enemigo en ${x} empieza demasiado cerca de Panda`);
  }
  for (const { x, y } of [...teros, ...chaquetas]) lejos(x, y);
  for (const x of topos) {
    check(ground.some((g) => g.fromX <= x && g.toX >= x), `el Enemigo en ${x} está sin apoyo`);
    lejos(x, GROUND_Y);
  }
  for (const { fromX, toX, x = toX, y = GROUND_Y } of [...gatitos, ...ninos]) {
    const stands = supports.some((s) => s.y === y && s.x <= fromX && s.x + s.width >= toX && x >= fromX && x <= toX);
    check(stands, `el Enemigo en ${x} está sin apoyo`);
    lejos(x, y);
  }
}

// Self-check, run on import (so by `npm test` too), like the levels.
DISENOS.forEach((_, i) => revisar(pantalla(i + 1)));
