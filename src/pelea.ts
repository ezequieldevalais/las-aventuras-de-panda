// The fight with a Jefe, the part all three share: entrance, the golpes left, one golpe per opening and the end.
// No Phaser: the scene reports what happens and draws what this says. Each Jefe brings its Fase.
import { WIDTH } from './level';

export const GOLPES_POR_FASE = 3;
// From the moment Panda walks in to the first attack.
export const ENTRADA_MS = 2000;
// The closest to the edges of the Arena that an attack aims.
const MARGEN = 90;

export type Golpe = 'pisoton' | 'zarpazo';

export type Fase = {
  // One attack, step by step with its ms; it repeats.
  ataque: readonly (readonly [paso: string, ms: number])[];
  // The step in which a golpe counts, and with what.
  abierto: string;
  con: readonly Golpe[];
  // Where the attack goes on after a golpe, or after hurting Panda.
  retirada: string;
};

export class Pelea {
  golpes = GOLPES_POR_FASE;
  // Where the current attack aims, and where the one before did.
  blanco: number;
  desde: number;
  // Into the current attack; negative during the entrance.
  private ms = -ENTRADA_MS;
  private golpeado = false;

  constructor(
    private fase: Fase,
    private arenaX: number,
  ) {
    this.blanco = this.desde = arenaX + WIDTH - 260;
  }

  // 'entrada', a step of the attack or 'vencido'.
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

  tick(ms: number, pandaX: number) {
    if (!this.golpes) return;
    const entrando = this.ms < 0;
    this.ms += ms;
    const total = this.fase.ataque.reduce((sum, [, dura]) => sum + dura, 0);
    if (this.ms < (entrando ? 0 : total)) return;
    if (!entrando) this.ms -= total;
    this.golpeado = false;
    this.desde = this.blanco;
    this.blanco = Math.min(Math.max(pandaX, this.arenaX + MARGEN), this.arenaX + WIDTH - MARGEN);
  }

  // Returns whether it counted.
  golpear(con: Golpe) {
    if (this.golpeado || this.paso !== this.fase.abierto || !this.fase.con.includes(con)) return false;
    this.golpes--;
    this.golpeado = true;
    this.retirar();
    return true;
  }

  // Panda is touching the Jefe; pisando, coming down on top of it. 'dano' is the same as an Enemigo's.
  contacto(pisando: boolean) {
    const paso = this.paso;
    if (this.golpeado || paso === 'entrada' || paso === 'vencido') return 'nada';
    if (paso !== this.fase.abierto) return 'dano';
    return pisando && this.golpear('pisoton') ? 'golpe' : 'nada';
  }

  // Skips ahead to the retirada, never back.
  retirar() {
    let start = 0;
    for (const [paso, dura] of this.fase.ataque) {
      if (paso === this.fase.retirada) break;
      start += dura;
    }
    if (this.ms >= 0) this.ms = Math.max(this.ms, start);
  }

  private donde() {
    if (!this.golpes) return { paso: 'vencido', t: 0 };
    if (this.ms < 0) return { paso: 'entrada', t: 1 + this.ms / ENTRADA_MS };
    let ms = this.ms;
    for (const [paso, dura] of this.fase.ataque) {
      if (ms < dura) return { paso, t: ms / dura };
      ms -= dura;
    }
    // tick() keeps ms inside the attack.
    throw new Error('past the end of the attack');
  }
}
