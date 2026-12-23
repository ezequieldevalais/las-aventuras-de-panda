import { FLY, PALETTE } from '../art/chaqueta';
import { animate } from '../art/texture';
import { addEnemy, tumble } from '../enemy';
import { chaquetaFlight } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { zumbido } from '../sounds';

// Chaquetas amarillas: zigzag at Panda's height, or above her in the Ramas, guarding Churros; defeated, they drop out of the sky.
export default function chaquetas(level: LevelScene) {
  animate(level, 'chaqueta-vuela', FLY, PALETTE, 16);

  const { velocidad = 1, espejada } = level.layout;
  for (const home of level.layout.chaquetas) {
    const chaqueta = level.physics.add.sprite(home.x, home.y, 'chaqueta-vuela-0').setDepth(5).play('chaqueta-vuela');
    chaqueta.body.setAllowGravity(false).setSize(28, 20).setOffset(4, 6);
    let ms = 0;

    addEnemy(level, chaqueta, () => {
      zumbido(level);
      tumble(level, chaqueta);
    });

    level.onUpdate((_time, delta) => {
      if (!chaqueta.body.enable) return;
      const { x, y } = chaquetaFlight(home, (ms += delta * velocidad), espejada ? -1 : 1);
      chaqueta.setFlipX(x < chaqueta.x).setPosition(x, y);
    });
  }
}
