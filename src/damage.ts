import type { LevelScene } from './scenes/LevelScene';
import { maullido } from './sounds';

// The one way to damage Panda by touch: thorns and enemies both call it.
export function hurt(level: LevelScene) {
  const outcome = level.rules.hit();
  if (outcome !== 'ignored') maullido(level);
  if (outcome === 'hurt' || outcome === 'wingsLost') level.panda.setVelocityY(-350);
  if (outcome === 'restart') level.scene.restart();
}
