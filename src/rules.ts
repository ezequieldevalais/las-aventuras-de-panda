// Game rules. No Phaser imports: scenes report what happens to Panda, this decides the outcome.
import { CONDOR } from './condor';
import { GROUND_Y, LEVELS, START_X, type Level } from './level';
import { MOCHILERO } from './mochilero';
import { cuantosEnemigos, LEJOS, pantalla } from './pantallas';
import { Pelea } from './pelea';
import { PERRO } from './perro';
import { VETERINARIO } from './veterinario';

export const MAX_HEARTS = 3;
const INVULNERABLE_MS = 1500;
// The end of invulnerability, when Panda flickers out of being Pompuda.
const WARNING_MS = 400;
const MAX_FLAPS = 1;
const SWIPE_MS = 150;
// From the start of one Golpe de gatito to the next.
const SWIPE_EVERY_MS = 400;
// Still this long, Panda does the Lavado, which lasts this long.
const LAVADO_AFTER_MS = 5000;
const LAVADO_MS = 3000;
export const SHOW_MS = 10000;
// After the Show nothing that touches her hurts for this long: whatever wandered onto her meanwhile.
const TRAS_SHOW_MS = 1500;

// In the Supervivencia: the view arriving at a new Pantalla, and then how long its Enemigos wait.
export const PASO_MS = 500;
export const ESPERA_MS = 1000;

// What a Pantalla starts with.
export type Jugada = { pantalla: number; hearts: number; wings: boolean };
export const INICIO: Jugada = { pantalla: 1, hearts: MAX_HEARTS, wings: false };

const JEFES = { condor: CONDOR, mochilero: MOCHILERO, veterinario: VETERINARIO, perro: PERRO };
// This far into the Arena, the fight starts: all of Panda is inside.
const ENTRAR = 60;

// The last Caja reached, with the latitas eaten by then.
type Caja = { x: number; eaten: number[] };

export class Rules {
  // Panda is getting in or out of a Caja: no control and nothing hurts her.
  // Every level starts in one, and so does coming back without Corazones.
  inCaja = true;
  won = false;
  hearts = MAX_HEARTS;
  puntoDeControlX: number;
  wings = false;
  // The fight with the Jefe, once Panda walks into the Arena. A retry starts with none.
  pelea?: Pelea;
  private eaten: number[];
  private invulnerableMs = 0;
  private flaps = MAX_FLAPS;
  private swipeWaitMs = 0;
  private stillMs = 0;
  // What is left of the Show plus the time after it.
  private showMs = 0;
  // The level or the Pantalla being played.
  readonly level: Level;
  // Enemigos of the Pantalla still to defeat.
  faltan = 0;
  // Clearing this Pantalla gave a Corazón back.
  recuperado = false;
  private pasoMs = 0;
  private esperaMs = 0;

  // previousAtunes: the ones from the levels already finished.
  constructor(
    readonly levelIndex = 0,
    private previousAtunes = 0,
    private caja?: Caja,
    // The level's Secreto already gave its Show in this Partida.
    public secretoUsed = false,
    // How long this Partida has taken so far.
    public tiempoMs = 0,
    // Only in the Supervivencia, where the level does not count.
    private jugada?: Jugada,
    // The modo Secretos: only to watch this level's Show. Not a Partida, so nothing counts.
    readonly modoSecretos = false,
  ) {
    this.puntoDeControlX = caja?.x ?? START_X;
    this.eaten = [...(caja?.eaten ?? [])];
    this.level = LEVELS[levelIndex];
    if (modoSecretos) this.inCaja = false;
    if (!jugada) return;
    const p = pantalla(jugada.pantalla);
    this.level = p;
    this.hearts = jugada.hearts;
    this.wings = jugada.wings;
    this.inCaja = false;
    this.puntoDeControlX = p.inicio;
    this.faltan = cuantosEnemigos(p);
    // The first one has no view to wait for.
    this.pasoMs = jugada.pantalla > 1 ? PASO_MS : 0;
    this.esperaMs = ESPERA_MS;
  }

  // The number of the Pantalla; none in a level.
  get pantalla() {
    return this.jugada?.pantalla;
  }

  // The view is still arriving.
  get paso() {
    return this.pasoMs > 0;
  }

  // The Enemigos neither move nor hurt yet.
  get quieto() {
    return this.pasoMs > 0 || this.esperaMs > 0;
  }

