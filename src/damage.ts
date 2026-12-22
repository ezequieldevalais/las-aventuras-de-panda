import { GROUND_Y } from './level';
import type { LevelScene } from './scenes/LevelScene';
import { maullido } from './sounds';

// What any damage does: a maullido and, without Corazones, the level starts over.
function react(level: LevelScene, outcome: 'ignored' | 'hurt' | 'wingsLost' | 'respawn' | 'restart') {
  if (outcome !== 'ignored') maullido(level);
  if (outcome === 'restart') level.scene.restart();
  else if (outcome !== 'ignored') level.panda.act('hurt', 400);
}

// The one way to damage Panda by touch: thorns and enemies both call it.
export function hurt(level: LevelScene) {
  const outcome = level.rules.hit();
  react(level, outcome);
  if (outcome === 'hurt' || outcome === 'wingsLost') level.panda.setVelocityY(-350);
}

// Panda fell into a Pozo.
export function fall(level: LevelScene) {
  const outcome = level.rules.fall();
  react(level, outcome);
  if (outcome === 'respawn') level.panda.body!.reset(level.rules.puntoDeControlX, GROUND_Y - 40);
}
