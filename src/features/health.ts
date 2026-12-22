import { CHECKPOINTS, GROUND_Y, HEIGHT } from '../level';
import { MAX_HEARTS } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { maullido } from '../sounds';

// Corazones on screen, invulnerability blink, Puntos de control and falling into a Pozo.
export default function health(level: LevelScene) {
  const { rules, panda } = level;
  const hearts = level.add
    .text(16, 12, '', { fontSize: '40px', color: '#d7263d', stroke: '#ffffff', strokeThickness: 4 })
    .setScrollFactor(0)
    .setDepth(100);

  const draw = () => hearts.setText('♥'.repeat(rules.hearts) + '♡'.repeat(MAX_HEARTS - rules.hearts));
  draw();

  level.onUpdate((time, delta) => {
    rules.tick(delta);
    for (const x of CHECKPOINTS) if (panda.x >= x) rules.passCheckpoint(x);

    if (panda.y > HEIGHT + 40) {
      const outcome = rules.fall();
      if (outcome !== 'ignored') maullido(level);
      if (outcome === 'respawn') panda.body!.reset(rules.checkpointX, GROUND_Y - 40);
      if (outcome === 'restart') level.scene.restart();
    }

    panda.setAlpha(rules.invulnerable && Math.floor(time / 100) % 2 ? 0.3 : 1);
    draw();
  });
}
