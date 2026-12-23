import Phaser from 'phaser';
import { animationKey } from '../entities/panda';
import { play, type Melody } from '../features/music';
import { golpe, plop, pum, tin } from '../sounds';
import { apoyoBajo, stage } from './stage';
import type { Show } from './show';

// Original: a light waltz in F.
const MELODY: Melody = {
  type: 'triangle',
  stepMs: 190,
  notes: [65, 69, 72, 77, 0, 72, 70, 74, 77, 82, 0, 77, 69, 72, 76, 81, 0, 76, 67, 70, 74, 79, 77, 0],
};

// What a bubble leaves when it pops, and the colours of her trail and her sparks.
const DROPS = [0xffffff, 0xbfeaff, 0x9fe8ff];
// The bubbles come to rest one in each cell of this grid over the view, so that they cover it all.
const COLS = 9;
const ROWS = 5;
// The ones she squashes, by cell, when her first jump is to the right: from one side of the view to the other.
const SQUASHED = [25, 10, 33, 20, 16, 28, 15, 21];
// Where her paws close on them: from the middle of the puppet, see art/panda.ts.
const PAWS = { x: 37, y: 5 };
// Her eyes with the armour, from the middle of the puppet.
const EYES = [-10, 10];
const FIRST_MS = 1500;
const EVERY_MS = 560;
// How much of each EVERY_MS is the jump: the rest she stays on the bubble.
const JUMP_MS = 420;
// The cut: the armour, the screen going dark, the glint in her eyes, the dash, its two claws, the bubbles splitting,
// their pop and the armour gone.
const ARMOUR_MS = 6400;
const DARK_MS = 6800;
const GLINT_MS = 7150;
const DASH_MS = 7600;
const CLAWS_MS = [7770, 7860];
const SPLIT_MS = 8500;
const POP_MS = 8850;
const BACK_MS = 9500;

// The Burbujero's Show: she blows, the bubbles fill the screen, and she jumps from one to the next squashing
// them with both paws. Then, dressed as a samurai, she cuts all the others at once with her claws.
const burbujas: Show = (level, puppet) => {
  const { wings } = level.rules;
  const view = level.cameras.main.worldView;
  const { keep, tween, fade, burst, ring, at, ghost, dim, clear } = stage(level, puppet);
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
      if (!squashed.includes(cell)) tween({ targets: bubble, y: to.y - 34, x: to.x + jitter(3) * 40, delay: 800, duration: DARK_MS - delay - 800 });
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

  const flash = (alpha: number, ms: number) =>
    fade(level.add.rectangle(view.x, view.y, view.width, view.height, 0xffffff, alpha).setOrigin(0).setDepth(9), { alpha: 0, duration: ms });
  // A flash, and she is dressed as a samurai.
  at(ARMOUR_MS, () => {
    pose('samurai');
    puppet.setFlipX(dir < 0);
    tin(level);
    flash(0.7, 350);
    ring(x, floor, 90, 0xffffff, 450);
    burst(x, floor, 14, 90, DROPS, { ms: 500, scale: 2 });
  });

  const left = bubbles.filter((_, cell) => !squashed.includes(cell)).map(({ bubble }) => bubble);
  at(DARK_MS, () => {
    const dark = dim(0.75);
    // In the dark too, and no longer in front of her.
    for (const bubble of left) bubble.setDepth(7);
    at(SPLIT_MS - DARK_MS, () => tween({ targets: dark, alpha: 0, duration: 250 }));
  });
  at(GLINT_MS, () => {
    tin(level);
    for (const eye of EYES) {
      const glint = level.add.image(x + eye, floor - 14, 'estrella-0').setDepth(12).setScale(0.3);
      fade(glint, { scale: 1.3, angle: 90, duration: 200, yoyo: true });
    }
  });

  // Out by the side with less screen and back in by the other one, so that she crosses it all and ends where she
  // was with the cut behind her.
  const cut = { x: x + dir * 235, y: Phaser.Math.Clamp(floor, view.y + 220, view.bottom - 220) };
  const [out, back] = dir > 0 ? [view.x - 60, view.right + 60] : [view.right + 60, view.x - 60];
  const slash = (toX: number, ms: number, more: object = {}) =>
    tween({ targets: puppet, x: toX, duration: ms, onUpdate: () => void ghost(DROPS[1]), ...more });
  at(DASH_MS, () => {
    pose('samurai-leap');
    puppet.setFlipX(dir > 0);
    golpe(level);
    slash(out, 110, {
      onComplete: () => {
        puppet.x = back;
        slash(x, 170, {
          onComplete: () => {
            pose('samurai-still');
            // Without a note until the bubbles split.
            melody.paused = true;
          },
        });
      },
    });
  });
  CLAWS_MS.forEach((ms, i) =>
    at(ms, () => {
      golpe(level);
      flash(0.5, 120);
      const claw = keep(level.add.image(cut.x, cut.y, 'garra-0').setFlipX(i > 0).setDepth(9).setScale(0.6));
      tween({ targets: claw, scale: 2, duration: 90, ease: 'Quad.easeOut' });
      fade(claw, { alpha: 0, delay: SPLIT_MS - ms, duration: 300 });
    }),
  );

  // After the silence every bubble turns out to be in halves, and then they all pop.
  at(SPLIT_MS, () => {
    melody.paused = false;
    tin(level);
    for (const bubble of left) {
      bubble.setVisible(false);
      [-1, 1].forEach((side, half) => {
        const piece = keep(level.add.image(bubble.x, bubble.y, `burbuja-partida-${half}`).setScale(bubble.scale).setDepth(12));
        tween({ targets: piece, x: piece.x + side * 9, y: piece.y - side * 9, duration: POP_MS - SPLIT_MS, ease: 'Quad.easeOut' });
        at(POP_MS - SPLIT_MS, () => piece.setVisible(false));
      });
    }
  });
  at(POP_MS, () => {
    pum(level);
    plop(level);
    left.forEach((bubble, i) => {
      ring(bubble.x, bubble.y, 26 * bubble.scale, DROPS[i % DROPS.length], 350);
      burst(bubble.x, bubble.y, 5, 60 * bubble.scale, DROPS, { ms: 450 });
    });
  });

  at(BACK_MS, () => {
    pose('star');
    ring(x, floor, 70, 0xffffff, 350);
  });
  // Back up to where she was, which may be mid jump.
  tween({ targets: puppet, y, delay: BACK_MS, duration: 250 });

  const melody = play(level, MELODY);
  return () => {
    melody.remove();
    clear();
  };
};

export default burbujas;
