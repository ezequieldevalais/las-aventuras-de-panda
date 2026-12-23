import { COLGADO, DESPIERTO, PALETTE, VUELA } from '../art/murcielago';
import { animate } from '../art/texture';
import { addEnemy, tumble } from '../enemy';
import { MURCIELAGO_CUELGA, MURCIELAGO_SIGHT } from '../level';
import { MURCIELAGO_PICADA_MS, murcielagoPicada } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// It opens its eyes this long before it lets go.
const AVISO_MS = 600;
// By then it is far above the screen.
const GONE_MS = AVISO_MS + 2.2 * MURCIELAGO_PICADA_MS;

// Murciélagos: hang from the rock, open their eyes, swoop at Panda and fly off; defeated, they tumble out of the screen.
export default function murcielagos(level: LevelScene) {
  animate(level, 'murcielago-colgado', COLGADO, PALETTE, 1);
  animate(level, 'murcielago-despierta', DESPIERTO, PALETTE, 1);
  animate(level, 'murcielago-vuela', VUELA, PALETTE, 12);
  const { panda } = level;

  for (const { x, y } of level.layout.murcielagos) {
    // The grid is 32 tall: this far down, its feet are on the rock.
    const home = { x, y: y + MURCIELAGO_CUELGA };
    const bat = level.physics.add.sprite(x, home.y, 'murcielago-colgado-0').setDepth(5);
    bat.body.setAllowGravity(false).setSize(24, 20).setOffset(4, 8);
    // Since it opened its eyes.
    let ms: number | undefined;
    let target: { x: number; y: number } | undefined;
    let defeated = false;
    const hang = () => {
      if (defeated) return;
      ms = target = undefined;
      bat.enableBody(true, home.x, home.y, true, true).play('murcielago-colgado');
    };
    hang();
    level.onRespawn(hang);

    addEnemy(level, bat, () => {
      defeated = true;
      bat.play('murcielago-vuela');
      tumble(level, bat);
    });

    level.onUpdate((_time, delta) => {
      if (defeated || !bat.body.enable) return;
      if (ms === undefined) {
        const near = panda.y > home.y + 20 && Math.abs(panda.x - x) <= MURCIELAGO_SIGHT;
        if (!near || !level.cameras.main.worldView.contains(x, home.y)) return;
        ms = 0;
        bat.play('murcielago-despierta');
      }
      ms += delta;
      if (ms < AVISO_MS) return;
      if (ms > GONE_MS) {
        bat.disableBody(true, true);
        return;
      }
      if (!target) {
        target = { x: panda.x, y: panda.y };
        bat.play('murcielago-vuela');
      }
      const at = murcielagoPicada(home, target, ms - AVISO_MS);
      bat.setPosition(at.x, at.y);
    });
  }
}
