import { PALETTE, PEEK, QUIET } from '../art/arbusto';
import { animate } from '../art/texture';
import { ARBUSTOS, GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { spawnGatito } from './gatitos';

// Far enough that Panda, running, is still short of the Gatito when it jumps out.
const NOTICE_DISTANCE = 280;
const WARNING_MS = 500;

// Arbustos: some hide a Gatito bebé, which does not exist until it jumps out. A restart hides them again.
export default function arbustos(level: LevelScene) {
  if (!level.textures.exists('arbusto-0')) {
    animate(level, 'arbusto', [QUIET], PALETTE, 1);
    animate(level, 'arbusto-asoma', [PEEK], PALETTE, 1);
  }
  for (const { x, walk } of ARBUSTOS) {
    const bush = level.add.image(x, GROUND_Y, 'arbusto-0').setOrigin(0.5, 1).setDepth(3);
    if (!walk) continue;

    let noticed = false;
    level.onUpdate(() => {
      if (noticed || Math.abs(level.panda.x - x) > NOTICE_DISTANCE) return;
      noticed = true;
      bush.setTexture('arbusto-asoma-0').setX(x - 3);
      level.tweens.add({ targets: bush, x: x + 3, duration: WARNING_MS / 10, yoyo: true, repeat: 4 });
      level.time.delayedCall(WARNING_MS, () => {
        bush.setTexture('arbusto-0').setX(x);
        const gatito = spawnGatito(level, x - walk, x);
        level.tweens.add({ targets: gatito, y: gatito.y - 50, duration: 250, yoyo: true, ease: 'Quad.easeOut' });
      });
    });
  }
}
