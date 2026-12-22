import { animationKey } from '../entities/panda';
import { play, type Melody } from '../features/music';
import { alturaEn, GROUND_Y } from '../level';
import { boing, salto } from '../sounds';
import { stage } from './stage';
import type { Show } from './show';

// Original: a fast, climbing run in A dorian.
const MELODY: Melody = {
  type: 'square',
  stepMs: 110,
  notes: [57, 64, 69, 71, 72, 0, 71, 69, 55, 62, 67, 69, 71, 0, 74, 71, 53, 60, 65, 69, 72, 74, 76, 0, 54, 62, 66, 69, 74, 72, 71, 67],
};

type Move = {
  // Across the view: 0 left or top, 1 right or the path.
  to: [number, number];
  ms: number;
  pose: 'run' | 'ball' | 'star' | 'wall';
  // Where her feet point when she gets there, turning on the way: 0 down, -90 right, -180 up, -270 left.
  angle: number;
  left?: boolean;
};

// A lap of the whole screen, running up the walls and along the ceiling, and then off one wall and the other.
const MOVES: Move[] = [
  { to: [0.25, 1], ms: 600, pose: 'ball', angle: 360 },
  { to: [1, 1], ms: 600, pose: 'run', angle: 0 },
  { to: [1, 0], ms: 450, pose: 'run', angle: -90 },
  { to: [0, 0], ms: 700, pose: 'run', angle: -180 },
  { to: [0, 0.6], ms: 350, pose: 'run', angle: -270 },
  { to: [1, 0.4], ms: 550, pose: 'ball', angle: 450 },
  { to: [1, 0.48], ms: 250, pose: 'wall', angle: 0 },
  { to: [0, 0.3], ms: 550, pose: 'ball', angle: -720 },
  { to: [0, 0.38], ms: 250, pose: 'wall', angle: 0, left: true },
  { to: [0.5, 0.12], ms: 500, pose: 'ball', angle: 720 },
  // Hanging in the air, wide open.
  { to: [0.5, 0.15], ms: 450, pose: 'star', angle: 0 },
];

const ENERGY = [0xffd23f, 0x9dff6b, 0xffffff];

// The Mate's Show: a drink and parkour all over the screen, over any terrain, back to where she was.
const parkour: Show = (level, puppet) => {
  const { wings } = level.rules;
  const view = level.cameras.main.worldView;
  const { keep, tween, chain, spark, burst, ring, ghost, dust, every, clear } = stage(level, puppet);
  const start = { x: puppet.x, y: puppet.y };
  const pose = (name: string) => void puppet.play(animationKey(name, wings));

  // The Mate at her mouth, with the bombilla towards her.
  pose('drink');
  const mate = keep(level.add.image(start.x + 18, start.y + 8, 'mate-0').setFlipX(true).setDepth(11));
  let running = false;
  every(110, () => {
    if (running) return;
    // Steam.
    const puff = level.add.circle(mate.x + 4, mate.y - 14, 4, 0xffffff, 0.6).setDepth(11);
    tween({ targets: keep(puff), x: puff.x + 8, y: puff.y - 34, scale: 2, alpha: 0, duration: 800 });
  });

  // Over a gap with no support, as low as the path goes.
  const floorAt = (x: number) => alturaEn(level.layout, x) ?? GROUND_Y;
  let from = start;
  let angle = 0;
  const moves = MOVES.map(({ to: [fx, fy], ms, pose: name, angle: to, left = false }) => {
    // Her feet right on the edge she runs along.
    const x = view.x + 32 + fx * (view.width - 64);
    const y = view.y + 32 + fy * (floorAt(x) - view.y - 64);
    const runs = name === 'run';
    const spins = name === 'ball';
    const before = { ...from };
    // A somersault or a turn of the corner carries on from the last angle; a pose is straight at once.
    const fromAngle = runs || spins ? angle % 360 : to;
    from = { x, y };
    angle = to;
    return {
      x,
      // Up slows down, down speeds up; running is steady.
      y: { value: y, ease: runs ? 'Linear' : y < before.y ? 'Quad.easeOut' : 'Quad.easeIn' },
      angle: { from: fromAngle, to, duration: runs ? 90 : ms },
      duration: ms,
      onStart: () => {
        puppet.setFlipX(left);
        pose(name);
        if (runs) return;
        if (spins) {
          salto(level);
          ring(before.x, before.y, 50, 0xffffff);
        } else if (name === 'wall') boing(level);
        else burst(x, y, 16, 130, ENERGY, { ms: 700, scale: 2 });
        dust(before.x, before.y + 20, 6);
      },
      onUpdate: () => {
        // Along the path, up and down its Escalones.
        if (runs && fy === 1) puppet.y = floorAt(puppet.x) - 32;
        if (!(runs || spins) || !ghost(ENERGY[0]) || spins) return;
        // Off her feet, wherever they point.
        const down = (to + 90) * (Math.PI / 180);
        dust(puppet.x + Math.cos(down) * 28, puppet.y + Math.sin(down) * 28);
      },
    };
  });

  // Well short of SHOW_MS, as each link of a chain may lag two frames at 30 fps.
  chain({
    targets: puppet,
    tweens: [
      { targets: mate, angle: -14, duration: 330, yoyo: true, repeat: 1 },
      // It kicks in: she shakes, full of energy, and the Mate flies off.
      {
        x: start.x + 3,
        duration: 45,
        yoyo: true,
        repeat: 5,
        onStart: () => {
          running = true;
          pose('star');
          burst(start.x, start.y, 14, 100, ENERGY, { scale: 2 });
          ring(start.x, start.y, 80, ENERGY[0]);
          tween({ targets: mate, x: mate.x + 60, y: mate.y - 130, angle: 540, alpha: 0, duration: 600, ease: 'Quad.easeOut' });
        },
      },
      ...moves,
      // Down like a comet, back to where she was.
      {
        ...start,
        duration: 450,
        ease: 'Quad.easeIn',
        angle: { from: 0, to: 360 },
        onStart: () => pose('ball'),
        onUpdate: () => {
          if (ghost(0xff9d3f)) spark(puppet.x, puppet.y, { tint: ENERGY[0], dx: (Math.random() - 0.5) * 60, dy: -30, scale: 2, depth: 9 });
        },
      },
      {
        scaleY: { from: 0.7, to: 1 },
        duration: 900,
        ease: 'Elastic.easeOut',
        onStart: () => {
          pose('star');
          dust(start.x, start.y + 30, 12);
          ring(start.x, start.y + 20, 120, 0xffffff, 500);
          burst(start.x, start.y, 16, 140, ENERGY, { ms: 800, scale: 2 });
        },
      },
    ],
  });

  const melody = play(level, MELODY);
  return () => {
    melody.remove();
    clear();
  };
};

export default parkour;
