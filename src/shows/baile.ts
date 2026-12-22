import type Phaser from 'phaser';
import { animationKey } from '../entities/panda';
import { play, type Melody } from '../features/music';
import type { LevelScene } from '../scenes/LevelScene';
import type { Show } from './show';

// Original: a minor-key groove with an off-beat bass.
const MELODY: Melody = {
  type: 'square',
  stepMs: 135,
  notes: [45, 0, 57, 45, 0, 69, 72, 0, 43, 0, 55, 43, 0, 67, 71, 74, 41, 0, 53, 41, 0, 69, 0, 72, 43, 55, 0, 76, 74, 72, 71, 0],
};

const GLIDE = 130;

// The top of what is under her feet, so she does not dance in mid air. Over nothing solid, where she is.
export function floorUnder(level: LevelScene, x: number, feet: number) {
  const tops = (level.solids.getChildren() as Phaser.GameObjects.Rectangle[])
    .filter((s) => Math.abs(s.x - x) <= s.width / 2 && s.y - s.height / 2 >= feet - 4)
    .map((s) => s.y - s.height / 2);
  return tops.length ? Math.min(...tops) : feet;
}

// The Lentes' Show: moonwalk there and back, a giro and the pose on tiptoe.
const baile: Show = (level, puppet) => {
  const { wings } = level.rules;
  const pose = (name: string) => () => void puppet.play(animationKey(name, wings));
  const { x, y } = puppet;
  // Glides towards the middle of the screen, facing the other way.
  const dir = x < level.cameras.main.midPoint.x ? 1 : -1;
  level.tweens.add({ targets: puppet, y: floorUnder(level, x, y + 32) - 32, duration: 300, ease: 'Quad.easeIn' });
  puppet.setFlipX(dir > 0).play(animationKey('shades', wings));
  // Under 10 s in all.
  level.tweens.chain({
    targets: puppet,
    tweens: [
      { x: x + dir * GLIDE, delay: 500, duration: 2800, onStart: pose('moonwalk') },
      { x, duration: 2800, onStart: () => (puppet.setFlipX(dir < 0), pose('moonwalk')()) },
      // The giro: turning on herself.
      { scaleX: -1, duration: 180, yoyo: true, repeat: 5, onStart: pose('shades') },
      // Up on her toes with a little hop, and hold it.
      { y: '-=24', duration: 200, yoyo: true, ease: 'Quad.easeOut', onStart: pose('tiptoe') },
      // Back up to where she was, which may be mid jump.
      { y, delay: 400, duration: 300 },
    ],
  });
  const melody = play(level, MELODY);
  return () => melody.remove();
};

export default baile;
