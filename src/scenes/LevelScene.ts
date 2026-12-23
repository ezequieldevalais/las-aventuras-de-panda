import Phaser from 'phaser';
import { Panda } from '../entities/panda';
import { alturaEn, APOYO_HEIGHT, HEIGHT, miraEn, VISTA_ARRIBA, type Level } from '../level';
import { Rules, type Jugada } from '../rules';
import { pisoDelShow } from '../shows/stage';

// Every file in src/features is loaded automatically: add a file, don't edit this scene.
// Draw order is set with setDepth (background < 0, terrain 0, Panda 10).
const features = Object.values(
  import.meta.glob<(level: LevelScene) => void>('../features/*.ts', { eager: true, import: 'default' }),
);

export class LevelScene extends Phaser.Scene {
  rules!: Rules;
  // The layout of the level being played.
  layout!: Level;
  panda!: Panda;
  // The Corazones on screen, set by health.
  hearts!: Phaser.GameObjects.Image[];
  solids!: Phaser.Physics.Arcade.StaticGroup;
  // The height of the last support she stood on, and where the camera looks because of it.
  private apoyo = 0;
  private mira = { x: 0, y: 0 };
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
    const x = this.rules.puntoDeControlX;
    const body = this.panda.body as Phaser.Physics.Arcade.Body;
    // Feet right on the support, so that saying she is on it is true.
    body.reset(x, alturaEn(this.layout, x)! - 32);
    // reset() clears it until the next physics step: a jump pressed before that would flap.
    body.blocked.down = true;
    for (const fn of this.respawners) fn();
  }

  create({ levelIndex, previousAtunes, caja, secretoUsed, tiempoMs, jugada, secretos }: Partial<ReturnType<Rules['retry']>> & { jugada?: Jugada; secretos?: boolean }) {
    this.rules = new Rules(levelIndex, previousAtunes, caja, secretoUsed, tiempoMs, jugada, secretos);
    this.layout = this.rules.level;
    this.updaters = [];
    this.respawners = [];

    // Open at the bottom so Panda can fall into a Pozo.
    const { width, top } = this.layout;
    this.setWalls(0, width);
    this.cameras.main.setBounds(0, top, width, HEIGHT - top);

    this.solids = this.physics.add.staticGroup();
    for (const { fromX, toX, y } of this.layout.ground) this.addSolid(fromX, y, toX - fromX, HEIGHT - y);
    // Where it is as high as the level, the bounds of the world stop her.
    for (const { fromX, toX, y } of this.layout.roof) if (y > top) this.addSolid(fromX, top, toX - fromX, y - top);
    // Those of the Ramas flojas are added by their feature, which takes them away.
    for (const p of this.layout.platforms) if (!p.floja) this.addApoyo(p);

    const startX = this.rules.puntoDeControlX;
    this.panda = new Panda(this, startX, alturaEn(this.layout, startX)! - 40);
    // In a mirrored Pantalla she looks the other way.
    this.panda.setFlipX(!!this.layout.espejada);
    this.physics.add.collider(this.panda, this.solids);
    this.apoyo = alturaEn(this.layout, startX)!;
    // A Pantalla is seen whole: the camera stays put.
    if (this.rules.secretos) this.asomar();
    else if (!this.rules.pantalla) this.followPanda();

    for (const feature of features) feature(this);
  }

  update(time: number, delta: number) {
    this.panda.control(this.rules.controllable);
    for (const fn of this.updaters) fn(time, delta);
    this.mirar();
  }

  // The modo Secretos: Panda hangs on the Secreto, and the camera stays on the floor where its Show will be, which may
  // be far below (or, the Burbujero's, far above the start).
  private asomar() {
    const { x, y } = this.layout.secreto!;
    const body = this.panda.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.reset(x, y);
    this.cameras.main.centerOn(x, pisoDelShow(this.layout).y - VISTA_ARRIBA + HEIGHT / 2);
  }

  // Panda does not get past these two sides, nor over `top`, the top of the level unless given.
  setWalls(x: number, width: number, top = this.layout.top) {
    this.physics.world.setBounds(x, top, width, HEIGHT - top, true, true, true, false);
  }

  followPanda() {
    const { panda } = this;
    // Her x as it is when the camera reads it, already moved by the physics.
    this.mira = { get x() { return panda.x; }, y: 0 };
    this.mirar();
    this.cameras.main.startFollow(this.mira, true, 0.1, 0.1);
  }

  private mirar() {
    const body = this.panda.body as Phaser.Physics.Arcade.Body;
    // Hopping through a Caja she has no body, and what it says is old.
    if (body.enable && body.blocked.down) this.apoyo = body.bottom;
    this.mira.y = miraEn(this.apoyo, this.panda.y + 32) - VISTA_ARRIBA + HEIGHT / 2;
  }

  // Panda jumps through from below and lands on top.
  addApoyo({ x, y, width }: Level['platforms'][number]) {
    const body = this.addSolid(x, y, width, APOYO_HEIGHT).body as Phaser.Physics.Arcade.StaticBody;
    body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    return body;
  }

  // x, y is the top-left corner. Invisible: features draw the ground and platforms.
  private addSolid(x: number, y: number, width: number, height: number) {
    const solid = this.add.rectangle(x + width / 2, y + height / 2, width, height).setVisible(false);
    this.solids.add(solid);
    return solid;
  }
}
