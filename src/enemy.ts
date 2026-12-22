import Phaser from 'phaser';
import { hurt } from './damage';
import type { LevelScene } from './scenes/LevelScene';

// The area a Golpe de gatito covers, in front of Panda.
export function swipeArea({ x, y, flipX }: Phaser.Physics.Arcade.Sprite) {
  return new Phaser.Geom.Rectangle(flipX ? x - 66 : x + 16, y - 20, 50, 44);
}

// What every Enemigo shares: touching hurts, a Golpe de gatito or a Pisotón defeats.
// defeat() only has to show it: the body is already off, so it no longer moves or hurts.
export function addEnemy(level: LevelScene, enemy: Phaser.Physics.Arcade.Sprite, defeat: () => void) {
  const body = enemy.body as Phaser.Physics.Arcade.Body;
  const beat = () => {
    body.enable = false;
    defeat();
  };

  level.physics.add.overlap(level.panda, enemy, () => {
    const panda = level.panda.body as Phaser.Physics.Arcade.Body;
    // Falling, and his feet were above the Enemigo a step ago.
    if (panda.velocity.y > 0 && panda.prev.y + panda.height <= body.top + 8) {
      beat();
      level.panda.setVelocityY(-420);
    } else hurt(level);
  });

  level.onUpdate(() => {
    if (!body.enable || !level.rules.swiping) return;
    const bounds = new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
    if (Phaser.Geom.Intersects.RectangleToRectangle(swipeArea(level.panda), bounds)) beat();
  });
}
