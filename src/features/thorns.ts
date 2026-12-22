import { hurt } from '../damage';
import { GROUND_Y, THORNS } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

const WIDTH = 60;

// Plantas con espinas: an Obstáculo, only dodged.
export default function thorns(level: LevelScene) {
  for (const x of THORNS) {
    const g = level.add.graphics().setPosition(x, GROUND_Y).setDepth(1);
    g.fillStyle(0x2f6b3a);
    for (let i = -2; i <= 2; i++) g.fillTriangle(i * 12 - 9, 0, i * 12 + 9, 0, i * 16, i % 2 ? -28 : -36);
    g.fillStyle(0x7a1f2b);
    for (let i = -2; i <= 2; i++) g.fillCircle(i * 16, i % 2 ? -28 : -36, 3);

    const zone = level.add.zone(x, GROUND_Y - 15, WIDTH, 30);
    level.physics.add.existing(zone, true);
    level.physics.add.overlap(level.panda, zone, () => hurt(level));
  }
}
