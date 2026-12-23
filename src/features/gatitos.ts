import { FALL_ASLEEP, PALETTE, SLEEP, WALK } from '../art/gatito';
import { animate } from '../art/texture';
import { addEnemy } from '../enemy';
import { alturaEn } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { mewito } from '../sounds';

const GATITO_SPEED = 60;

// Gatitos bebé: walk the path; defeated, they fall asleep where they are.
export default function gatitos(level: LevelScene) {
  for (const { fromX, toX, x, y } of level.layout.gatitos) spawnGatito(level, fromX, toX, x, y);
}

// Starts walking left, or right in a mirrored Pantalla. y: the height of what it walks on.
export function spawnGatito(level: LevelScene, fromX: number, toX: number, x = toX, y = alturaEn(level.layout, x)!) {
  animate(level, 'gatito-camina', WALK, PALETTE, 8);
  animate(level, 'gatito-se-duerme', FALL_ASLEEP, PALETTE, 4);
  animate(level, 'gatito-duerme', SLEEP, PALETTE, 2);
  const gatito = level.physics.add.sprite(x, y - 18, 'gatito-camina-0').setDepth(5);
  gatito.body.setAllowGravity(false).setSize(36, 30).setOffset(6, 6);
  const { velocidad = 1, espejada } = level.layout;
  const speed = GATITO_SPEED * velocidad;
  const inicial = espejada ? 1 : -1;
  gatito.setVelocityX(inicial * speed).setFlipX(inicial < 0).play('gatito-camina');

  addEnemy(level, gatito, () => {
    mewito(level);
    gatito.play({ key: 'gatito-se-duerme', repeat: 0 }).chain('gatito-duerme');
  });

  level.onUpdate(() => {
    if (!gatito.body.enable || (gatito.x > fromX && gatito.x < toX)) return;
    const dir = gatito.x <= fromX ? 1 : -1;
    gatito.setVelocityX(dir * speed).setFlipX(dir < 0);
  });
  return gatito;
}
