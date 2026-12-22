import Phaser from 'phaser';
import { Panda } from '../entities/panda';
import { GROUND, GROUND_Y, HEIGHT, LEVEL_WIDTH, PLATFORMS, START_X } from '../level';
import { Rules } from '../rules';

// Every file in src/features is loaded automatically: add a file, don't edit this scene.
// Draw order is set with setDepth (background < 0, terrain 0, Panda 10).
const features = Object.values(
  import.meta.glob<(level: LevelScene) => void>('../features/*.ts', { eager: true, import: 'default' }),
);

export class LevelScene extends Phaser.Scene {
  rules!: Rules;
  panda!: Panda;
  solids!: Phaser.Physics.Arcade.StaticGroup;
  private updaters: ((time: number, delta: number) => void)[] = [];

  private respawners: (() => void)[] = [];

  constructor() {
    super('level');
  }

  // Cleared on every restart, unlike listeners added to scene.events.
  onUpdate(fn: (time: number, delta: number) => void) {
    this.updaters.push(fn);
  }

  // Panda is back at a Punto de control after falling into a Pozo.
  onRespawn(fn: () => void) {
    this.respawners.push(fn);
  }

  respawn() {
    this.panda.body!.reset(this.rules.puntoDeControlX, GROUND_Y - 40);
    for (const fn of this.respawners) fn();
  }

  create() {
    this.rules = new Rules();
    this.updaters = [];
    this.respawners = [];

    // Open at the bottom so Panda can fall into a Pozo.
    this.physics.world.setBounds(0, 0, LEVEL_WIDTH, HEIGHT, true, true, true, false);
    this.cameras.main.setBounds(0, 0, LEVEL_WIDTH, HEIGHT);

    this.solids = this.physics.add.staticGroup();
    for (const { fromX, toX } of GROUND) this.addSolid(fromX, GROUND_Y, toX - fromX, HEIGHT - GROUND_Y);
    for (const p of PLATFORMS) this.addSolid(p.x, p.y, p.width, 24);

    this.panda = new Panda(this, START_X, GROUND_Y - 40);
    this.physics.add.collider(this.panda, this.solids);
    this.cameras.main.startFollow(this.panda, true, 0.1, 0.1);

    for (const feature of features) feature(this);
  }

  update(time: number, delta: number) {
    this.panda.control(!this.rules.won);
    for (const fn of this.updaters) fn(time, delta);
  }

  // x, y is the top-left corner. Invisible: features/forest.ts draws the ground and platforms.
  private addSolid(x: number, y: number, width: number, height: number) {
    this.solids.add(this.add.rectangle(x + width / 2, y + height / 2, width, height).setVisible(false));
  }
}
