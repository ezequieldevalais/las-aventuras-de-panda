import Phaser from 'phaser';
import { ALERT, CHASE, LOOK, PALETTE, PANT, PECK, WALK } from '../art/bandurria';
import { pixelText } from '../art/text';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { swipeArea } from '../enemy';
import { GROUND_Y } from '../level';
import { Bandurria } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { boing, graznido, pum } from '../sounds';

const SPEED = 30;
// Slower than Panda, so she can get away.
const CHASE_SPEED = 200;
// What a Bandurria does, over and over.
const ROUTINE = [
  { anim: 'bandurria-walk', ms: 1200, speed: SPEED },
  { anim: 'bandurria-peck', ms: 1250, speed: 0 },
  { anim: 'bandurria-look', ms: 900, speed: 0 },
];
const ROUTINE_MS = ROUTINE.reduce((total, step) => total + step.ms, 0);

// Bandurrias mind their own business; touching one hurts and nothing defeats it.
// Jumping on one or swiping at it alerts it and its partner: after a warning they chase Panda until tired.
export default function bandurrias(level: LevelScene) {
  animate(level, 'bandurria-walk', WALK, PALETTE, 6);
  animate(level, 'bandurria-peck', PECK, PALETTE, 4);
  animate(level, 'bandurria-look', LOOK, PALETTE, 1);
  animate(level, 'bandurria-alert', ALERT, PALETTE, 6);
  animate(level, 'bandurria-chase', CHASE, PALETTE, 10);
  animate(level, 'bandurria-pant', PANT, PALETTE, 5);

  const { panda } = level;
  // Panda is bouncing off a Bandurria: still overlapping, but it does not hurt.
  let bouncing = false;
  const birds: Phaser.Physics.Arcade.Sprite[] = [];

  let i = 0;
  for (const group of level.layout.bandurrias) {
    const moods = group.map(() => new Bandurria());
    const bother = () => {
      // Every partner has to get the news, so no short-circuit.
      if (moods.map((mood) => mood.anger()).includes(true)) graznido(level);
    };

    group.forEach(({ fromX, toX }, j) => {
      const mood = moods[j];
      const bird = level.physics.add.sprite(fromX, GROUND_Y - 30, 'bandurria-walk-0').setDepth(5);
      birds.push(bird);
      const warning = pixelText(level, fromX, GROUND_Y - 78, '!', 3, 0xe0404a).setDepth(6).setVisible(false);
      // Centred, so it still fits when flipped.
      bird.body.setAllowGravity(false).setSize(40, 36).setOffset(14, 24);
      // The stretch of path it lives on: a chase stops at the edge of a Pozo.
      const path = level.layout.ground.find((g) => fromX >= g.fromX && toX <= g.toX)!;

      level.physics.add.overlap(panda, bird, () => {
        const body = panda.body as Phaser.Physics.Arcade.Body;
        // Falling, and her feet were above the Bandurria a step ago. Still invulnerable
        // means she is falling from a knockback, which must not anger it.
        if (!level.rules.invulnerable && body.velocity.y > 0 && body.prev.y + body.height <= bird.body.top + 8) {
          bouncing = true;
          panda.setVelocityY(-420);
          boing(level);
          bother();
        } else if (!bouncing) hurt(level);
      });

      let dir = 1;
      // One pum per swipe, though it reaches the bird for several frames.
      let swiped = false;
      // So that two of them do not move in step.
      let elapsed = i++ * 700;
      level.onRespawn(() => {
        mood.calm();
        bird.body.reset(fromX, GROUND_Y - 30);
      });
      level.onUpdate((_time, delta) => {
        const { x, y, width, height } = bird.body;
        const bounds = new Phaser.Geom.Rectangle(x, y, width, height);
        if (level.rules.swiping && Phaser.Geom.Intersects.RectangleToRectangle(swipeArea(panda), bounds)) {
          if (!swiped) pum(level);
          swiped = true;
          bother();
        } else if (!level.rules.swiping) swiped = false;
        mood.tick(delta);

        let anim = 'bandurria-pant';
        let speed = 0;
        if (mood.mood === 'calm') {
          elapsed += delta;
          let left = elapsed % ROUTINE_MS;
          ({ anim, speed } = ROUTINE.find((step) => (left -= step.ms) < 0)!);
          // Also walks it home after a chase.
          if (bird.x <= fromX) dir = 1;
          else if (bird.x >= toX) dir = -1;
        } else if (mood.mood === 'alert') {
          // Stands its ground facing her: time to get away.
          anim = 'bandurria-alert';
          dir = Math.sign(panda.x - bird.x) || dir;
        } else if (mood.mood === 'chasing') {
          anim = 'bandurria-chase';
          // Stands and jabs when it is on top of her.
          const toPanda = panda.x - bird.x;
          if (Math.abs(toPanda) > 8) {
            dir = Math.sign(toPanda);
            speed = CHASE_SPEED;
          }
          if ((dir < 0 && bird.x <= path.fromX + 34) || (dir > 0 && bird.x >= path.toX - 34)) speed = 0;
        }
        warning.setX(bird.x).setVisible(mood.mood === 'alert');
        bird.setVelocityX(dir * speed).setFlipX(dir < 0).play(anim, true);
      });
    });
  }

  level.onUpdate(() => {
    if (bouncing) bouncing = birds.some((bird) => level.physics.overlap(panda, bird));
  });
}
