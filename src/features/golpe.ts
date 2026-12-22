import { swipeArea } from '../enemy';
import type { LevelScene } from '../scenes/LevelScene';
import * as sounds from '../sounds';

// Golpe de gatito: X swipes where Panda is looking; enemy.ts decides who it reaches.
export default function golpe(level: LevelScene) {
  const claws = level.add.graphics().setDepth(11).setVisible(false);
  claws.lineStyle(4, 0xffffff);
  for (const y of [-12, 0, 12]) claws.lineBetween(-14, y - 8, 14, y + 8);

  level.input.keyboard!.on('keydown-X', (event: KeyboardEvent) => {
    if (!event.repeat && level.rules.swipe()) sounds.golpe(level);
  });

  level.onUpdate(() => {
    const area = swipeArea(level.panda);
    claws
      .setPosition(area.centerX, area.centerY)
      .setScale(level.panda.flipX ? -1 : 1, 1)
      .setVisible(level.rules.swiping);
  });
}
