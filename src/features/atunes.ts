import { PAISAJES } from '../art/paisaje';
import { PALETTE, SHINE } from '../art/atun';
import { pixelText } from '../art/text';
import { animate } from '../art/texture';
import { WIDTH } from '../level';
import { tin } from '../sounds';
import { isTouch } from '../touch';
import type { LevelScene } from '../scenes/LevelScene';
import { addZone } from '../zone';

// Latitas de Atún along the way and how many Panda has.
export default function atunes(level: LevelScene) {
  const { rules } = level;
  if (rules.pantalla) return;
  animate(level, 'atun', SHINE, PALETTE, 10);

  level.layout.atunes.forEach(({ x, y }, i) => {
    if (rules.ate(i)) return;
    const can = level.add.sprite(x, y + 3, 'atun-0').setDepth(2).play('atun');
    level.tweens.add({ targets: can, y: y - 3, duration: 700, delay: (i % 3) * 150, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const zone = addZone(level, x, y, 28, 22, () => {
      rules.eatAtun(i);
      tin(level);
      can.destroy();
      zone.destroy();
    });
  });

  // On touch the Pausa and Música buttons take the top right corner.
  const x = isTouch ? WIDTH / 2 - 12 : WIDTH - 90;
  level.add.image(x, 36, 'atun-0').setScrollFactor(0).setDepth(100);
  let shown = -1;
  let count: Phaser.GameObjects.Image | undefined;
  level.onUpdate(() => {
    if (shown === rules.atunes) return;
    shown = rules.atunes;
    count?.destroy();
    count = pixelText(level, x + 24, 36, String(shown), 2, PAISAJES[level.layout.name].text).setOrigin(0, 0.5).setScrollFactor(0).setDepth(100);
  });
}
