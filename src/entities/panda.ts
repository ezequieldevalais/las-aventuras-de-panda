import Phaser from 'phaser';
import { JUMP_SPEED, SPEED } from '../level';
import { salto } from '../sounds';

const BLACK = 0x1c1c22;
const WHITE = 0xffffff;
const PINK = 0xf2a0ac;

export class Panda extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: { A: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };

  // Set by a feature: jump pressed while in the air.
  onAirJump?: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    drawTextures(scene);
    super(scene, x, y, 'panda');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(10).setCollideWorldBounds(true);
    this.body!.setSize(48, 48).setOffset(16, 12);
    this.cursors = scene.input.keyboard!.createCursorKeys();
    this.wasd = scene.input.keyboard!.addKeys('A,D') as Panda['wasd'];
  }

  control(enabled: boolean) {
    if (!enabled) return;
    const { left, right, up, space } = this.cursors;
    const dir = Number(right.isDown || this.wasd.D.isDown) - Number(left.isDown || this.wasd.A.isDown);
    this.setVelocityX(dir * SPEED);
    if (dir) this.setFlipX(dir < 0);

    // Both keys are read every frame so neither keeps a stale "just pressed" flag.
    const pressedSpace = Phaser.Input.Keyboard.JustDown(space);
    const pressedUp = Phaser.Input.Keyboard.JustDown(up);
    if (!pressedSpace && !pressedUp) return;
    if (this.body!.blocked.down) {
      this.setVelocityY(-JUMP_SPEED);
      salto(this.scene);
    } else this.onAirJump?.();
  }

  get jumpHeld() {
    return this.cursors.space.isDown || this.cursors.up.isDown;
  }

  sleepAt(x: number, y: number) {
    (this.body as Phaser.Physics.Arcade.Body).enable = false;
    this.setTexture('panda-dormido').setFlipX(false).setPosition(x, y);
  }
}

// Both textures are 80x60, Panda facing right, feet on the bottom edge.
function drawTextures(scene: Phaser.Scene) {
  if (scene.textures.exists('panda')) return;
  const g = scene.make.graphics({}, false);

  // Black tail, raised.
  g.lineStyle(10, BLACK);
  g.strokePoints([{ x: 20, y: 38 }, { x: 9, y: 30 }, { x: 8, y: 16 }, { x: 14, y: 9 }] as Phaser.Math.Vector2[]);
  g.fillStyle(BLACK).fillCircle(14, 9, 5);
  // Legs.
  for (const x of [20, 30, 48, 58]) g.fillRoundedRect(x, 44, 8, 16, 3);
  body(g, 40, 38);
  head(g, 61, 25);
  // Eyes.
  g.fillStyle(0xf2c53d).fillCircle(58, 23, 3.5).fillCircle(70, 23, 3.5);
  g.fillStyle(BLACK).fillEllipse(58.5, 23, 2, 6).fillEllipse(70.5, 23, 2, 6);
  g.generateTexture('panda', 80, 60);

  // Curled up, eyes closed.
  g.clear();
  body(g, 36, 43);
  head(g, 58, 42);
  g.lineStyle(2, BLACK);
  g.lineBetween(52, 41, 58, 41).lineBetween(64, 41, 70, 41);
  g.lineStyle(10, BLACK);
  g.strokePoints([{ x: 14, y: 45 }, { x: 24, y: 54 }, { x: 48, y: 55 }] as Phaser.Math.Vector2[]);
  g.generateTexture('panda-dormido', 80, 60);
  g.destroy();
}

function body(g: Phaser.GameObjects.Graphics, x: number, y: number) {
  g.fillStyle(WHITE).fillEllipse(x, y, 52, 30);
  g.lineStyle(2, BLACK).strokeEllipse(x, y, 52, 30);
  // Heart-shaped patch on the back.
  g.fillStyle(BLACK).fillCircle(x - 9, y - 8, 6).fillCircle(x + 1, y - 8, 6);
  g.fillTriangle(x - 15, y - 6, x + 7, y - 6, x - 4, y + 7);
}

function head(g: Phaser.GameObjects.Graphics, x: number, y: number) {
  g.fillStyle(BLACK).fillTriangle(x - 15, y - 4, x - 13, y - 23, x - 1, y - 13);
  g.fillTriangle(x + 15, y - 4, x + 13, y - 23, x + 1, y - 13);
  g.fillStyle(WHITE).fillCircle(x, y, 16);
  g.lineStyle(2, BLACK).strokeCircle(x, y, 16);
  // Black cap over the top of the head.
  g.fillStyle(BLACK).slice(x, y, 16, Math.PI * 1.15, Math.PI * 1.85).fillPath();
  g.fillStyle(PINK).fillTriangle(x + 2, y + 4, x + 8, y + 4, x + 5, y + 8);
}
