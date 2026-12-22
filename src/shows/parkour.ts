import { animationKey } from '../entities/panda';
import { play, type Melody } from '../features/music';
import { GROUND_Y } from '../level';
import type { Show } from './show';

// Original: a fast, climbing run in A dorian.
const MELODY: Melody = {
  type: 'square',
  stepMs: 110,
  notes: [57, 64, 69, 71, 72, 0, 71, 69, 55, 62, 67, 69, 71, 0, 74, 71, 53, 60, 65, 69, 72, 74, 76, 0, 54, 62, 66, 69, 74, 72, 71, 67],
};

// Across the view (0 left or top, 1 right or the path), ms, pose and turns in the air.
const MOVES: [number, number, number, 'walk' | 'jump' | 'fall', number][] = [
  [0, 1, 600, 'jump', 0],
  [1, 1, 750, 'walk', 0],
  // Off the right wall, the left wall, the ceiling and the right wall again.
  [0, 0.5, 700, 'jump', 1],
  [0.5, 0, 550, 'jump', 1],
  [1, 0.5, 550, 'fall', 1],
  [0.35, 1, 700, 'jump', 2],
  [0, 1, 600, 'walk', 0],
  [0.6, 0.15, 700, 'jump', 1],
  [1, 1, 600, 'fall', 0],
  [0, 0.3, 750, 'jump', 2],
];

// The Mate's Show: a drink and parkour all over the screen, over any terrain, back to where she was.
const parkour: Show = (level, puppet) => {
  const { wings } = level.rules;
  const view = level.cameras.main.worldView;
  const start = { x: puppet.x, y: puppet.y };
  // Faces the middle of the screen, the Mate at her mouth with the bombilla towards her.
  const dir = start.x < view.centerX ? 1 : -1;
  puppet.setFlipX(dir < 0).play(animationKey('idle', wings));
  const mate = level.add.image(start.x + dir * 28, start.y + 17, 'mate-0').setFlipX(dir > 0).setDepth(11);

  // Half a puppet in from the edges.
  const places = MOVES.map(([fx, fy, ms, pose, turns]) => ({
    x: view.x + 44 + fx * (view.width - 88),
    y: view.y + 44 + fy * (GROUND_Y - 32 - 44),
    ms,
    pose,
    turns,
  }));
  places.push({ ...start, ms: 750, pose: 'jump', turns: 1 });

  let from = start;
  const moves = places.map(({ x, y, ms, pose, turns }) => {
    const left = x < from.x;
    // Up slows down, down speeds up.
    const ease = y < from.y ? 'Quad.easeOut' : 'Quad.easeIn';
    from = { x, y };
    return {
      x,
      y: { value: y, ease },
      angle: (left ? -360 : 360) * turns,
      duration: ms,
      onStart: () => {
        mate.setVisible(false);
        puppet.setFlipX(left).play(animationKey(pose, wings));
      },
    };
  });
  // 1.4 s of drinking and 8.5 s in all: well short of SHOW_MS, as each link of a chain may lag two frames at 30 fps.
  level.tweens.chain({
    targets: puppet,
    tweens: [{ targets: mate, angle: dir * 20, duration: 350, yoyo: true, repeat: 1 }, ...moves],
  });

  const melody = play(level, MELODY);
  return () => {
    melody.remove();
    level.tweens.killTweensOf(mate);
    mate.destroy();
  };
};

export default parkour;