  get limpia() {
    return !!this.jugada && this.faltan === 0;
  }

  // An Enemigo was defeated.
  defeat() {
    this.faltan--;
    // Every 4th Pantalla gives a Corazón back. Not to who has none left: that jugada is over.
    if (this.faltan || !this.jugada || this.jugada.pantalla % 4 || this.over || this.hearts === MAX_HEARTS) return;
    this.hearts++;
    this.recuperado = true;
  }

  // What to start after a Pantalla.
  siguiente() {
    const { hearts, wings, tiempoMs } = this;
    return { jugada: { pantalla: this.jugada!.pantalla + 1, hearts, wings }, tiempoMs };
  }

  get atunes() {
    return this.eaten.length;
  }

  // Whether that latita, by its place in the level's list, is already hers.
  ate(can: number) {
    return this.eaten.includes(can);
  }

  get isLastLevel() {
    return this.levelIndex === LEVELS.length - 1;
  }

  get totalAtunes() {
    return this.previousAtunes + this.atunes;
  }

  // What to start after the Camita: the next level, or after the last one the day again.
  next() {
    if (this.isLastLevel) return { levelIndex: 0, previousAtunes: 0 };
    return { levelIndex: this.levelIndex + 1, previousAtunes: this.totalAtunes };
  }

  // What to start without Corazones: this same level, from the last Caja reached.
  retry() {
    const { levelIndex, previousAtunes, caja, secretoUsed, tiempoMs } = this;
    return { levelIndex, previousAtunes, caja, secretoUsed, tiempoMs };
  }

  // What to start over from zero: this level, or the Supervivencia from its first Pantalla.
  empezar() {
    if (this.jugada) return { jugada: INICIO };
    const { levelIndex, previousAtunes } = this;
    return { levelIndex, previousAtunes };
  }

  get inShow() {
    return this.showMs > TRAS_SHOW_MS;
  }

  // Panda is startled by the Jefe that just showed up: no control and nothing hurts her.
  get susto() {
    return this.pelea?.paso === 'presentacion';
  }

  // Whether the player moves her.
  get controllable() {
    return !this.modoSecretos && !this.won && !this.inCaja && !this.inShow && !this.susto && !this.paso && !this.limpia;
  }

  // In the modo Secretos, the Show is over: back to the list.
  get mirado() {
    return this.modoSecretos && this.secretoUsed && !this.inShow;
  }

  // Picked up the Secreto. Returns whether the Show started.
  startShow() {
    if (this.secretoUsed || this.over || this.inCaja) return false;
    this.secretoUsed = true;
    this.showMs = SHOW_MS + TRAS_SHOW_MS;
    this.swipeWaitMs = 0;
    this.stillMs = 0;
    return true;
  }

  get invulnerable() {
    return this.invulnerableMs > 0;
  }

  // Bristled in the susto and while invulnerable; in the warning, every other tenth of a second.
  get pompuda() {
    const ms = this.invulnerableMs;
    return this.susto || ms > WARNING_MS || (ms > 0 && Math.floor(ms / 100) % 2 === 0);
  }

  // Game time, so a paused scene does not use up invulnerability.
  // still: on a support, with no movement or jump pressed.
  tick(ms: number, still = false) {
    if (!this.modoSecretos && !this.won && !this.inShow && !this.paso && !this.limpia) this.tiempoMs += ms;
    if (this.paso) this.pasoMs -= ms;
    else this.esperaMs -= ms;
    this.invulnerableMs -= ms;
    this.swipeWaitMs -= ms;
    this.showMs -= ms;
    this.stillMs = still && !this.swiping && !this.inCaja && !this.inShow && !this.over ? this.stillMs + ms : 0;
  }

  get lavado() {
    return this.stillMs % (LAVADO_AFTER_MS + LAVADO_MS) >= LAVADO_AFTER_MS;
  }

  // The Golpe de gatito is out and can defeat an Enemigo.
  get swiping() {
    return this.swipeWaitMs > SWIPE_EVERY_MS - SWIPE_MS;
  }

  // Returns whether a new Golpe de gatito came out.
  swipe() {
    if (this.modoSecretos || this.swipeWaitMs > 0 || this.over || this.inCaja || this.inShow || this.susto) return false;
    this.swipeWaitMs = SWIPE_EVERY_MS;
    this.stillMs = 0;
    return true;
  }

