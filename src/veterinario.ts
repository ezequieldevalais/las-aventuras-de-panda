// The Veterinario's own part of the fight. No Phaser.
import { WIDTH } from './level';
import { sentido, type Fase, type Jefe, type Paso } from './pelea';

// Fase 1: he raises the net, charges across the Arena and, if Panda jumped it, the net gets stuck.
export const EMBESTIDA: Fase = {
  ataque: [['aviso', 900], ['embestida', 1600], ['trabado', 1800], ['sale', 1200]],
  abierto: 'trabado',
  con: ['pisoton', 'zarpazo'],
  retirada: 'sale',
};

const TIRADA_MS = 3400;

// Fase 2: from the right end he aims and throws a vacuna. Only that one, sent back, counts.
export const VACUNAS: Fase = {
  ataque: [['apunta', 900], ['tirada', TIRADA_MS], ['guarda', 500]],
  abierto: 'tirada',
  con: ['vacuna'],
  retirada: 'guarda',
  hiere: true,
};

export const VETERINARIO: Jefe = { fases: [EMBESTIDA, VACUNAS], presentacionMs: 3200, cierreMs: 2600 };

// The lightning of the presentación: when each destello starts, in ms, and how bright it gets. Few, slow and soft on
// purpose: more than 3 a second, or full white, can harm photosensitive players.
const DESTELLOS = [[500, 0.35], [1500, 0.55]] as const;
const SUBE_MS = 100;
const BAJA_MS = 500;

// How bright the lightning is, `t` (0 to 1) through the presentación.
export function relampago(t: number) {
  const ms = t * VETERINARIO.presentacionMs;
  const luz = DESTELLOS.map(([desde, brillo]) => brillo * Math.min((ms - desde) / SUBE_MS, 1 - (ms - desde - SUBE_MS) / BAJA_MS));
  return Math.max(0, ...luz);
}

// How many truenos have sounded by then.
export const truenos = (t: number) => DESTELLOS.filter(([desde]) => t * VETERINARIO.presentacionMs > desde).length;

// Whether he is there: from the brightest of the last destello.
export const aparecio = (t: number) => t * VETERINARIO.presentacionMs >= DESTELLOS[DESTELLOS.length - 1][0] + SUBE_MS;

// His middle at each end of the Arena: close enough that Panda does not fit behind him.
const EXTREMO = 70;

// Where the middle of the Veterinario is, `t` (0 to 1) through `paso`.
export function veterinarioEn(paso: Paso, t: number, turno: number, arenaX: number) {
  const extremo = (s: number) => arenaX + (s < 0 ? EXTREMO : WIDTH - EXTREMO);
  if (paso === 'aviso') return extremo(-sentido(turno));
  if (paso === 'embestida') return extremo(-sentido(turno)) + (extremo(sentido(turno)) - extremo(-sentido(turno))) * t;
  if (paso === 'trabado' || paso === 'sale') return extremo(sentido(turno));
  return extremo(1);
}

const IDA = 400;
const VUELTA = 700;
// How far it has to fly before it can be sent back: otherwise, next to him, it counts the moment it is thrown.
const VUELO_MINIMO = 300;

// A thrown vacuna: it flies to the left until a Golpe de gatito sends it back to him.
export class Vacuna {
  x: number;
  devuelta = false;
  private readonly salio: number;

  constructor(private arenaX: number) {
    this.x = this.salio = arenaX + WIDTH - EXTREMO - 50;
  }

  // Returns whether it went back: not before it has flown.
  devolver() {
    if (this.salio - this.x < VUELO_MINIMO) return false;
    this.devuelta = true;
    return true;
  }

  tick(ms: number) {
    this.x += ((this.devuelta ? VUELTA : -IDA) * ms) / 1000;
  }

  // Sent back, it got to him.
  get llego() {
    return this.devuelta && this.x >= this.arenaX + WIDTH - EXTREMO - 40;
  }
}

// In the Fase 2 he takes turns: one straight, three to the sky.
export const alCielo = (turno: number) => turno % 2 === 1;

// From one point to the next: Panda fits between two with room to spare.
const ENTRE_PUNTOS = 160;

// Half of Panda, and how close to his middle hers can get: half of his body and half of her.
export const MEDIA_PANDA = 26;
export const CONTRA_EL = 40 + MEDIA_PANDA;

// Where the three to the sky come down: one on Panda, the others at her sides, or both at one if there is no room.
export function lluvia(pandaX: number, arenaX: number) {
  // Where the middle of Panda can be, between the wall and his body.
  const [min, max] = [arenaX + MEDIA_PANDA, arenaX + WIDTH - EXTREMO - CONTRA_EL];
  const x = Math.min(Math.max(pandaX, min), max);
  const primero = x - ENTRE_PUNTOS < min ? 0 : x + ENTRE_PUNTOS > max ? -2 : -1;
  return [0, 1, 2].map((i) => x + (primero + i) * ENTRE_PUNTOS);
}

// The `i`th of the three, `t` (0 to 1) through the tirada: it goes up, its point is warned, and it comes down.
export function caidaEn(i: number, t: number) {
  let ms = t * TIRADA_MS;
  for (const [paso, dura] of [['sube', 500], ['aviso', 800 + i * 250], ['cae', 450], ['clavada', 300]] as const) {
    if (ms < dura) return { paso, t: ms / dura };
    ms -= dura;
  }
  return { paso: 'fin', t: 1 } as const;
}
