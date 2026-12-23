// The Mochilero's own part of the fight. No Phaser.
import { WIDTH } from './level';
import type { Fase, Jefe, Paso, Pelea } from './pelea';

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
  con: ['zarpazo'],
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

export const MOCHILERO: Jefe = { fases: [CAMINATA, REVOLEO], presentacionMs: 4500, cierreMs: 5000 };

// Panda is touching him, not his mochila on the ground. From above there is always a bastón, on the side of his back too.
export function tocarSenor(pelea: Pelea, pisando: boolean, pandaX: number) {
  if (pisando && (!pelea.tregua || pelea.paso === 'cambio')) return 'rebote';
  if (pelea.tregua) return 'nada';
  return pelea.fase ? 'dano' : pelea.contacto(false, pandaX);
}

// Whether nothing of his hurts Panda, frame by frame: from a rebote, or from being inside him in the cambio, until
// she is on the ground and out of him.
export const aSalvo = (antes: boolean, paso: Paso, dentro: boolean, enElSuelo: boolean) =>
  (paso === 'cambio' && dentro) || (antes && (dentro || !enElSuelo));

// Whether what Panda says is on screen: once the camera has settled, and gone just before he attacks.
export const dialogo = ({ paso, t }: Pelea) => paso === 'presentacion' && t > 0.14 && t < 0.95;

// The cierre: the mochila swells until it blows up, and then he walks off by the nearest side.
export const EXPLOTA_MS = 900;
const SE_VA_MS = 2000;

export function cierreEn(t: number, x: number, arenaX: number) {
  const ms = t * MOCHILERO.cierreMs;
  const afuera = x < arenaX + WIDTH / 2 ? arenaX - 60 : arenaX + WIDTH + 60;
  const anda = Math.max(0, (ms - SE_VA_MS) / (MOCHILERO.cierreMs - SE_VA_MS));
  return { explosionMs: ms - EXPLOTA_MS, seVa: anda > 0, x: x + (afuera - x) * anda };
}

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
export function mochilaEn(paso: Paso, t: number, pelea: Pelea, suelo: number) {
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

// The bits of the mochila, by how fast each leaves it, in pixels per second.
const TROZOS = [
  { kind: 'termo', vx: -210, vy: -620 },
  { kind: 'zapatilla', vx: 260, vy: -480 },
  { kind: 'zapatilla', vx: -330, vy: -360 },
  { kind: 'trozo', vx: 90, vy: -700 },
  { kind: 'trozo', vx: -120, vy: -420 },
  { kind: 'trozo', vx: 350, vy: -300 },
  { kind: 'colchoneta', vx: 160, vy: -580 },
] as const;
const CAIDA = 1400;

// Where they are `ms` after the explosion: they fall, and stay where they land.
export function trozosEn(ms: number, desde: { x: number; y: number }, suelo: number) {
  return TROZOS.map(({ kind, vx, vy }) => {
    const aterriza = (-vy + Math.sqrt(vy ** 2 + 2 * CAIDA * (suelo - 6 - desde.y))) / CAIDA;
    const s = Math.min(ms / 1000, aterriza);
    return { kind, x: desde.x + vx * s, y: desde.y + vy * s + (CAIDA * s ** 2) / 2, giro: vx * s * 2 };
  });
}
