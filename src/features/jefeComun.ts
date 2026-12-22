// What the Jefes share on screen. Named jefe[A-Z]* so that it is not loaded as a feature.
import Phaser from 'phaser';
import { swipeArea } from '../enemy';
import type { LevelScene } from '../scenes/LevelScene';
import { boing, pum } from '../sounds';

// The flash of a golpe.
export function golpeado(level: LevelScene, sprite: Phaser.GameObjects.Sprite) {
  pum(level);
  sprite.setTintFill(0xffffff);
  level.time.delayedCall(120, () => sprite.clearTint());
}

// Falling, and her feet were above it a step ago.
export function pisando({ panda }: LevelScene, sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody) {
  const body = panda.body as Phaser.Physics.Arcade.Body;
  return body.velocity.y > 0 && body.prev.y + body.height <= sprite.body.top + 8;
}

// Off the top of the Jefe.
export function rebotar(level: LevelScene) {
  boing(level);
  level.panda.setVelocityY(-420);
}

// Whether the Golpe de gatito is out and reaches that box.
export function alcanza({ rules, panda }: LevelScene, { x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return rules.swiping && Phaser.Geom.Intersects.RectangleToRectangle(swipeArea(panda), new Phaser.Geom.Rectangle(x, y, width, height));
}

// The red arrow that warns of an attack. It points to the left until scaled by -1.
export function flechaRoja(level: LevelScene, y: number) {
  return level.add.triangle(0, y, 0, 22, 38, 0, 38, 44, 0xe8504f).setStrokeStyle(4, 0x1c1c22).setDepth(7).setVisible(false);
}
