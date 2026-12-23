import { COLGADO, DESPIERTO, PALETTE, VUELA } from '../art/murcielago';
import { animate } from '../art/texture';
import { addEnemy, tumble } from '../enemy';
import { MURCIELAGO_CUELGA, MURCIELAGO_SIGHT } from '../level';
import { MURCIELAGO_AVISO_MS, murcielagoPhase, murcielagoPicada } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// Murciélagos: hang from the rock, open their eyes, swoop at Panda and fly off; defeated, they tumble out of the screen.
// In the Supervivencia they come back to hang.
export default function murcielagos(level: LevelScene) {
  animate(level, 'murcielago-colgado', COLGADO, PALETTE, 1);
  animate(level, 'murcielago-despierta', DESPIERTO, PALETTE, 1);
  animate(level, 'murcielago-vuela', VUELA, PALETTE, 12);
  const { panda } = level;
  const { velocidad = 1 } = level.layout;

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
      // Not even after a Pozo does it wake while the Enemigos of a Pantalla wait.
      if (defeated || level.rules.quieto) return;
      if (ms === undefined) {
        const near = panda.y > home.y + 20 && Math.abs(panda.x - x) <= MURCIELAGO_SIGHT;
        if (!near || !level.cameras.main.worldView.contains(x, home.y)) return;
        ms = 0;
        bat.play('murcielago-despierta');
      }
      ms += delta;
      const phase = murcielagoPhase(ms, velocidad);
      if (phase === 'aviso') return;
      if (phase === 'vuelve' && level.rules.pantalla) return hang();
      if (phase !== 'picada') {
        bat.disableBody(true, true);
        return;
      }
      if (!target) {
        target = { x: panda.x, y: panda.y };
        bat.play('murcielago-vuela');
      }
      const at = murcielagoPicada(home, target, (ms - MURCIELAGO_AVISO_MS) * velocidad);
      bat.setPosition(at.x, at.y);
    });
  }
}
