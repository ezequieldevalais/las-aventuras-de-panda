// The Pantallas of the Supervivencia, from the sketches in .scratch/supervivencia/pantallas.html. No Phaser.
import { GROUND_Y, sinIdaYVuelta, WIDTH, type Level } from './level';

// In the same shape as a level, so that what draws and moves the levels serves here too.
export type Pantalla = Level & { inicio: number };

// apoyos: [x, y, width]. Enemigos: [x, y of its feet, fromX, toX].
type Walker = [number, number, number, number];
type Diseno = { inicio: number; apoyos: [number, number, number][]; gatitos: Walker[]; ninos?: Walker[] };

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
];

const walkers = (list: Walker[] = []) => list.map(([x, y, fromX, toX]) => ({ x, y, fromX, toX }));

export function pantalla(numero: number): Pantalla {
  const { inicio, apoyos, gatitos, ninos } = DISENOS[(numero - 1) % DISENOS.length];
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
    cascadas: [], pozos: [], thorns: [], puntosDeControl: [], cajas: [], churros: [], atunes: [], arbustos: [],
    bandurrias: [], teros: [], chaquetas: [], estorbos: [], cortadoras: [], fogones: [], chimangos: [], liebres: [],
    topos: [], truchas: [], murcielagos: [],
  };
}

// No Enemigo starts this close to where Panda does.
const LEJOS = 200;

export function revisar({ inicio, ground, platforms, gatitos, ninos }: Pantalla) {
  function check(ok: boolean, what: string) {
    if (!ok) throw new Error(`Pantalla: ${what}`);
  }
  const suelto = sinIdaYVuelta(ground, platforms, inicio);
  check(!suelto, `sin ida y vuelta: el apoyo en ${suelto?.x}`);
  const supports = [...ground.map((g) => ({ x: g.fromX, width: g.toX - g.fromX, y: g.y })), ...platforms];
  for (const { fromX, toX, x = toX, y = GROUND_Y } of [...gatitos, ...ninos]) {
    const stands = supports.some((s) => s.y === y && s.x <= fromX && s.x + s.width >= toX && x >= fromX && x <= toX);
    check(stands, `el Enemigo en ${x} está sin apoyo`);
    check(Math.hypot(x - inicio, y - GROUND_Y) >= LEJOS, `el Enemigo en ${x} empieza demasiado cerca de Panda`);
  }
}

// Self-check, run on import (so by `npm test` too), like the levels.
DISENOS.forEach((_, i) => revisar(pantalla(i + 1)));
