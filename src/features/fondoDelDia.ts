import Phaser from 'phaser';
import { WIDTH } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { type Pixels, sprite } from './forest';

// Scenery of the day's landscape only, no bodies. Pale and bluish, so none passes for a bird that hurts.
export default function fondoDelDia(level: LevelScene) {
  if (level.layout.name !== 'día') return;

  // Fixed to the screen, so they are in sight anywhere along the level. `speed` is in pixels per second.
  const drift = (key: string, x: number, y: number, width: number, height: number, speed: number, bob: number, depth: number, draw: (p: Pixels) => void) => {
    const image = sprite(level, key, x, y, width, height, draw).setScrollFactor(0).setDepth(depth);
    let ms = 0;
    // The delta stops with the pause.
    level.onUpdate((_time, delta) => {
      ms += delta;
      image.x = Phaser.Math.Wrap(x + (speed * ms) / 1000, -width, WIDTH);
      image.y = y + Math.sin(ms / 1500) * bob;
    });
    return image;
  };

  // Behind the mountains (-40).
  const cloud = (p: Pixels) => {
    for (const [color, dy] of [[0xd9e6f2, 4], [0xf4f8fc, 0]]) {
      for (const [x, y, r] of [[22, 26, 14], [46, 18, 18], [70, 24, 16], [90, 28, 10]]) p.disc(x, y + dy, r, color);
    }
  };
  [[80, 50], [430, 95], [760, 30]].forEach(([x, y]) => drift('nube', x, y, 104, 48, 7, 0, -41, cloud));

  // Between the mountains and the far abetos (-30). Named: the Jefe is this one.
  drift('condor', 560, 180, 96, 32, -18, 14, -35, (p) => {
    const wing = 0x586c90;
    p.polygon([[10, 8], [44, 14], [52, 14], [86, 8], [86, 12], [56, 22], [40, 22], [10, 12]], wing);
    // The fingers at the tips of the wings.
    for (const [x, dx] of [[10, -8], [86, 8]]) {
      p.line(x, 8, x + dx, 4, wing);
      p.line(x, 12, x + dx, 10, wing);
    }
    p.rect(24, 12, 14, 2, 0xd9e6f2);
    p.rect(58, 12, 14, 2, 0xd9e6f2);
    p.rect(44, 20, 8, 8, wing);
    p.rect(42, 16, 6, 2, 0xf4f8fc);
    p.rect(38, 14, 6, 4, wing);
  }).setName('condor');

  drift('bandada', 220, 140, 80, 40, 12, 5, -35, (p) => {
    for (const [x, y] of [[4, 20], [20, 10], [38, 2], [52, 16], [66, 28]]) {
      p.line(x, y, x + 4, y + 4, 0x6a80a4);
      p.line(x + 4, y + 4, x + 8, y, 0x6a80a4);
    }
  });

  // On the lake, which starts at y 356.
  drift('velero', 350, 331, 48, 48, 5, 1, -35, (p) => {
    p.rect(23, 2, 2, 36, 0x8a7466);
    p.polygon([[22, 4], [22, 34], [4, 34]], 0xf4f8fc);
    p.polygon([[26, 10], [26, 34], [40, 34]], 0xd9e6f2);
    p.polygon([[2, 38], [46, 38], [38, 46], [10, 46]], 0xa98a94);
  }).setScale(3); // Bigger than the rest: the abetos hide most of the lake.
}