  // Touched by an Enemigo or a Planta con espinas.
  hit() {
    if (this.modoSecretos || this.invulnerable || this.showMs > 0 || this.over || this.inCaja || this.susto || this.limpia) return 'ignored';
    this.stillMs = 0;
    if (this.wings) {
      this.wings = false;
      this.invulnerableMs = INVULNERABLE_MS;
      return 'wingsLost';
    }
    return this.loseHeart() ? 'hurt' : 'restart';
  }

  // Falling, and her feet were above the bird a step ago. Still invulnerable means she is falling
  // from a knockback, which is not a Rebote.
  // A bird that can be beaten takes a Pisotón even then, like any Enemigo.
  rebote(vy: number, feetWere: number, birdTop: number, beatable = false) {
    return (beatable || !this.invulnerable) && vy > 0 && feetWere <= birdTop + 8;
  }

  // Fell into a Pozo: invulnerability does not save her.
  fall() {
    if (this.modoSecretos || this.over || this.inCaja || this.inShow || this.limpia) return 'ignored';
    this.stillMs = 0;
    this.wings = false;
    return this.loseHeart() ? 'respawn' : 'restart';
  }

  eatChurro() {
    if (this.over) return;
    // In the Supervivencia a Churro never gives a Corazón.
    if (this.wings && !this.jugada) this.hearts = Math.min(MAX_HEARTS, this.hearts + 1);
    this.wings = true;
  }

  eatAtun(can: number) {
    if (!this.modoSecretos && !this.over) this.eaten.push(can);
  }

  // Returns whether Panda flapped.
  flap() {
    if (!this.wings || this.flaps === 0) return false;
    this.flaps--;
    return true;
  }

  // Touched the ground.
  land() {
    this.flaps = MAX_FLAPS;
  }

  passPuntoDeControl(x: number) {
    this.puntoDeControlX = Math.max(this.puntoDeControlX, x);
  }

  // Returns whether Panda gets in: only the first time at each Caja.
  reachCaja(x: number) {
    if (this.modoSecretos || this.over || (this.caja && x <= this.caja.x)) return false;
    this.caja = { x, eaten: [...this.eaten] };
    this.hearts = MAX_HEARTS;
    this.inCaja = true;
    return true;
  }

  leaveCaja() {
    this.inCaja = false;
  }

  // Returns whether the fight with the Jefe started just now.
  enterArena(pandaX: number) {
    const { arena } = this.level;
    if (!arena || this.pelea || this.over || this.inCaja || pandaX < arena.x + ENTRAR) return false;
    this.pelea = new Pelea(JEFES[arena.jefe], arena.x);
    return true;
  }

  reachBed() {
    this.won = true;
  }

  private get over() {
    return this.won || this.hearts === 0;
  }

  // Returns whether Panda still has hearts.
  private loseHeart() {
    this.hearts--;
    this.invulnerableMs = INVULNERABLE_MS;
    return this.hearts > 0;
  }
}

// As `1:23.4`, cut to the tenth: never shown as more than it has been.
export function formatTiempo(ms: number) {
  const tenths = Math.floor(ms / 100);
  const seconds = String(Math.floor(tenths / 10) % 60).padStart(2, '0');
  return `${Math.floor(tenths / 600)}:${seconds}.${tenths % 10}`;
}

// The warning before a chase.
const ALERT_MS = 1000;
const CHASE_MS = 4000;
const PANT_MS = 2000;

// The mood of one Bandurria: calm until bothered; then it takes alert, chases, pants and calms down.
export class Bandurria {
  mood: 'calm' | 'alert' | 'chasing' | 'panting' = 'calm';
  private ms = 0;

  // Once angry, the next Pisotón or Golpe de gatito beats it.
  get vulnerable() {
    return this.mood === 'chasing' || this.mood === 'panting';
  }

  // Returns whether it took alert just now.
  anger() {
    if (this.mood !== 'calm') return false;
    this.mood = 'alert';
    this.ms = ALERT_MS;
    return true;
  }

  // Forgets the chase: Panda reappeared somewhere else.
  calm() {
    this.mood = 'calm';
  }

  tick(ms: number) {
    if (this.mood === 'calm') return;
    this.ms -= ms;
    if (this.ms > 0) return;
    if (this.mood === 'alert') [this.mood, this.ms] = ['chasing', CHASE_MS];
    else if (this.mood === 'chasing') [this.mood, this.ms] = ['panting', PANT_MS];
    else this.mood = 'calm';
  }
}

