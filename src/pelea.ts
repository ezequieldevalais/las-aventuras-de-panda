// The fight with a Jefe, the part all four share: presentación, two Fases, the golpes left, one
// golpe per opening and the cierre. No Phaser: the scene reports what happens and draws what this says.
import { WIDTH } from './level';

export const GOLPES_POR_FASE = 3;
// From the last golpe of a Fase to the first attack of the next.
const CAMBIO_MS = 2000;
// The closest to the edges of the Arena that an attack aims.
const MARGEN = 90;

export type Golpe = 'pisoton' | 'zarpazo' | 'vacuna';

// Each step of a fight: the ones all of them go through, and those of each Jefe's attacks. Listed so that a typo does not compile.
export type Paso =
  | 'presentacion' | 'cambio' | 'cierre' | 'vencido'
  | 'aviso' | 'picada' | 'clavado' | 'subida' | 'acecho' | 'pasada'
  | 'camina' | 'revoleo' | 'suelo' | 'recoge'
  | 'embestida' | 'trabado' | 'sale' | 'apunta' | 'tirada' | 'guarda'
  | 'mareado' | 'toma' | 'ladrido' | 'jadea' | 'repone';

export type Fase = {
  // One attack, step by step with its ms; it repeats.
  ataque: readonly (readonly [paso: Paso, ms: number])[];
  // The step in which a golpe counts, and with what.
  abierto: Paso;
  con: readonly Golpe[];
  // Where the attack goes on after a golpe, or after hurting Panda. Without it, it just goes on.
  retirada?: Paso;
  // Touching it in the open step hurts, unless it is a Pisotón.
  hiere?: boolean;
  // A golpe only counts from behind, and touching it from the front hurts.
  espalda?: boolean;
  // Moves the Jefe each frame of this Fase.
  anda?: (pelea: Pelea, ms: number, pandaX: number) => void;
};

// What each Jefe brings to the fight.
export type Jefe = {
  fases: readonly Fase[];
  // From the moment Panda walks in to the first attack: the paso 'presentacion', and her susto.
  presentacionMs: number;
  // From the last golpe until it is 'vencido' and the Arena opens: the paso 'cierre'.
  cierreMs: number;
};

// The side an attack goes to, -1 left and 1 right: the first one goes left, and then they take turns.
export const sentido = (turno: number) => (turno % 2 ? 1 : -1);

export class Pelea {
  golpes = GOLPES_POR_FASE;
  // Which Fase, from 0, and how many of its attacks are over.
  fase = 0;
  turno = 0;
  // Where the current attack aims, and where the one before did.
  blanco: number;
  desde: number;
  // Where a Jefe that walks is, which way it faces and what is left of its turning around.
  x: number;
  mira: -1 | 1 = -1;
  girando = 0;
  // Into the current attack; negative during the presentación, the change of Fase and the cierre.
  private ms: number;
  private golpeado = false;

  constructor(
    private jefe: Jefe,
    readonly arenaX: number,
  ) {
    this.ms = -jefe.presentacionMs;
    this.blanco = this.desde = this.x = arenaX + WIDTH - 260;
  }

  // 'presentacion', a step of the attack, 'cambio', 'cierre' or 'vencido'.
  get paso() {
    return this.donde().paso;
  }

  // From 0 to 1 through the paso.
  get t() {
    return this.donde().t;
  }

  // Hit and not yet attacking again.
  get tocado() {
    return this.golpeado;
  }

  // Not fighting: nothing of the Jefe hurts and no golpe counts.
  get tregua() {
    return ['presentacion', 'cambio', 'cierre', 'vencido'].includes(this.paso);
  }

  tick(ms: number, pandaX: number) {
    const entrando = this.ms < 0;
    this.ms += ms;
    if (!this.golpes) return;
    if (this.ms >= 0) this.actual.anda?.(this, ms, pandaX);
    const total = this.actual.ataque.reduce((sum, [, dura]) => sum + dura, 0);
    if (this.ms < (entrando ? 0 : total)) return;
    if (!entrando) {
      this.ms -= total;
      this.turno++;
    }
    this.golpeado = false;
    this.desde = this.blanco;
    this.blanco = this.dentro(pandaX);
  }

  // As close to x as the Arena lets an attack get.
  dentro(x: number) {
    return Math.min(Math.max(x, this.arenaX + MARGEN), this.arenaX + WIDTH - MARGEN);
  }

  // Whether x is on the side of its back.
  detras(x: number) {
    return (x - this.x) * this.mira < 0;
  }

  // The next chance to hit it, before the attack starts over.
  oportunidad() {
    this.golpeado = false;
  }

  // `desde`: where Panda is. Returns whether it counted.
  golpear(con: Golpe, desde = this.x) {
    if (this.golpeado || this.paso !== this.actual.abierto || !this.actual.con.includes(con)) return false;
    if (this.actual.espalda && !this.detras(desde)) return false;
    this.golpes--;
    this.golpeado = true;
    if (this.golpes) this.retirar();
    else if (this.fase < this.jefe.fases.length - 1) {
      this.fase++;
      this.golpes = GOLPES_POR_FASE;
      this.turno = 0;
      this.ms = -CAMBIO_MS;
    } else this.vencer();
    return true;
  }

  // The fight is won: on to the cierre.
  vencer() {
    this.golpes = 0;
    this.ms = -this.jefe.cierreMs;
  }

  // Panda is touching the Jefe; pisando, coming down on top of it. 'dano' is the same as an Enemigo's.
  contacto(pisando: boolean, desde = this.x) {
    if (this.golpeado || this.tregua) return 'nada';
    if (this.paso !== this.actual.abierto || (this.actual.espalda && !this.detras(desde))) return 'dano';
    if (pisando && this.golpear('pisoton', desde)) return 'golpe';
    return this.actual.hiere ? 'dano' : 'nada';
  }

  // Skips ahead to the retirada, never back.
  retirar() {
    const { ataque, retirada } = this.actual;
    if (!retirada) return;
    let start = 0;
    for (const [paso, dura] of ataque) {
      if (paso === retirada) break;
      start += dura;
    }
    if (this.ms >= 0) this.ms = Math.max(this.ms, start);
  }

  private get actual() {
    return this.jefe.fases[this.fase];
  }

  private donde(): { paso: Paso; t: number } {
    const { presentacionMs, cierreMs } = this.jefe;
    if (!this.golpes) return this.ms < 0 ? { paso: 'cierre', t: 1 + this.ms / cierreMs } : { paso: 'vencido', t: 0 };
    if (this.ms < 0)
      return this.fase ? { paso: 'cambio', t: 1 + this.ms / CAMBIO_MS } : { paso: 'presentacion', t: 1 + this.ms / presentacionMs };
    let ms = this.ms;
    for (const [paso, dura] of this.actual.ataque) {
      if (ms < dura) return { paso, t: ms / dura };
      ms -= dura;
    }
    // tick() keeps ms inside the attack.
    throw new Error('past the end of the attack');
  }
}
