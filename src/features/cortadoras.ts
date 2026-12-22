import Phaser from 'phaser';
import { hits, MOW, PALETTE } from '../art/cortadora';
import { PALETTE as PASTO, pasto } from '../art/decorado';
import { PAISAJES } from '../art/paisaje';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { alturaEn, CORTADORA } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

// Cortadoras: an Obstáculo. Touching one hurts, from above too, and a Golpe de gatito does nothing.
export default function cortadoras(level: LevelScene) {
  animate(level, 'cortadora', MOW, PALETTE, 6);
  const { terrain } = PAISAJES[level.layout.name];
  for (const { fromX, toX } of level.layout.cortadoras) {
    // Cut where the mower reaches, still tall to either side. Decoration only.
    const [reach, tall] = [32, 68];
    const strip = toX - fromX + 2 * (reach + tall);
    const ground = alturaEn(level.layout, fromX)!;
    animate(level, `pasto-${strip}`, [pasto(strip / 2, tall / 2)], PASTO, 1);
    level.add.image(fromX - reach - tall, ground, `pasto-${strip}-0`).setOrigin(0, 1).setDepth(1).setTint(terrain);
    const mower = level.physics.add.sprite(fromX, ground - MOW[0].length, 'cortadora-0').setDepth(5).play('cortadora');
    const body = mower.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    // The body is the whole frame; only the man and the mower drawn in it hurt.
    level.physics.add.overlap(level.panda, mower, () => hurt(level), () => {
      const panda = level.panda.body as Phaser.Physics.Arcade.Body;
      return hits(panda.left - body.left, panda.right - body.left, ground - panda.bottom, mower.flipX);
    });

    let dir = 1;
    level.onUpdate(() => {
      if (mower.x <= fromX) dir = 1;
      else if (mower.x >= toX) dir = -1;
      mower.setVelocityX(dir * CORTADORA.speed).setFlipX(dir < 0);
    });
  }
}
