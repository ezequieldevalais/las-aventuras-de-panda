// Game rules. No Phaser imports: scenes report what happens to Panda, this decides the outcome.
export class Rules {
  won = false;

  reachBed() {
    this.won = true;
  }
}
