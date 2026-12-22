import { LOOK, PALETTE, PECK, WALK } from '../art/bandurria';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { BANDURRIAS, GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

const SPEED = 30;
// What a Bandurria does, over and over.
const ROUTINE = [
  { anim: 'bandurria-walk', ms: 1200, speed: SPEED },
  { anim: 'bandurria-peck', ms: 1250, speed: 0 },
  { anim: 'bandurria-look', ms: 900, speed: 0 },
];
const ROUTINE_MS = ROUTINE.reduce((total, step) => total + step.ms, 0);

// Bandurrias mind their own business; touching one hurts and nothing defeats it.
export default function bandurrias(level: LevelScene) {
  if (!level.anims.exists('bandurria-walk')) {
    animate(level, 'bandurria-walk', WALK, PALETTE, 6);
    animate(level, 'bandurria-peck', PECK, PALETTE, 4);
    animate(level, 'bandurria-look', LOOK, PALETTE, 1);
  }

  BANDURRIAS.flat().forEach(({ fromX, toX }, i) => {
    const bird = level.physics.add.sprite(fromX, GROUND_Y - 30, 'bandurria-walk-0').setDepth(5);
    // Centred, so it still fits when flipped.
    bird.body.setAllowGravity(false).setSize(40, 36).setOffset(14, 24);
    level.physics.add.overlap(level.panda, bird, () => hurt(level));

    let dir = 1;
    // So that two of them do not move in step.
    let elapsed = i * 700;
    level.onUpdate((_time, delta) => {
      elapsed += delta;
      let left = elapsed % ROUTINE_MS;
      const { anim, speed } = ROUTINE.find((step) => (left -= step.ms) < 0)!;
      if (bird.x <= fromX) dir = 1;
      else if (bird.x >= toX) dir = -1;
      bird.setVelocityX(dir * speed).setFlipX(dir < 0).play(anim, true);
    });
  });
}
