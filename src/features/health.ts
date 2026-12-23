import { EMPTY, FULL, PALETTE } from '../art/corazon';
import { animate } from '../art/texture';
import { fall } from '../damage';
import { alturaEn, enHueco, fondoEn } from '../level';
import { MAX_HEARTS } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// Corazones on screen, Panda Pompuda, Puntos de control and falling into a Pozo.
export default function health(level: LevelScene) {
  const { rules, panda } = level;
  animate(level, 'corazon', [FULL], PALETTE, 1);
  animate(level, 'corazon-vacio', [EMPTY], PALETTE, 1);
  const hearts = (level.hearts = Array.from({ length: MAX_HEARTS }, (_, i) =>
    level.add.image(16 + i * 32, 16, 'corazon-0').setOrigin(0).setScrollFactor(0).setDepth(100),
  ));

  const draw = () => hearts.forEach((h, i) => h.setTexture(i < rules.hearts ? 'corazon-0' : 'corazon-vacio-0'));
  draw();

  level.onUpdate((_time, delta) => {
    rules.tick(delta, panda.still);
    const { bottom, blocked } = panda.body as Phaser.Physics.Arcade.Body;
    // Not while below it: falling short of a Rama or a roca does not earn its Punto de control. Nor does flying over one.
    for (const x of level.layout.puntosDeControl) {
      if (panda.x < x) continue;
      const altura = alturaEn(level.layout, x)!;
      if (enHueco(level.layout, x) ? blocked.down && Math.abs(bottom - altura) <= 2 : bottom <= altura + 2)
        rules.passPuntoDeControl(x);
    }

    if (panda.y > fondoEn(level.layout, panda.x)) fall(level);

    panda.pompuda = rules.pompuda;
    panda.lavado = rules.lavado;
    draw();
  });
}
