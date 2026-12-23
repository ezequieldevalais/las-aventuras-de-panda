import { FLY, PALETTE } from '../art/chimango';
import { animate } from '../art/texture';
import { rebotes } from '../damage';
import { swipes, tumble } from '../enemy';
import { CHIMANGO_SIGHT } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { grito, pum } from '../sounds';

// Faster than the Bandurria's chase, slow enough to see it coming.
const SPEED = 220;

// Chimangos: cross in a straight line through platforms and Derrumbes; a Pisotón or a Golpe de gatito defeats them.
export default function chimangos(level: LevelScene) {
  animate(level, 'chimango-vuela', FLY, PALETTE, 8);
  const { panda } = level;
  const rebotable = rebotes(level);

  for (const { x, y } of level.layout.chimangos) {
    const bird = level.physics.add.sprite(x, y, 'chimango-vuela-0').setDepth(5).setFlipX(true).play('chimango-vuela');
    // Smaller than the drawing: a brush with a wingtip does not count.
    bird.body.setAllowGravity(false).setSize(36, 18).setOffset(6, 8);
    let beaten = false;
    const beat = () => {
      beaten = true;
      bird.body.enable = false;
      tumble(level, bird);
    };
    const wait = () => {
      if (!beaten) bird.disableBody(true, true);
    };
    wait();
    level.onRespawn(wait);
    rebotable(bird, () => true, beat);
    level.onUpdate(() => {
      if (swipes(level, bird)) {
        beat();
        pum(level);
      }
      if (beaten) return;
      const ahead = x - panda.x;
      if (bird.body.enable || ahead <= 0 || ahead > CHIMANGO_SIGHT) return;
      bird.enableBody(true, x, y, true, true).setVelocityX(-SPEED);
      grito(level);
    });
  }
}
