import Phaser from 'phaser';
import { BOSQUES } from '../art/paisaje';
import { animationKey } from '../entities/panda';
import { breakMountain, type Bosque } from '../features/forest';
import { play, type Melody } from '../features/music';
import { peakOnScreen } from '../mountain';
import { boing, pum, tin } from '../sounds';
import { floorUnder, stage } from './stage';
import type { Show } from './show';

// Original: a tense climbing line.
const MELODY: Melody = {
  type: 'sawtooth',
  stepMs: 160,
  notes: [40, 0, 40, 52, 0, 40, 55, 0, 41, 0, 41, 53, 0, 57, 60, 0, 43, 55, 59, 62, 67, 71, 74, 79, 76, 0, 64, 0, 52, 0, 40, 0],
};

// The beam, wide where it leaves the orb and thin far away: [half width at the orb, at the tip, colour, alpha].
const LENGTH = 500;
const LAYERS = [[100, 9, 0xff3b6b, 0.45], [58, 5, 0xff7a9a, 0.85], [22, 2, 0xffffff, 1]];
const MAGIC = [0xffffff, 0xff7a9a, 0xffe46b, 0xc58bff];

// The Báculo: where it is held, in its drawing, and how far the orb is from there.
const GRIP = 22 / 33;
const ORB = 36;
// The paw that holds it in each pose of art/panda.ts, from the middle of the puppet: (its x - 21.5, its y - 15.5) * 2.
const PAWS = { mage: [25, 9], 'mage-up': [27, -15], 'mage-aim': [31, 1] };
// The brim of the hat over her eyes.
const BRIM = -15;

