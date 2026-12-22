// The Veterinario's own part of the fight. No Phaser.
import { WIDTH } from './level';
import type { Fase } from './pelea';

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

// His middle at each end of the Arena: close enough that Panda does not fit behind him.
const EXTREMO = 70;

// -1 if that embestida of the Fase 1 goes to the left. The first one does, and then they take turns.
export const sentido = (turno: number) => (turno % 2 ? 1 : -1);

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

// A thrown vacuna: it flies to the left until a Golpe de gatito sends it back to him.
export class Vacuna {
  x: number;
  devuelta = false;

  constructor(private arenaX: number) {
    this.x = arenaX + WIDTH - EXTREMO - 50;
  }

  devolver() {
    this.devuelta = true;
  }

  tick(ms: number) {
    this.x += ((this.devuelta ? VUELTA : -IDA) * ms) / 1000;
  }

  // Sent back, it got to him.
  get llego() {
    return this.devuelta && this.x >= this.arenaX + WIDTH - EXTREMO - 40;
  }
}
