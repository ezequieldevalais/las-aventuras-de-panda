import { BURBUJAS, FISH, PALETTE } from '../art/trucha';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { GROUND_Y } from '../level';
import { truchaJump } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// Truchas: an Obstáculo that bubbles in the Agua and then jumps in an arc; no Rebote, only dodged.
export default function truchas(level: LevelScene) {
  animate(level, 'trucha', [FISH], PALETTE, 1);
  animate(level, 'trucha-burbujas', BURBUJAS, PALETTE, 8);

  level.layout.truchas.forEach((home, i) => {
    const bubbles = level.add.sprite(home.x, GROUND_Y + 6, 'trucha-burbujas-0').setDepth(3).play('trucha-burbujas');
    const fish = level.physics.add.sprite(home.x, home.y, 'trucha-0').setDepth(3).setFlipX(true);
    // Smaller than the drawing: a brush with the tail does not count.
    fish.body.setAllowGravity(false).setSize(28, 12).setOffset(6, 2);
    level.physics.add.overlap(level.panda, fish, () => hurt(level));
    // So that they do not all jump at once.
    let ms = i * 1300;

    level.onUpdate((_time, delta) => {
      const { phase, x, y } = truchaJump(home, (ms += delta));
      const jumping = phase === 'salto';
      bubbles.setVisible(phase === 'aviso');
      // Nose up on the way up, down on the way down; it swims to the left, so the drawing is mirrored.
      if (jumping) fish.setAngle(Math.max(-70, Math.min(70, (fish.y - y) * 8)));
      fish.setVisible(jumping).setPosition(x, y);
      fish.body.enable = jumping;
    });
  });
}