// The Báculo's Show: a wizard's hat, a spell, and a giant laser up into the sky that comes down on a mountain and
// breaks it.
const rayo: Show = (level, puppet) => {
  const { wings } = level.rules;
  const camera = level.cameras.main;
  const { keep, tween, chain, fade, spark, burst, ring, dust, dim, at, every, frame, clear } = stage(level, puppet);
  const target = peakOnScreen(camera.scrollX);
  // Where the mountain will be hit, a bit below the summit.
  const hit = { x: camera.scrollX + target.x, y: target.y + 45 };
  const { x, y } = puppet;
  const dir = hit.x < x ? -1 : 1;
  const feet = floorUnder(level, x, y + 32);
  const floor = feet - 32;
  puppet.setFlipX(dir < 0);
  tween({ targets: puppet, y: floor, duration: 300, ease: 'Quad.easeIn' });

  // Everything hangs from these, so the paw, the Báculo, the orb and the beam stay together. The angle is from upright.
  const hold = { x: PAWS.mage[0], y: PAWS.mage[1], angle: 0 };
  const baculo = keep(level.add.image(x, y, 'baculo-0').setOrigin(0.5, GRIP).setDepth(11));
  const orb = { x: 0, y: 0 };
  const pose = (name: keyof typeof PAWS, ms: number) => {
    puppet.play(animationKey(name, wings));
    const [px, py] = PAWS[name];
    tween({ targets: hold, x: px, y: py, duration: ms });
  };
  puppet.play(animationKey('mage', wings));

  // The Báculo falls spinning into her paw, and then the hat onto her head.
  const falling = { baculo: -260, hat: -260 };
  const hat = keep(level.add.image(x, y, 'gorro-0').setOrigin(0.5, 1).setDepth(11).setFlipX(dir < 0));
  hold.angle = -dir * 720;
  tween({ targets: hold, angle: 0, duration: 700 });
  tween({ targets: falling, baculo: 0, duration: 700, ease: 'Quad.easeIn', onComplete: () => burst(orb.x, orb.y, 10, 60, MAGIC) });
  tween({
    targets: falling,
    hat: 0,
    delay: 700,
    duration: 700,
    ease: 'Bounce.easeOut',
    onStart: () => tin(level),
  });
  tween({ targets: hat, angle: { from: dir * 50, to: 0 }, delay: 700, duration: 500 });
  at(1350, () => burst(hat.x, hat.y - 20, 12, 70, MAGIC, { scale: 2 }));

  const beams = level.add.graphics();
  for (const [near, far, color, alpha] of LAYERS) {
    beams.fillStyle(color, alpha).fillCircle(0, 0, near);
    beams.fillPoints([{ x: 0, y: -near }, { x: LENGTH, y: -far }, { x: LENGTH, y: far }, { x: 0, y: near }] as Phaser.Math.Vector2[], true);
  }
  // Two threads winding round it, drawn again every frame.
  const threads = level.add.graphics();
  // Behind her, so that she still shows.
  const beam = keep(level.add.container(0, 0, [beams, threads]).setDepth(9).setScale(0, 1));
  const glow = keep(level.add.circle(0, 0, 18, LAYERS[1][2], 0.8).setDepth(11).setScale(0).setBlendMode(Phaser.BlendModes.ADD));

  // The spell: a circle with a star turning on the ground at her feet, drawn from above and squashed.
  const rune = level.add.graphics();
  rune.lineStyle(4, 0xc58bff).strokeCircle(0, 0, 84).strokeCircle(0, 0, 66).lineStyle(3, 0xffe46b);
  const tips = Array.from({ length: 5 }, (_, i) => ({ x: 66 * Math.cos((i * 4 * Math.PI) / 5), y: 66 * Math.sin((i * 4 * Math.PI) / 5) }));
  rune.strokePoints(tips as Phaser.Math.Vector2[], true, true);
  const circle = keep(level.add.container(x, feet, [rune]).setDepth(9).setScale(0));

  let time = 0;
  const firing = () => beam.scaleX > 0 && beam.scaleY > 0.3;
  frame((delta) => {
    time += delta;
    const turn = Phaser.Math.DegToRad(hold.angle);
    baculo.setPosition(puppet.x + hold.x * dir, puppet.y + hold.y + falling.baculo).setAngle(hold.angle);
    orb.x = baculo.x + Math.sin(turn) * ORB;
    orb.y = baculo.y - Math.cos(turn) * ORB;
    hat.setPosition(puppet.x, puppet.y + BRIM + falling.hat);
    glow.setPosition(orb.x, orb.y);
    beam.setPosition(orb.x, orb.y).setAngle(hold.angle - 90);
    beams.scaleY = 1 + 0.07 * Math.sin(time / 45);
    rune.rotation = time / 700;
    threads.clear();
    if (!firing()) return;
    for (const phase of [0, Math.PI]) {
      const points = Array.from({ length: 51 }, (_, i) => {
        const along = i / 50;
        return { x: along * LENGTH, y: (110 - 98 * along) * Math.sin(along * 22 - time / 70 + phase) };
      });
      threads.lineStyle(4, phase ? 0xc58bff : 0xffe46b, 0.9).strokePoints(points as Phaser.Math.Vector2[]);
    }
  });

  // Sparks: drawn into the orb while it charges, and then all around the beam, smaller the farther they are.
  let charging = false;
  every(40, () => {
    if (charging) {
      const turn = Math.random() * Math.PI * 2;
      const [dx, dy] = [Math.cos(turn) * 110, Math.sin(turn) * 110];
      spark(orb.x + dx, orb.y + dy, { tint: MAGIC[Math.floor(Math.random() * 4)], dx: -dx, dy: -dy, ms: 420, scale: 1.5 });
      spark(x + (Math.random() - 0.5) * 160, feet, { tint: 0xc58bff, dy: -70, ms: 700, depth: 9 });
    }
    if (!firing()) return;
    const [near, far] = LAYERS[0];
    for (let i = 0; i < 4; i++) {
      const t = Math.random();
      const side = (Math.random() < 0.5 ? -1 : 1) * (near + (far - near) * t) * (0.7 + Math.random() * 0.8) * beam.scaleY;
      const along = t * LENGTH * beam.scaleX;
      const { rotation } = beam;
      spark(beam.x + along * Math.cos(rotation) - side * Math.sin(rotation), beam.y + along * Math.sin(rotation) + side * Math.cos(rotation), {
        tint: MAGIC[i],
        dx: (Math.random() - 0.5) * 60,
        dy: -Math.random() * 50,
        ms: 500,
        scale: 2.4 - 1.6 * t,
        depth: 9,
      });
    }
  });

  // There are no mountains to break in the Cueva, nor a Báculo.
  const bosque = level.layout.name as Bosque;
  const [fill, shade, , snow] = BOSQUES[bosque].mountain;
  const crash = () => {
    breakMountain(level, bosque, target.tile, target.peak);
    pum(level);
    ring(hit.x, hit.y, 150, 0xffffff, 700);
    ring(hit.x, hit.y, 90, LAYERS[1][2], 500);
    dust(hit.x, hit.y, 14, snow);
    burst(hit.x, hit.y, 16, 150, MAGIC, { ms: 900, scale: 2 });
    for (let i = 0; i < 18; i++) {
      const rock = level.add.rectangle(hit.x, hit.y - 20, 8 + (i % 3) * 5, 8 + (i % 4) * 3, [fill, shade, snow][i % 3]).setDepth(9);
      fade(rock, { x: hit.x + (i - 8.5) * 14, angle: 360, alpha: 0, duration: 1600 });
      tween({ targets: rock, y: { value: hit.y - 60 - (i % 5) * 18, duration: 500, ease: 'Quad.easeOut', yoyo: true, hold: 0 } });
    }
  };

  // The spell: twirls the Báculo, raises it and charges the orb.
  const dark = dim(0.45, 2050);
  at(1500, () => void tween({ targets: hold, angle: dir * 360, duration: 500, onComplete: () => void (hold.angle = 0) }));
  at(2050, () => {
    pose('mage-up', 200);
    charging = true;
    tween({ targets: circle, scaleX: 1, scaleY: 0.28, duration: 500, ease: 'Back.easeOut' });
    tween({ targets: glow, scale: { from: 0.4, to: 1.3 }, duration: 260, yoyo: true, repeat: 1 });
  });

  // From the paw when she aims, so that the Báculo points right at the mountain.
  const paw = { x: x + PAWS['mage-aim'][0] * dir, y: floor + PAWS['mage-aim'][1] };
  const angle = Phaser.Math.RadToDeg(Math.atan2(hit.y - paw.y, hit.x - paw.x)) + 90;
  const distance = Math.hypot(hit.x - paw.x, hit.y - paw.y) - ORB;
  chain({
    targets: beam,
    tweens: [
      {
        scaleX: 1,
        delay: 3100,
        duration: 400,
        onStart: () => {
          charging = false;
          glow.setScale(1.6);
          boing(level);
          ring(orb.x, orb.y, 140, 0xffffff, 500);
          dust(x, feet, 10);
        },
      },
      // Its tip lands on the mountain.
      {
        scaleX: distance / LENGTH,
        delay: 1000,
        duration: 800,
        ease: 'Quad.easeIn',
        onStart: () => {
          pose('mage-aim', 200);
          tween({ targets: hold, angle: Phaser.Math.Angle.WrapDegrees(angle), duration: 800, ease: 'Quad.easeIn' });
        },
        onComplete: crash,
      },
      {
        scaleY: 0,
        delay: 1200,
        duration: 400,
        onComplete: () => {
          glow.setVisible(false);
          tween({ targets: dark, alpha: 0, duration: 400 });
          tween({ targets: circle, scale: 0, duration: 300 });
          // Proud of herself for the rest of it: a twirl, a hop of the hat and stars.
          pose('mage-up', 250);
          tween({ targets: hold, angle: dir * 360, duration: 600 });
          tween({ targets: falling, hat: -34, delay: 600, duration: 220, yoyo: true, ease: 'Quad.easeOut' });
          at(600, () => burst(puppet.x, puppet.y - 30, 18, 130, MAGIC, { ms: 900, scale: 2 }));
          dust(orb.x, orb.y, 5, 0xc9c9d6);
        },
      },
    ],
  });
  // Back up to where she was, which may be mid jump.
  tween({ targets: puppet, y, delay: 9000, duration: 300 });
  const melody = play(level, MELODY);
  return () => {
    melody.remove();
    clear();
  };
};

export default rayo;
