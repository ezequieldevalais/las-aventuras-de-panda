import { ALERT, CHASE, LOOK, PALETTE, PANT, PECK, WALK } from '../art/bandurria';
import { pixelText } from '../art/text';
import { animate } from '../art/texture';
import { rebotes } from '../damage';
import { espera, swipes, tumble } from '../enemy';
import { alturaEn } from '../level';
import { Bandurria } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { graznido, pum } from '../sounds';

const SPEED = 30;
// Slower than Panda, so she can get away.
const CHASE_SPEED = 200;
// The Vueltas speed her up too, never past Panda (260).
const MAX_CHASE_SPEED = 240;
// What a Bandurria does, over and over.
const ROUTINE = [
  { anim: 'bandurria-walk', ms: 1200, speed: SPEED },
  { anim: 'bandurria-peck', ms: 1250, speed: 0 },
  { anim: 'bandurria-look', ms: 900, speed: 0 },
];
const ROUTINE_MS = ROUTINE.reduce((total, step) => total + step.ms, 0);

// Bandurrias mind their own business; touching one hurts.
// Jumping on one or swiping at it alerts it and its partner: after a warning they chase Panda until tired.
// Once chasing or panting, another jump or swipe defeats the one it reaches.
export default function bandurrias(level: LevelScene) {
  animate(level, 'bandurria-walk', WALK, PALETTE, 6);
  animate(level, 'bandurria-peck', PECK, PALETTE, 4);
  animate(level, 'bandurria-look', LOOK, PALETTE, 1);
  animate(level, 'bandurria-alert', ALERT, PALETTE, 6);
  animate(level, 'bandurria-chase', CHASE, PALETTE, 10);
  animate(level, 'bandurria-pant', PANT, PALETTE, 5);

  const { panda } = level;
  const rebotable = rebotes(level);
  // Faster in the later Vueltas; its warning is not.
  const { velocidad = 1 } = level.layout;

  let i = 0;
  for (const group of level.layout.bandurrias) {
    const moods = group.map(() => new Bandurria());
    const bother = () => {
      // Every partner has to get the news, so no short-circuit.
      if (moods.map((mood) => mood.anger()).includes(true)) graznido(level);
    };

    group.forEach(({ fromX, toX }, j) => {
      const mood = moods[j];
      const ground = alturaEn(level.layout, fromX)!;
      const bird = level.physics.add.sprite(fromX, ground - 30, 'bandurria-walk-0').setDepth(5);
      const warning = pixelText(level, fromX, ground - 78, '!', 3, 0xe0404a).setDepth(6).setVisible(false);
      // Centred, so it still fits when flipped.
      bird.body.setAllowGravity(false).setSize(40, 36).setOffset(14, 24);
      // The stretch of path it lives on: a chase stops at the edge of a Pozo.
      const path = level.layout.ground.find((g) => fromX >= g.fromX && toX <= g.toX)!;

      const beat = () => {
        bird.body.enable = false;
        level.rules.defeat();
        warning.setVisible(false);
        tumble(level, bird);
      };
      const reach = () => (mood.vulnerable ? beat() : bother());
      rebotable(bird, () => mood.vulnerable, reach);
      espera(level, bird);

      let dir = 1;
      // One pum per swipe, though it reaches the bird for several frames.
      let swiped = false;
      // So that two of them do not move in step.
      let elapsed = i++ * 700;
      level.onRespawn(() => {
        if (!bird.body.enable) return;
        mood.calm();
        bird.body.reset(fromX, ground - 30);
      });
      level.onUpdate((_time, delta) => {
        if (!bird.body.enable) return;
        if (!level.rules.swiping) swiped = false;
        else if (!swiped && swipes(level, bird)) {
          swiped = true;
          pum(level);
          reach();
          if (!bird.body.enable) return;
        }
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
        bird.setVelocityX(dir * Math.min(speed * velocidad, MAX_CHASE_SPEED)).setFlipX(dir < 0).play(anim, true);
      });
    });
  }

}
