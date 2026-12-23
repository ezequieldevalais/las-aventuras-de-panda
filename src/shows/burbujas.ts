import { animationKey } from '../entities/panda';
import { play, type Melody } from '../features/music';
import { plop, tin } from '../sounds';
import { apoyoBajo, stage } from './stage';
import type { Show } from './show';

// Original: a light waltz in F.
const MELODY: Melody = {
  type: 'triangle',
  stepMs: 190,
  notes: [65, 69, 72, 77, 0, 72, 70, 74, 77, 82, 0, 77, 69, 72, 76, 81, 0, 76, 67, 70, 74, 79, 77, 0],
};

// What a bubble leaves when it pops.
const DROPS = [0xffffff, 0xbfeaff, 0x9fe8ff];
// The bubbles come to rest one in each cell of this grid over the view, so that they cover it all.
const COLS = 9;
const ROWS = 5;
// The ones she squashes, by cell, when her first jump is to the right: from one side of the view to the other.
const SQUASHED = [25, 10, 33, 20, 16, 28, 15, 21];
// Where her paws close on them: from the middle of the puppet, see art/panda.ts.
const PAWS = { x: 37, y: 5 };
const FIRST_MS = 1500;
const EVERY_MS = 560;
// The rest of each turn she stays on the bubble.
const JUMP_MS = 420;

// The Burbujero's Show: she blows, the bubbles fill the screen, and she jumps from one to the next squashing
// them with both paws.
const burbujas: Show = (level, puppet) => {
  const { wings } = level.rules;
  const view = level.cameras.main.worldView;
  const { keep, tween, fade, burst, ring, at, ghost, clear } = stage(level, puppet);
  const { x, y } = puppet;
  const floor = apoyoBajo(level.layout, x, y + 32) - 32;
  const pose = (name: string) => void puppet.play(animationKey(name, wings));

  // Facing the side with more screen.
  const dir = x < view.centerX ? 1 : -1;
  puppet.setFlipX(dir < 0);
  pose('drink');
  tween({ targets: puppet, y: floor, duration: 250, ease: 'Quad.easeIn' });
  const wand = keep(level.add.image(x + dir * 18, floor + 8, 'burbujero-0').setFlipX(dir < 0).setDepth(11));

  const squashed = SQUASHED.map((cell) => (dir > 0 ? cell : cell + COLS - 1 - 2 * (cell % COLS)));
  const bubbles = Array.from({ length: COLS * ROWS }, (_, cell) => {
    // Scattered, but the same every time.
    const jitter = (n: number) => ((cell * n) % 17) / 17 - 0.5;
    const to = {
      x: view.x + ((cell % COLS) + 0.5 + jitter(7) * 0.7) * (view.width / COLS),
      y: view.y + (Math.floor(cell / COLS) + 0.5 + jitter(11) * 0.7) * (view.height / ROWS),
    };
    const size = 0.6 + (jitter(5) + 0.5) * 0.9;
    const bubble = keep(level.add.image(wand.x, wand.y - 10, 'burbuja-0').setDepth(12).setVisible(false));
    const delay = 300 + ((cell * 16) % (COLS * ROWS)) * 20;
    at(delay, () => {
      bubble.setVisible(true).setScale(0.13);
      if (cell % 4 === 0) plop(level, 0.05);
      tween({ targets: bubble, ...to, scale: size, duration: 800, ease: 'Sine.easeOut' });
      // Those she squashes stay put: she jumps to where they are.
      if (!squashed.includes(cell)) tween({ targets: bubble, y: to.y - 34, x: to.x + jitter(3) * 40, delay: 800, duration: 7000 });
    });
    return { bubble, to };
  });

  // The blowing is over: away with the Burbujero.
  at(FIRST_MS, () => fade(wand, { y: wand.y - 40, angle: dir * 180, alpha: 0, duration: 400 }));

  // Through the air in an arc, over no floor.
  const jump = (toX: number, toY: number) => {
    const from = { x: puppet.x, y: puppet.y };
    const way = { t: 0 };
    puppet.setFlipX(toX < from.x);
    tween({
      targets: way,
      t: 1,
      duration: JUMP_MS,
      onUpdate: () => {
        const { t } = way;
        puppet.setPosition(from.x + (toX - from.x) * t, from.y + (toY - from.y) * t - 200 * t * (1 - t));
        ghost(DROPS[1]);
      },
    });
  };

  squashed.forEach((cell, i) => {
    const { bubble, to } = bubbles[cell];
    const start = FIRST_MS + i * EVERY_MS;
    at(start, () => {
      pose('squash-open');
      jump(to.x - Math.sign(to.x - puppet.x) * PAWS.x, to.y - PAWS.y);
    });
    at(start + JUMP_MS, () => {
      pose('squash-shut');
      bubble.setVisible(false);
      plop(level);
      ring(to.x, to.y, 40, DROPS[2], 300);
      burst(to.x, to.y, 10, 70, DROPS, { ms: 400, scale: 1.5 });
    });
  });
  at(FIRST_MS + SQUASHED.length * EVERY_MS, () => {
    pose('star');
    jump(x, floor);
  });

  // The rest pop all at once, from one side to the other.
  at(8500, () => {
    tin(level);
    ring(x, floor, 150, 0xffffff, 600);
    bubbles.forEach(({ bubble }, cell) => {
      if (squashed.includes(cell)) return;
      at((cell % COLS) * 60, () => {
        bubble.setVisible(false);
        ring(bubble.x, bubble.y, 22 * bubble.scale, DROPS[cell % DROPS.length], 300);
        if (cell % 5 === 0) plop(level, 0.1);
      });
    });
  });
  // Back up to where she was, which may be mid jump.
  tween({ targets: puppet, y, delay: 9500, duration: 250 });

  const melody = play(level, MELODY);
  return () => {
    melody.remove();
    clear();
  };
};

export default burbujas;
