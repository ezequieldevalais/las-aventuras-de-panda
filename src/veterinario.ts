// The Veterinario's own part of the fight. No Phaser.
import { WIDTH } from './level';
import { sentido, type Fase, type Jefe } from './pelea';

// Fase 1: he raises the net, charges across the Arena and, if Panda jumped it, the net gets stuck.
export const EMBESTIDA: Fase = {
  ataque: [['aviso', 900], ['embestida', 1600], ['trabado', 1800], ['sale', 1200]],
  abierto: 'trabado',
  con: ['pisoton', 'zarpazo'],
  retirada: 'sale',
};

// Fase 2: from the right end he aims and throws a vacuna. Only that one, sent back, counts.
export const VACUNAS: Fase = {
  ataque: [['apunta', 900], ['tirada', 3400], ['guarda', 500]],
  abierto: 'tirada',
  con: ['vacuna'],
  retirada: 'guarda',
  hiere: true,
};

export const VETERINARIO: Jefe = { fases: [EMBESTIDA, VACUNAS], presentacionMs: 2000, cierreMs: 2200 };

// His middle at each end of the Arena: close enough that Panda does not fit behind him.
const EXTREMO = 70;

// Where the middle of the Veterinario is, `t` (0 to 1) through `paso`.
export function veterinarioEn(paso: string, t: number, turno: number, arenaX: number) {
  const extremo = (s: number) => arenaX + (s < 0 ? EXTREMO : WIDTH - EXTREMO);
  // He walks in from the right.
  if (paso === 'entrada') return arenaX + WIDTH + 100 - (100 + EXTREMO) * t;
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