const BRASA_MS = 2000;
// The warning before the llamarada.
const AVISO_MS = 1000;
const LLAMARADA_MS = 2000;

// The cycle of a Fogón, `ms` after it starts in brasa baja.
export function fogonPhase(ms: number) {
  const at = ms % (BRASA_MS + AVISO_MS + LLAMARADA_MS);
  if (at < BRASA_MS) return 'brasa';
  return at < BRASA_MS + AVISO_MS ? 'aviso' : 'llamarada';
}

const APAGADA_MS = 2000;
// The hiss that warns of the fire.
const SILBIDO_MS = 1000;
const FUEGO_MS = 1500;

// The cycle of a Fuga de gas, `ms` after the level starts; `desfase` is how far into its turn it starts, from 0 to 1.
export function fugaPhase(ms: number, desfase = 0) {
  const turn = APAGADA_MS + SILBIDO_MS + FUEGO_MS;
  const at = (ms + desfase * turn) % turn;
  if (at < APAGADA_MS) return 'apagada';
  return at < APAGADA_MS + SILBIDO_MS ? 'aviso' : 'fuego';
}

// A Topo is underground, then its mound shakes, then it is out.
const TOPO_BAJO_MS = 1500;
const TOPO_AVISO_MS = 600;
const TOPO_AFUERA_MS = 1500;

// The cycle of a Topo, `ms` after the level starts. It only hurts, and can only be defeated, while 'afuera'.
// `velocidad`, that of a Pantalla, only shortens its time underground.
export function topoPhase(ms: number, velocidad = 1) {
  const bajo = TOPO_BAJO_MS / velocidad;
  const at = ms % (bajo + TOPO_AVISO_MS + TOPO_AFUERA_MS);
  if (at < bajo) return 'bajo';
  return at < bajo + TOPO_AVISO_MS ? 'aviso' : 'afuera';
}

// From the step on a Rama floja: it shakes, then it is gone, then it is back.
const TIEMBLA_MS = 500;
const CAIDA_MS = 2500;

export class RamaFloja {
  // Since Panda stepped on it.
  private ms?: number;

  get phase() {
    if (this.ms === undefined) return 'firme';
    return this.ms < TIEMBLA_MS ? 'tiembla' : 'caida';
  }

  step() {
    this.ms ??= 0;
  }

  // Panda reappeared: it is in its place again.
  reset() {
    this.ms = undefined;
  }

  tick(ms: number) {
    if (this.ms === undefined) return;
    this.ms += ms;
    if (this.ms >= TIEMBLA_MS + CAIDA_MS) this.reset();
  }
}

// -1 to 1 and back in straight lines, once per turn of t; 0 and rising at 0.
const zigzag = (t: number) => 1 - 4 * Math.abs(((t + 0.25) % 1) - 0.5);

// Where a Chaqueta amarilla is `ms` after it starts at `home`: to and fro, zigzagging up and down.
// `hacia` -1 starts it to the left.
export function chaquetaFlight(home: { x: number; y: number }, ms: number, hacia = 1) {
  return { x: home.x + hacia * 60 * zigzag(ms / 3200), y: home.y + 30 * zigzag(ms / 800) };
}

// A Trucha waits under the Agua, warns there and jumps.
const QUIETA_MS = 1600;
const BURBUJAS_MS = 800;
const SALTO_MS = 1100;
// Where its arc starts and ends, out of sight.
const HONDO_Y = GROUND_Y + 30;
// Half of what it covers sideways.
const TRUCHA_DRIFT = 20;

// The Trucha whose arc tops out at `home`, `ms` after it starts its wait.
export function truchaJump(home: { x: number; y: number }, ms: number) {
  const at = (ms % (QUIETA_MS + BURBUJAS_MS + SALTO_MS)) - QUIETA_MS - BURBUJAS_MS;
  if (at < 0) {
    const phase = at < -BURBUJAS_MS ? ('quieta' as const) : ('aviso' as const);
    return { phase, x: home.x + TRUCHA_DRIFT, y: HONDO_Y };
  }
  const t = at / SALTO_MS;
  return {
    phase: 'salto' as const,
    x: home.x + TRUCHA_DRIFT * (1 - 2 * t),
    y: HONDO_Y - (HONDO_Y - home.y) * 4 * t * (1 - t),
  };
}

