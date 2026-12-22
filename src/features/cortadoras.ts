import Phaser from 'phaser';
import { MOW, PALETTE } from '../art/cortadora';
import { PALETTE as PASTO, pasto } from '../art/decorado';
import { PAISAJES } from '../art/paisaje';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { CORTADORA, GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

// Cortadoras: an Obstáculo. Touching one hurts, from above too, and a Golpe de gatito does nothing.
export default function cortadoras(level: LevelScene) {
  animate(level, 'cortadora', MOW, PALETTE, 6);
  const { terrain } = PAISAJES[level.layout.name];
  for (const { fromX, toX } of level.layout.cortadoras) {
    // Cut where the mower reaches, still tall to either side. Decoration only.
    const [reach, tall] = [32, 68];
    const strip = toX - fromX + 2 * (reach + tall);
    animate(level, `pasto-${strip}`, [pasto(strip / 2, tall / 2)], PASTO, 1);
    level.add.image(fromX - reach - tall, GROUND_Y, `pasto-${strip}-0`).setOrigin(0, 1).setDepth(1).setTint(terrain);
    const mower = level.physics.add.sprite(fromX, GROUND_Y - MOW[0].length, 'cortadora-0').setDepth(5).play('cortadora');
    // Centred, so it still fits when flipped; its bottom is the path.
    const { width, height, speed } = CORTADORA;
    (mower.body as Phaser.Physics.Arcade.Body).setAllowGravity(false).setSize(width, height).setOffset(2, 2 * MOW[0].length - height);
    level.physics.add.overlap(level.panda, mower, () => hurt(level));

    let dir = 1;
    level.onUpdate(() => {
      if (mower.x <= fromX) dir = 1;
      else if (mower.x >= toX) dir = -1;
      mower.setVelocityX(dir * speed).setFlipX(dir < 0);
    });
  }
}
