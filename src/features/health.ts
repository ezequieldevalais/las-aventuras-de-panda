import { EMPTY, FULL, PALETTE } from '../art/corazon';
import { animate } from '../art/texture';
import { fall } from '../damage';
import { HEIGHT } from '../level';
import { MAX_HEARTS } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// Corazones on screen, Panda Pompuda, Puntos de control and falling into a Pozo.
export default function health(level: LevelScene) {
  const { rules, panda } = level;
  animate(level, 'corazon', [FULL], PALETTE, 1);
  animate(level, 'corazon-vacio', [EMPTY], PALETTE, 1);
  const hearts = Array.from({ length: MAX_HEARTS }, (_, i) =>
    level.add.image(16 + i * 32, 16, 'corazon-0').setOrigin(0).setScrollFactor(0).setDepth(100),
  );

  const draw = () => hearts.forEach((h, i) => h.setTexture(i < rules.hearts ? 'corazon-0' : 'corazon-vacio-0'));
  draw();

  level.onUpdate((_time, delta) => {
    rules.tick(delta, panda.still);
    for (const x of level.layout.puntosDeControl) if (panda.x >= x) rules.passPuntoDeControl(x);

    if (panda.y > HEIGHT + 40) fall(level);

    panda.pompuda = rules.pompuda;
    panda.lavado = rules.lavado;
    draw();
  });
}
