import { swipeArea } from '../enemy';
import type { LevelScene } from '../scenes/LevelScene';
import * as sounds from '../sounds';

// Golpe de gatito: X swipes where Panda is looking; enemy.ts, bandurrias.ts and chimangos.ts check who it reaches.
export default function golpe(level: LevelScene) {
  const claws = level.add.image(0, 0, 'panda-claws-0').setDepth(11).setVisible(false);

  level.input.keyboard!.on('keydown-X', (event: KeyboardEvent) => {
    if (event.repeat || !level.rules.swipe()) return;
    level.panda.act('swipe', 150);
    sounds.golpe(level);
  });

  level.onUpdate(() => {
    const area = swipeArea(level.panda);
    claws
      .setPosition(area.centerX, area.centerY)
      .setFlipX(level.panda.flipX)
      .setVisible(level.rules.swiping);
  });
}