// Closer than this it would come down almost vertically.
const TERO_NEAR = 150;
const TERO_REACH = 240;
// Its middle stays this far inside a Pantalla.
const TERO_MARGEN = 30;

// The attack of a Tero from where it hovers, aimed at where Panda is now: half a turn that bottoms
// out on her and ends on the other side. Returns where it is from 0 to 1 of the flight, or nothing
// if she is too close or too far. With a `width`, that of a Pantalla, the flight is cut short not to leave it.
export function teroAttack(from: { x: number; y: number }, panda: { x: number; y: number }, width?: number) {
  const dx = panda.x - from.x;
  const dy = panda.y - from.y;
  if (Math.abs(dx) < TERO_NEAR || Math.abs(dx) > TERO_REACH) return;
  // Copied: 'from' is the Tero's sprite, which the flight itself moves.
  const { x, y } = from;
  const [min, max] = width ? [TERO_MARGEN, width - TERO_MARGEN] : [-Infinity, Infinity];
  return (t: number) => ({
    x: Math.max(min, Math.min(max, x + dx * (1 - Math.cos(Math.PI * t)))),
    y: y + dy * Math.sin(Math.PI * t),
  });
}

// The Liebre's ears peek out this long before it comes.
const OREJAS_MS = 800;
const LIEBRE_SPEED = 240;
const HOP_MS = 400;
const HOP_HEIGHT = 40;

// Where a Liebre is `ms` after its ears show at `home`: then it hops to the left, or to the right with `hacia` 1,
// and never turns back.
export function liebreRun(home: { x: number; y: number }, ms: number, velocidad = 1, hacia = -1) {
  // What it has run, in ms at its usual speed.
  const running = Math.max(0, ms - OREJAS_MS) * velocidad;
  const t = (running % HOP_MS) / HOP_MS;
  return { x: home.x + (hacia * LIEBRE_SPEED * running) / 1000, y: home.y - HOP_HEIGHT * 4 * t * (1 - t), orejas: ms < OREJAS_MS };
}

// In the Supervivencia, this long after they are gone the Liebre, the Murciélago and the Chimango are back.
export const VUELVE_MS = 2000;

// There a Chimango comes in from the side, once its wait is over, and never on top of her.
export function chimangoEntra(espera: number, entrada: { x: number; y: number }, panda: { x: number; y: number }) {
  return espera <= 0 && Math.hypot(entrada.x - panda.x, entrada.y - panda.y) >= LEJOS;
}

// The `ms` of a Liebre of the Supervivencia, which after running `run` comes again.
export function liebreVuelta(ms: number, run: number, velocidad = 1) {
  return ms % (OREJAS_MS + (run / (LIEBRE_SPEED * velocidad)) * 1000 + VUELVE_MS);
}

export const MURCIELAGO_PICADA_MS = 900;
// It opens its eyes this long before it lets go.
export const MURCIELAGO_AVISO_MS = 600;
// By then it is far above the screen.
const HUIDO_MS = 2.2 * MURCIELAGO_PICADA_MS;

// What a Murciélago does `ms` after it wakes. Only in the Supervivencia does it come back.
export function murcielagoPhase(ms: number, velocidad = 1) {
  if (ms < MURCIELAGO_AVISO_MS) return 'aviso';
  const ido = MURCIELAGO_AVISO_MS + HUIDO_MS / velocidad;
  if (ms <= ido) return 'picada';
  return ms < ido + VUELVE_MS ? 'ido' : 'vuelve';
}
// The least it covers sideways while leaving, and how high it has climbed one picada's time after the bottom.
const HUIDA_DRIFT = 150;
const HUIDA_RISE = 600;

// Where a Murciélago is `ms` after it lets go of `from`: a picada that bottoms out on `target`, where Panda was
// then, and on it goes, up and away. So she can get out of its way.
export function murcielagoPicada(from: { x: number; y: number }, target: { x: number; y: number }, ms: number) {
  const t = ms / MURCIELAGO_PICADA_MS;
  const dx = target.x - from.x;
  if (t <= 1) return { x: from.x + dx * t, y: from.y + (target.y - from.y) * Math.sin((Math.PI / 2) * t) };
  const away = (dx < 0 ? -1 : 1) * Math.max(Math.abs(dx), HUIDA_DRIFT);
  return { x: target.x + away * (t - 1), y: target.y - HUIDA_RISE * (t - 1) ** 2 };
}
