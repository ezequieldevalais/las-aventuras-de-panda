import { EMPTY, FULL, PALETTE } from '../art/corazon';
import { animate } from '../art/texture';
import { fall } from '../damage';
import { HEIGHT, PUNTOS_DE_CONTROL } from '../level';
import { MAX_HEARTS } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// Corazones on screen, invulnerability blink, Puntos de control and falling into a Pozo.
export default function health(level: LevelScene) {
  const { rules, panda } = level;
  if (!level.anims.exists('corazon')) {
    animate(level, 'corazon', [FULL], PALETTE, 1);
    animate(level, 'corazon-vacio', [EMPTY], PALETTE, 1);
  }
  const hearts = Array.from({ length: MAX_HEARTS }, (_, i) =>
    level.add.image(16 + i * 32, 16, 'corazon-0').setOrigin(0).setScrollFactor(0).setDepth(100),
  );

  const draw = () => hearts.forEach((h, i) => h.setTexture(i < rules.hearts ? 'corazon-0' : 'corazon-vacio-0'));
  draw();

  level.onUpdate((time, delta) => {
    rules.tick(delta);
    for (const x of PUNTOS_DE_CONTROL) if (panda.x >= x) rules.passPuntoDeControl(x);

    if (panda.y > HEIGHT + 40) fall(level);

    panda.setAlpha(rules.invulnerable && Math.floor(time / 100) % 2 ? 0.3 : 1);
    draw();
  });
}
