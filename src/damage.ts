import type { LevelScene } from './scenes/LevelScene';
import { boing, bufido } from './sounds';
import { supervivenciaValida } from './tabla';

// What any damage does: a bufido and, without Corazones, the level starts over.
function react(level: LevelScene, outcome: 'ignored' | 'hurt' | 'wingsLost' | 'respawn' | 'restart') {
  if (outcome !== 'ignored') bufido(level);
  if (outcome === 'restart') {
    const { pantalla, tiempoMs } = level.rules;
    // The Supervivencia does not start over by itself.
    if (pantalla) level.scene.start(supervivenciaValida(pantalla, tiempoMs) ? 'nombre' : 'final', { rules: level.rules });
    else level.scene.restart(level.rules.retry());
  }
  else if (outcome !== 'ignored') level.panda.act('hurt', 400);
}

// The one way to damage Panda by touch: thorns and enemies both call it.
export function hurt(level: LevelScene) {
  const outcome = level.rules.hit();
  react(level, outcome);
  if (outcome === 'hurt' || outcome === 'wingsLost') level.panda.setVelocityY(-350);
}

// Birds: falling on one bounces Panda, any other touch hurts.
// `beatable` says whether that fall, or a swipe, would defeat it now.
export function rebotes(level: LevelScene) {
  const { panda } = level;
  const birds: Phaser.Physics.Arcade.Sprite[] = [];
  // Panda is bouncing off one: still overlapping, but it does not hurt.
  let bouncing = false;
  level.onUpdate(() => {
    if (bouncing) bouncing = birds.some((bird) => level.physics.overlap(panda, bird));
  });
  return (bird: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody, beatable: () => boolean, onPisoton: () => void) => {
    birds.push(bird);
    level.physics.add.overlap(panda, bird, () => {
      const body = panda.body as Phaser.Physics.Arcade.Body;
      if (level.rules.rebote(body.velocity.y, body.prev.y + body.height, bird.body.top, beatable())) {
        bouncing = true;
        panda.setVelocityY(-420);
        boing(level);
        onPisoton();
      } else if (!bouncing) hurt(level);
    });
  };
}

// Panda fell into a Pozo.
export function fall(level: LevelScene) {
  const outcome = level.rules.fall();
  react(level, outcome);
  if (outcome === 'respawn') level.respawn();
}
