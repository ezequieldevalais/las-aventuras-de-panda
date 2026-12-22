// Game rules. No Phaser imports: scenes report what happens to Panda, this decides the outcome.
import { START_X } from './level';

const INVULNERABLE_MS = 1500;
const SWIPE_MS = 150;
// From the start of one Golpe de gatito to the next.
const SWIPE_EVERY_MS = 400;

export class Rules {
  won = false;
  hearts = 3;
  checkpointX = START_X;
  private invulnerableMs = 0;
  private swipeWaitMs = 0;

  get invulnerable() {
    return this.invulnerableMs > 0;
  }

  // Game time, so a paused scene does not use up invulnerability.
  tick(ms: number) {
    this.invulnerableMs -= ms;
    this.swipeWaitMs -= ms;
  }

  // The Golpe de gatito is out and can defeat an Enemigo.
  get swiping() {
    return this.swipeWaitMs > SWIPE_EVERY_MS - SWIPE_MS;
  }

  // Returns whether a new Golpe de gatito came out.
  swipe() {
    if (this.swipeWaitMs > 0 || this.over) return false;
    this.swipeWaitMs = SWIPE_EVERY_MS;
    return true;
  }

  // Touched by an Enemigo or a Planta con espinas.
  hit() {
    if (this.invulnerable || this.over) return 'ignored';
    return this.loseHeart() ? 'hurt' : 'restart';
  }

  // Fell into a Pozo: invulnerability does not save him.
  fall() {
    if (this.over) return 'ignored';
    return this.loseHeart() ? 'respawn' : 'restart';
  }

  passCheckpoint(x: number) {
    this.checkpointX = Math.max(this.checkpointX, x);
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
