import Phaser from 'phaser';
import { MOW, PALETTE } from '../art/cortadora';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { CORTADORA, GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

// Cortadoras: an Obstáculo. Touching one hurts, from above too, and a Golpe de gatito does nothing.
export default function cortadoras(level: LevelScene) {
  animate(level, 'cortadora', MOW, PALETTE, 6);
  for (const { fromX, toX } of level.layout.cortadoras) {
    const mower = level.physics.add.sprite(fromX, GROUND_Y - 30, 'cortadora-0').setDepth(5).play('cortadora');
    // Centred, so it still fits when flipped; its bottom is the path.
    const { width, height, speed } = CORTADORA;
    (mower.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setSize(width, height).setOffset(2, 60 - height);
    level.physics.add.overlap(level.panda, mower, () => hurt(level));

    let dir = 1;
    level.onUpdate(() => {
      if (mower.x <= fromX) dir = 1;
      else if (mower.x >= toX) dir = -1;
      mower.setVelocityX(dir * speed).setFlipX(dir < 0);
    });
  }
}
