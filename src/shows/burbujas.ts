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

const TINTS = [0xffffff, 0xbfe9ff, 0xffc9ec, 0xd8ffc4, 0xfff2b0, 0xdcc8ff];
// The bubbles come to rest one in each cell of this grid over the view, so that they cover it all.
const COLS = 9;
const ROWS = 5;
// The ones she catches, by cell, and where her paws close on each: from the middle of the puppet, see art/panda.ts.
const CATCHES = [3, 34, 13, 41, 7, 27, 22];
const PAWS = { catch: 13, 'catch-up': -27 };
const FIRST_MS = 3900;
const EVERY_MS = 650;

// The Burbujero's Show: she blows, the bubbles fill the screen, and she catches them with both paws.
const burbujas: Show = (level, puppet) => {
  const { wings } = level.rules;
  const view = level.cameras.main.worldView;
  const { keep, tween, fade, burst, ring, at, clear } = stage(level, puppet);
  const { x, y } = puppet;
  const floor = apoyoBajo(level.layout, x, y + 32) - 32;
  const pose = (name: string) => void puppet.play(animationKey(name, wings));

  // Facing the side with more screen.
  const dir = x < view.centerX ? 1 : -1;
  puppet.setFlipX(dir < 0);
  pose('drink');
  tween({ targets: puppet, y: floor, duration: 250, ease: 'Quad.easeIn' });
  const wand = keep(level.add.image(x + dir * 18, floor + 8, 'burbujero-0').setFlipX(dir < 0).setDepth(11));

  const bubbles = Array.from({ length: COLS * ROWS }, (_, cell) => {
    // Scattered, but the same every time.
    const jitter = (n: number) => ((cell * n) % 17) / 17 - 0.5;
    const to = {
      x: view.x + ((cell % COLS) + 0.5 + jitter(7) * 0.7) * (view.width / COLS),
      y: view.y + (Math.floor(cell / COLS) + 0.5 + jitter(11) * 0.7) * (view.height / ROWS),
    };
    const size = 1 + (jitter(5) + 0.5) * 1.4;
    const bubble = keep(level.add.image(wand.x, wand.y - 10, 'burbuja-0').setTint(TINTS[cell % TINTS.length]).setDepth(12).setVisible(false));
    const delay = 500 + ((cell * 16) % (COLS * ROWS)) * 45;
    at(delay, () => {
      bubble.setVisible(true).setScale(0.2);
      if (cell % 4 === 0) plop(level, 0.05);
      tween({ targets: bubble, ...to, scale: size, duration: 1100, ease: 'Sine.easeOut' });
      // Those she catches stay put until then: two tweens would fight over them.
      if (!CATCHES.includes(cell)) tween({ targets: bubble, y: to.y - 34, x: to.x + jitter(3) * 40, delay: 1100, duration: 6000 });
    });
    return bubble;
  });

  // The blowing is over: away with the Burbujero.
  at(3200, () => {
    pose('star');
    fade(wand, { y: wand.y - 40, angle: dir * 180, alpha: 0, duration: 400 });
  });

  CATCHES.forEach((cell, i) => {
    const name = i % 3 === 2 ? 'catch-up' : 'catch';
    const bubble = bubbles[cell];
    at(FIRST_MS + i * EVERY_MS, () => {
      pose(`${name}-open`);
      puppet.setFlipX(bubble.x < x);
      tween({ targets: bubble, x, y: floor + PAWS[name], scale: 1.3, duration: 450, ease: 'Quad.easeIn' });
      // A little hop to meet it.
      tween({ targets: puppet, y: floor - 22, delay: 200, duration: 200, ease: 'Quad.easeOut', yoyo: true });
    });
    at(FIRST_MS + i * EVERY_MS + 450, () => {
      pose(`${name}-shut`);
      bubble.setVisible(false);
      plop(level);
      burst(x, floor + PAWS[name], 8, 46, TINTS, { ms: 400 });
    });
  });

  // The rest pop all at once, from one side to the other.
  at(8500, () => {
    pose('star');
    tin(level);
    ring(x, floor, 150, 0xffffff, 600);
    bubbles.forEach((bubble, cell) => {
      if (CATCHES.includes(cell)) return;
      at((cell % COLS) * 60, () => {
        bubble.setVisible(false);
        ring(bubble.x, bubble.y, 14 * bubble.scale, bubble.tintTopLeft, 300);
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
