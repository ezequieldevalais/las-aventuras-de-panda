import Phaser from 'phaser';
import { animationKey } from '../entities/panda';
import { play, type Melody } from '../features/music';
import { floorUnder, stage } from './stage';
import type { Show } from './show';

// Original: a minor-key groove with an off-beat bass.
const MELODY: Melody = {
  type: 'square',
  stepMs: 135,
  notes: [45, 0, 57, 45, 0, 69, 72, 0, 43, 0, 55, 43, 0, 67, 71, 74, 41, 0, 53, 41, 0, 69, 0, 72, 43, 55, 0, 76, 74, 72, 71, 0],
};
const BEAT = MELODY.stepMs * 4;

const GLIDE = 130;
const COLORS = [0xff5fa2, 0xffd23f, 0x4fd8ff, 0x9dff6b, 0xc58bff];
const TILES = 7;
const TILE = 46;

// The Lentes' Show, under a mirror ball: she puts them on, sways, moonwalks there and back, a giro, points at the sky,
// kicks, jumps and holds the pose on tiptoe.
const baile: Show = (level, puppet) => {
  const { wings } = level.rules;
  const { tween, chain, keep, spark, burst, ring, ghost, dust, dim, every, clear } = stage(level, puppet);
  const pose = (name: string) => () => void puppet.play(animationKey(name, wings));
  const { x, y } = puppet;
  const view = level.cameras.main.worldView;
  // Glides towards the middle of the screen, facing the other way.
  const dir = x < level.cameras.main.midPoint.x ? 1 : -1;
  const feet = floorUnder(level, x, y + 32);
  const floor = feet - 32;

  dim(0.55);
  // The dance floor covers the whole glide.
  const tiles = Array.from({ length: TILES }, (_, i) =>
    keep(level.add.rectangle(x + (dir * GLIDE) / 2 + (i - (TILES - 1) / 2) * TILE, feet, TILE - 4, 8, COLORS[0]).setOrigin(0.5, 0).setDepth(9).setAlpha(0)),
  );
  tween({ targets: tiles, alpha: 0.9, delay: 300, duration: 300 });

  // The mirror ball comes down, and two spotlights sway from the top.
  const ball = keep(level.add.sprite(x + (dir * GLIDE) / 2, view.y - 60, 'bola-0').setDepth(9)).play('bola');
  const cord = keep(level.add.rectangle(ball.x, view.y, 2, 1, 0xc9c9d6).setOrigin(0.5, 0).setDepth(9));
  tween({ targets: ball, y: view.y + 70, duration: 900, ease: 'Back.easeOut', onUpdate: () => void (cord.scaleY = Math.max(0, ball.y - 26 - view.y)) });
  const lights = [-1, 1].map((side) => {
    const light = keep(level.add.triangle(ball.x + side * 210, view.y - 10, 0, 0, -75, 620, 75, 620, COLORS[side + 1], 0.22));
    light.setOrigin(0).setDepth(8).setBlendMode(Phaser.BlendModes.ADD).setAngle(side * 34);
    tween({ targets: light, angle: side * 8, duration: BEAT * 2, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
    return light;
  });
  let beat = 0;
  every(BEAT, () => {
    beat++;
    tiles.forEach((tile, i) => tile.setFillStyle(COLORS[(i * 2 + beat) % COLORS.length]));
    lights.forEach((light, i) => light.setFillStyle(COLORS[(beat + i * 2) % COLORS.length], 0.22));
    // Glitter off the ball, and a note off her.
    burst(ball.x, ball.y, 6, 90, COLORS, { ms: 500, depth: 9 });
    const side = beat % 2 ? 1 : -1;
    spark(puppet.x + side * 44, puppet.y - 14, { key: 'nota', tint: COLORS[beat % COLORS.length], dx: side * 26, dy: -60, ms: 1000, scale: 2 });
  });

  // The Lentes fall onto her face.
  puppet.setFlipX(false).play(animationKey('idle', wings));
  tween({ targets: puppet, y: floor, duration: 300, ease: 'Quad.easeIn' });
  const lentes = keep(level.add.image(x, floor - 150, 'lentes-0').setDepth(11).setAngle(-200));
  tween({ targets: lentes, y: floor - 12, angle: 0, duration: 500, ease: 'Quad.easeIn', onComplete: () => lentes.setVisible(false) });

  const glint = () => burst(puppet.x + 14, puppet.y - 14, 5, 26, [0xffffff], { ms: 350 });
  const trail = (tint: number) => () => void ghost(tint);
  // Under 10 s in all.
  chain({
    targets: puppet,
    tweens: [
      { y: floor + 2, delay: 500, duration: BEAT / 2, yoyo: true, repeat: 1, onStart: () => (pose('groove')(), glint()) },
      { x: x + dir * GLIDE, duration: 1700, onStart: () => (puppet.setFlipX(dir > 0), pose('moonwalk')()), onUpdate: trail(COLORS[2]) },
      { x, duration: 1700, onStart: () => void puppet.setFlipX(dir < 0), onUpdate: trail(COLORS[0]) },
      // The giro: turning on herself.
      { scaleX: -1, duration: 110, yoyo: true, repeat: 3, onStart: pose('star-shades'), onRepeat: () => ring(puppet.x, puppet.y, 60, COLORS[1]) },
      { y: floor + 2, duration: BEAT / 2, yoyo: true, repeat: 1, onStart: pose('point') },
      // Two kicks, one to each side.
      { y: floor - 8, duration: 130, yoyo: true, repeat: 1, onStart: () => (pose('kick')(), puppet.setFlipX(false)), onRepeat: () => void puppet.toggleFlipX() },
      // The jump, wide open, and a landing on tiptoe.
      { y: floor - 90, duration: 300, yoyo: true, ease: 'Quad.easeOut', onStart: pose('star-shades'), onUpdate: trail(COLORS[4]) },
      {
        y: floor,
        duration: 700,
        onStart: () => {
          pose('tiptoe')();
          glint();
          dust(puppet.x, feet, 6);
          ring(puppet.x, floor, 130, 0xffffff, 600);
          burst(puppet.x, floor - 10, 20, 170, COLORS, { ms: 1000, scale: 2 });
        },
      },
      // Back up to where she was, which may be mid jump.
      { y, duration: 300 },
    ],
  });
  const melody = play(level, MELODY);
  return () => {
    melody.remove();
    clear();
  };
};

export default baile;
