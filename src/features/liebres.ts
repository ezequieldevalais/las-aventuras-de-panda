import { OREJAS, PALETTE, RUN } from '../art/liebre';
import { animate } from '../art/texture';
import { addEnemy } from '../enemy';
import { GROUND_Y, LIEBRE_RUN, LIEBRE_SIGHT } from '../level';
import { liebreRun } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// Liebres: the ears peek out, then one comes hopping at Panda and runs on past; defeated, it tumbles out of the screen.
export default function liebres(level: LevelScene) {
  animate(level, 'liebre-orejas', OREJAS, PALETTE, 1);
  animate(level, 'liebre-corre', RUN, PALETTE, 5);
  const { panda } = level;

  for (const x of level.layout.liebres) {
    // The grid is 32 tall: this far up, its bottom is on the path.
    const home = { x, y: GROUND_Y - 16 };
    const liebre = level.physics.add.sprite(x, home.y, 'liebre-orejas-0').setDepth(5);
    liebre.body.setAllowGravity(false).setSize(30, 20).setOffset(5, 10);
    // Since its ears showed.
    let ms: number | undefined;
    let defeated = false;
    const wait = () => {
      if (defeated) return;
      ms = undefined;
      liebre.disableBody(true, true);
    };
    wait();
    level.onRespawn(wait);

    addEnemy(level, liebre, () => {
      defeated = true;
      liebre.setFlipY(true);
      level.tweens.add({ targets: liebre, y: 600, duration: 700, ease: 'Sine.easeIn' });
    });

    level.onUpdate((_time, delta) => {
      if (defeated) return;
      if (ms === undefined) {
        const ahead = x - panda.x;
        if (ahead <= 0 || ahead > LIEBRE_SIGHT) return;
        ms = 0;
        liebre.setPosition(x, home.y).setFlipX(true).setVisible(true).play('liebre-orejas');
      }
      const at = liebreRun(home, (ms += delta));
      if (at.orejas) return;
      // Gone past: it stays gone.
      if (x - at.x > LIEBRE_RUN) liebre.disableBody(true, true);
      else if (liebre.body.enable) liebre.setPosition(at.x, at.y);
      else if (liebre.anims.getName() === 'liebre-orejas') liebre.enableBody(true, at.x, at.y, true, true).play('liebre-corre');
    });
  }
}
