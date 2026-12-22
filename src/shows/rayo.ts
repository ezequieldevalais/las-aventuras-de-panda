import type Phaser from 'phaser';
import { PAISAJES } from '../art/paisaje';
import { animationKey } from '../entities/panda';
import { breakMountain } from '../features/forest';
import { play, type Melody } from '../features/music';
import { peakOnScreen } from '../mountain';
import { floorUnder } from './baile';
import type { Show } from './show';

// Original: a tense climbing line.
const MELODY: Melody = {
  type: 'sawtooth',
  stepMs: 160,
  notes: [40, 0, 40, 52, 0, 40, 55, 0, 41, 0, 41, 53, 0, 57, 60, 0, 43, 55, 59, 62, 67, 71, 74, 79, 76, 0, 64, 0, 52, 0, 40, 0],
};

// The beam, wide where it leaves her face and thin far away: [half width at her face, at the tip, colour, alpha].
const LENGTH = 500;
const LAYERS = [[100, 9, 0xff3b6b, 0.45], [58, 5, 0xff7a9a, 0.85], [22, 2, 0xffffff, 1]];

// The Lentes' Show at night: a giant laser up into the sky that comes down on a mountain and breaks it.
const rayo: Show = (level, puppet) => {
  const { wings } = level.rules;
  const camera = level.cameras.main;
  const target = peakOnScreen(camera.scrollX);
  // Where the mountain will be hit, a bit below the summit.
  const hit = { x: camera.scrollX + target.x, y: target.y + 45 };
  const dir = hit.x < puppet.x ? -1 : 1;
  const floor = floorUnder(level, puppet.x, puppet.y + 32) - 32;
  const { y } = puppet;
  level.tweens.add({ targets: puppet, y: floor, duration: 300, ease: 'Quad.easeIn' });
  puppet.setFlipX(dir < 0).play(animationKey('shades', wings));

  const eyes = { x: puppet.x + dir * 28, y: floor - 5 };
  const beams = level.add.graphics();
  for (const [near, far, color, alpha] of LAYERS) {
    beams.fillStyle(color, alpha).fillCircle(0, 0, near);
    beams.fillPoints([{ x: 0, y: -near }, { x: LENGTH, y: -far }, { x: LENGTH, y: far }, { x: 0, y: near }] as Phaser.Math.Vector2[], true);
  }
  // Behind her, so that her face still shows.
  const beam = level.add.container(eyes.x, eyes.y, [beams]).setDepth(9).setAngle(-90).setScale(0, 1);
  const glint = level.add.circle(eyes.x, eyes.y, 14, 0xff7a9a).setDepth(11).setScale(0);
  const added: { destroy(): void }[] = [beam, glint];

  const [fill, shade, , snow] = PAISAJES[level.layout.name].mountain;
  const crash = () => {
    breakMountain(level, target.tile, target.peak);
    for (let i = 0; i < 18; i++) {
      const rock = level.add.rectangle(hit.x, hit.y - 20, 8 + (i % 3) * 5, 8 + (i % 4) * 3, [fill, shade, snow][i % 3]).setDepth(9);
      added.push(rock);
      const x = hit.x + (i - 8.5) * 14;
      level.tweens.add({ targets: rock, x, angle: 360, alpha: 0, duration: 1600 });
      level.tweens.add({ targets: rock, y: { value: hit.y - 60 - (i % 5) * 18, duration: 500, ease: 'Quad.easeOut', yoyo: true, hold: 0 } });
    }
  };

  // Sparks all around it, smaller the farther they are.
  const sparks = new Set<Phaser.GameObjects.Arc>();
  const spray = level.time.addEvent({
    delay: 40,
    loop: true,
    callback: () => {
      if (!beam.scaleX || beam.scaleY < 0.3 || beam.alpha < 1) return;
      const [near, far] = LAYERS[0];
      for (let i = 0; i < 4; i++) {
        const t = Math.random();
        const side = (Math.random() < 0.5 ? -1 : 1) * (near + (far - near) * t) * (0.7 + Math.random() * 0.8) * beam.scaleY;
        const along = t * LENGTH * beam.scaleX;
        const { rotation } = beam;
        const x = beam.x + along * Math.cos(rotation) - side * Math.sin(rotation);
        const y = beam.y + along * Math.sin(rotation) + side * Math.cos(rotation);
        const spark = level.add.circle(x, y, 7 - 5 * t, [0xffffff, 0xff7a9a, 0xffe46b][i % 3]).setDepth(9);
        sparks.add(spark);
        level.tweens.add({
          targets: spark,
          x: x + (Math.random() - 0.5) * 60,
          y: y - Math.random() * 50,
          scale: 0,
          duration: 500,
          onComplete: () => (sparks.delete(spark), spark.destroy()),
        });
      }
    },
  });

  const angle = (Math.atan2(hit.y - eyes.y, hit.x - eyes.x) * 180) / Math.PI;
  // The shortest way round from straight up.
  const turn = ((angle + 90 + 540) % 360) - 180;
  // Charging the Lentes.
  level.tweens.add({ targets: glint, scale: 1, delay: 700, duration: 300, yoyo: true, repeat: 2 });
  level.tweens.chain({
    targets: beam,
    tweens: [
      { scaleX: 1, delay: 2600, duration: 500, onStart: () => void glint.setScale(1) },
      // Its tip lands on the mountain.
      { angle: -90 + turn, scaleX: Math.hypot(hit.x - eyes.x, hit.y - eyes.y) / LENGTH, delay: 1200, duration: 900, ease: 'Quad.easeIn', onComplete: crash },
      { scaleY: 0, delay: 1500, duration: 500, onComplete: () => void glint.setVisible(false) },
      // Proud of herself for the rest of it.
      { alpha: 0, duration: 100, onStart: () => void puppet.play(animationKey('tiptoe', wings)) },
    ],
  });
  // Back up to where she was, which may be mid jump.
  level.tweens.add({ targets: puppet, y, delay: 9000, duration: 300 });
  const melody = play(level, MELODY);
  return () => {
    melody.remove();
    spray.remove();
    added.push(...sparks);
    for (const object of added) {
      level.tweens.killTweensOf(object);
      object.destroy();
    }
  };
};

export default rayo;
