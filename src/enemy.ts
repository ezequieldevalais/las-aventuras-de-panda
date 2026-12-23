import Phaser from 'phaser';
import { hurt } from './damage';
import type { LevelScene } from './scenes/LevelScene';
import { boing, pum } from './sounds';

// The area a Golpe de gatito covers, in front of Panda.
export function swipeArea({ x, y, flipX }: Phaser.Physics.Arcade.Sprite) {
  return new Phaser.Geom.Rectangle(flipX ? x - 66 : x + 16, y - 20, 50, 44);
}

// Defeated: it tumbles out of the screen.
export function tumble(level: LevelScene, enemy: Phaser.Physics.Arcade.Sprite) {
  enemy.setFlipY(true);
  level.tweens.add({ targets: enemy, y: level.cameras.main.worldView.bottom + 60, duration: 700, ease: 'Sine.easeIn' });
}

export function swipes(level: LevelScene, enemy: Phaser.Physics.Arcade.Sprite) {
  const body = enemy.body as Phaser.Physics.Arcade.Body;
  if (!body.enable || !level.rules.swiping) return false;
  const bounds = new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
  return Phaser.Geom.Intersects.RectangleToRectangle(swipeArea(level.panda), bounds);
}

// At the start of a Pantalla an Enemigo waits: with no body it neither moves nor hurts.
export function espera(level: LevelScene, enemy: Phaser.Physics.Arcade.Sprite) {
  const body = enemy.body as Phaser.Physics.Arcade.Body;
  let waiting = level.rules.quieto;
  if (waiting) {
    body.enable = false;
    enemy.anims.pause();
  }
  level.onUpdate(() => {
    if (!waiting || level.rules.quieto) return;
    waiting = false;
    // Not one that is away, like a Topo underground: its body comes back with it.
    body.enable = enemy.active;
    enemy.anims.resume();
  });
}

// What every Enemigo shares: touching hurts, a Golpe de gatito or a Pisotón defeats.
// defeat() only has to show it: the body is already off, so it no longer moves or hurts.
export function addEnemy(level: LevelScene, enemy: Phaser.Physics.Arcade.Sprite, defeat: () => void) {
  const body = enemy.body as Phaser.Physics.Arcade.Body;
  const beat = () => {
    body.enable = false;
    level.rules.defeat();
    defeat();
  };

  espera(level, enemy);

  // Where its top was a step ago. body.prev does not tell: a tween moves the Tero outside the physics step.
  let previousTop = body.top;
  level.physics.world.on('worldstep', () => (previousTop = body.top));

  level.physics.add.overlap(level.panda, enemy, () => {
    const panda = level.panda.body as Phaser.Physics.Arcade.Body;
    // Falling, and her feet were above the Enemigo a step ago.
    if (panda.velocity.y > 0 && panda.prev.y + panda.height <= previousTop + 8) {
      beat();
      boing(level);
      level.panda.setVelocityY(-420);
    } else hurt(level);
  });

  level.onUpdate(() => {
    if (swipes(level, enemy)) {
      beat();
      pum(level);
    }
  });
}
