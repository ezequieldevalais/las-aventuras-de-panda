import { OREJAS, PALETTE, RUN } from '../art/liebre';
import { animate } from '../art/texture';
import { addEnemy, tumble } from '../enemy';
import { alturaEn, LIEBRE_RUN, LIEBRE_SIGHT } from '../level';
import { liebreRun, liebreVuelta } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// Liebres: the ears peek out, then one comes hopping at Panda and runs on past; defeated, it tumbles out of the screen.
// In the Supervivencia it starts by itself and comes again after its run.
export default function liebres(level: LevelScene) {
  animate(level, 'liebre-orejas', OREJAS, PALETTE, 1);
  animate(level, 'liebre-corre', RUN, PALETTE, 5);
  const { panda } = level;

  const { pantalla } = level.rules;
  const { velocidad = 1 } = level.layout;
  const lugares = [
    ...level.layout.liebres.map((x) => ({ x, y: alturaEn(level.layout, x)!, hasta: x - LIEBRE_RUN })),
    ...(level.layout.liebresDePantalla ?? []),
  ];

  for (const { x, y, hasta } of lugares) {
    const run = Math.abs(hasta - x);
    // To the left, but for those of a mirrored Pantalla.
    const hacia = Math.sign(hasta - x);
    // The grid is 32 tall: this far up, its bottom is on what it runs on.
    const home = { x, y: y - 16 };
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
      tumble(level, liebre);
    });

    level.onUpdate((_time, delta) => {
      if (defeated) return;
      if (ms === undefined) {
        const ahead = x - panda.x;
        if (pantalla ? level.rules.quieto : ahead <= 0 || ahead > LIEBRE_SIGHT) return;
        ms = 0;
      }
      ms += delta;
      const at = liebreRun(home, pantalla ? liebreVuelta(ms, run, velocidad) : ms, velocidad, hacia);
      if (at.orejas) {
        if (!liebre.visible) liebre.setPosition(x, home.y).setFlipX(hacia < 0).setVisible(true).play('liebre-orejas');
        return;
      }
      // Gone past.
      if (hacia * (at.x - x) >= run) liebre.disableBody(true, true);
      else if (liebre.body.enable) liebre.setPosition(at.x, at.y);
      else if (liebre.anims.getName() === 'liebre-orejas') liebre.enableBody(true, at.x, at.y, true, true).play('liebre-corre');
    });
  }
}
