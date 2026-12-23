// The Mochilero's own part of the fight. No Phaser.
import type { Fase, Jefe, Pelea } from './pelea';

const PASO = 90;
export const VUELTA_MS = 1000;

// Fase 1: he walks at Panda, and takes a moment to turn around once she is behind him.
function camina(pelea: Pelea, ms: number, pandaX: number) {
  if (pelea.girando > 0) {
    pelea.girando -= ms;
    if (pelea.girando > 0) return;
    pelea.mira = pandaX < pelea.x ? -1 : 1;
    pelea.oportunidad();
  } else if (pelea.detras(pandaX)) pelea.girando = VUELTA_MS;
  else pelea.x = pelea.dentro(pelea.x + pelea.mira * Math.min((PASO * ms) / 1000, Math.abs(pandaX - pelea.x)));
}

export const CAMINATA: Fase = {
  ataque: [['camina', Infinity]],
  abierto: 'camina',
  con: ['pisoton', 'zarpazo'],
  espalda: true,
  anda: camina,
};

// Fase 2: he warns, swings the mochila, which stays on the ground a moment, and pulls it back.
export const REVOLEO: Fase = {
  ataque: [['aviso', 900], ['revoleo', 1100], ['suelo', 2200], ['recoge', 700]],
  abierto: 'suelo',
  con: ['pisoton', 'zarpazo'],
  retirada: 'recoge',
};

export const MOCHILERO: Jefe = { fases: [CAMINATA, REVOLEO], presentacionMs: 2000, cierreMs: 3000 };

// The closest to him that the mochila comes down.
const LEJOS = 170;
// Over the ground, the middle of the mochila on it and on his back.
export const MOCHILA_ALTO = 30;
const HOMBRO = 70;

// Where the mochila comes down: where Panda was, but clear of him.
export function caeMochila(pelea: Pelea) {
  const { x, blanco } = pelea;
  if (Math.abs(blanco - x) >= LEJOS) return blanco;
  const lado = blanco < x ? -1 : 1;
  const cae = x + lado * LEJOS;
  // No room on that side: to the other one.
  return pelea.dentro(cae) === cae ? cae : x - lado * LEJOS;
}

const arco = (x0: number, y0: number, x1: number, y1: number, t: number, alto: number) => ({
  x: x0 + (x1 - x0) * t,
  y: y0 + (y1 - y0) * t - alto * 4 * t * (1 - t),
});

// Where the middle of the mochila is, `t` (0 to 1) through `paso`, once it has left his back.
export function mochilaEn(paso: string, t: number, pelea: Pelea, suelo: number) {
  const espalda = { x: pelea.x, y: suelo - HOMBRO };
  const abajo = { x: caeMochila(pelea), y: suelo - MOCHILA_ALTO };
  if (paso === 'revoleo') return arco(espalda.x, espalda.y, abajo.x, abajo.y, t, 160);
  if (paso === 'recoge') return arco(abajo.x, abajo.y, espalda.x, espalda.y, t, 90);
  return abajo;
}

// What flies out of it during the revoleo: how far from the mochila each comes down, away from him, and how high it goes.
const COSAS = [
  { kind: 'termo', dx: -150, alto: 210 },
  { kind: 'zapatilla', dx: 150, alto: 130 },
  { kind: 'zapatilla', dx: 300, alto: 260 },
] as const;

export function cosasEn(t: number, pelea: Pelea, suelo: number) {
  const cae = caeMochila(pelea);
  const lado = cae < pelea.x ? -1 : 1;
  return COSAS.map(({ kind, dx, alto }) => ({ kind, ...arco(pelea.x, suelo - HOMBRO, cae + lado * dx, suelo - 14, t, alto) }));
}
