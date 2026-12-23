import { PALETTE, RUN, SIT, STAND } from '../art/nino';
import { animate } from '../art/texture';
import { addEnemy } from '../enemy';
import { alturaEn, NINO_RUN } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { uaah } from '../sounds';

const SIGHT = 280;

// Niños: wait, then run at Panda when she comes near; defeated, they sit down and pout.
export default function ninos(level: LevelScene) {
  animate(level, 'nino-espera', STAND, PALETTE, 1);
  animate(level, 'nino-corre', RUN, PALETTE, 10);
  animate(level, 'nino-puchero', SIT, PALETTE, 2);
  const { panda } = level;
  const { velocidad = 1, espejada } = level.layout;

  for (const { fromX, toX, x = toX, y = alturaEn(level.layout, x)! } of level.layout.ninos) {
    const nino = level.physics.add.sprite(x, y - 28, 'nino-espera-0').setDepth(5).setFlipX(!espejada);
    nino.body.setAllowGravity(false).setSize(28, 46).setOffset(6, 10);

    addEnemy(level, nino, () => {
      uaah(level);
      nino.play('nino-puchero');
    });

    level.onUpdate(() => {
      if (!nino.body.enable) return;
      const dx = panda.x - nino.x;
      const near = Math.abs(dx) <= SIGHT;
      if (near) nino.setFlipX(dx < 0);
      // Never leaves his stretch of path.
      const run = near && Math.abs(dx) > 6 && (dx < 0 ? nino.x > fromX : nino.x < toX);
      nino.setVelocityX(run ? Math.sign(dx) * NINO_RUN * velocidad : 0);
      nino.play(run ? 'nino-corre' : 'nino-espera', true);
    });
  }
}
