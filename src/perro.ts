// The Perro's own part of the fight. No Phaser.
import { WIDTH } from './level';
import { sentido, type Fase, type Jefe, type Paso } from './pelea';

// Fase 1: he crouches, charges across the Arena and, if Panda jumped him, crashes into the wall and is left dizzy.
export const CARRERA: Fase = {
  ataque: [['aviso', 900], ['embestida', 1300], ['mareado', 2000], ['sale', 1200]],
  abierto: 'mareado',
  con: ['pisoton', 'zarpazo'],
  retirada: 'sale',
};

// Fase 2: from the right end, three barks, each after taking a breath, and then he pants.
const LADRIDO = [['toma', 600], ['ladrido', 600]] as const;
export const LADRIDOS: Fase = {
  ataque: [...LADRIDO, ...LADRIDO, ...LADRIDO, ['jadea', 3200], ['repone', 1200]],
  abierto: 'jadea',
  con: ['pisoton', 'zarpazo'],
  retirada: 'repone',
};

// Plain on purpose: his own presentación and cierre are still to be defined.
export const PERRO: Jefe = { fases: [CARRERA, LADRIDOS], presentacionMs: 2000, cierreMs: 2200 };

// His middle at each end of the Arena: close enough that Panda does not fit behind him.
export const EXTREMO = 70;

// Where the middle of the Perro is, `t` (0 to 1) through `paso`.
export function perroEn(paso: Paso, t: number, turno: number, arenaX: number) {
  const extremo = (s: number) => arenaX + (s < 0 ? EXTREMO : WIDTH - EXTREMO);
  // He runs in from the right.
  if (paso === 'presentacion') return arenaX + WIDTH + 100 - (100 + EXTREMO) * t;
  // Beaten, he runs off the way he came.
  if (paso === 'cierre') return extremo(1) + (EXTREMO + 150) * t;
  if (paso === 'aviso') return extremo(-sentido(turno));
  if (paso === 'embestida') return extremo(-sentido(turno)) + (extremo(sentido(turno)) - extremo(-sentido(turno))) * t;
  if (paso === 'mareado' || paso === 'sale') return extremo(sentido(turno));
  // All of Fase 2 is at the right end.
  return extremo(1);
}

// How fast a bark's onda goes.
const ONDA = 420;

// The onda of one bark: it runs along the floor to the left.
export class Onda {
  x: number;

  constructor(private arenaX: number) {
    this.x = arenaX + WIDTH - EXTREMO - 50;
  }

  tick(ms: number) {
    this.x -= (ONDA * ms) / 1000;
  }

  // Past the left end of the Arena.
  get fuera() {
    return this.x < this.arenaX - 20;
  }
}
