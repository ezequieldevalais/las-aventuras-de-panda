import { FALL_ASLEEP, PALETTE, SLEEP, WALK } from '../art/gatito';
import { animate } from '../art/texture';
import { addEnemy } from '../enemy';
import { GATITOS, GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

const GATITO_SPEED = 60;

// Gatitos bebé: walk the path; defeated, they fall asleep where they are.
export default function gatitos(level: LevelScene) {
  for (const { fromX, toX } of GATITOS) spawnGatito(level, fromX, toX);
}

// Starts at toX, walking left.
export function spawnGatito(level: LevelScene, fromX: number, toX: number) {
  if (!level.textures.exists('gatito-camina-0')) {
    animate(level, 'gatito-camina', WALK, PALETTE, 8);
    animate(level, 'gatito-se-duerme', FALL_ASLEEP, PALETTE, 4);
    animate(level, 'gatito-duerme', SLEEP, PALETTE, 2);
  }
  const gatito = level.physics.add.sprite(toX, GROUND_Y - 18, 'gatito-camina-0').setDepth(5).setFlipX(true);
  gatito.body.setAllowGravity(false).setSize(36, 30).setOffset(6, 6);
  gatito.setVelocityX(-GATITO_SPEED).play('gatito-camina');

  addEnemy(level, gatito, () => gatito.play({ key: 'gatito-se-duerme', repeat: 0 }).chain('gatito-duerme'));

  level.onUpdate(() => {
    if (!gatito.body.enable || (gatito.x > fromX && gatito.x < toX)) return;
    const dir = gatito.x <= fromX ? 1 : -1;
    gatito.setVelocityX(dir * GATITO_SPEED).setFlipX(dir < 0);
  });
  return gatito;
}
