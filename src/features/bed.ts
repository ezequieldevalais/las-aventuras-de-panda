import { BED_X, GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { ronroneo } from '../sounds';
import { addZone } from '../zone';

// x, y is the middle of the bottom edge.
export function drawCamita(scene: Phaser.Scene, x: number, y: number) {
  const g = scene.add.graphics().setPosition(x, y);
  g.fillStyle(0x8c3b4a).fillRoundedRect(-65, -30, 130, 30, 14);
  g.fillStyle(0xf4d9a6).fillEllipse(0, -26, 106, 20);

  // Front rim, drawn over Panda so he lies inside.
  const rim = scene.add.graphics().setPosition(x, y).setDepth(11);
  rim.fillStyle(0xb3505f).fillRoundedRect(-65, -18, 130, 18, 9);
  return [g, rim];
}

// The Camita: the goal of the level.
export default function bed(level: LevelScene) {
  drawCamita(level, BED_X, GROUND_Y);

  // As tall as the level, so no jump or flap goes over it.
  addZone(level, BED_X, GROUND_Y / 2, 60, GROUND_Y, () => {
    if (level.rules.won) return;
    level.rules.reachBed();
    ronroneo(level);
    level.panda.sleepAt(BED_X, GROUND_Y - 40);
    const zzz = level.add
      .text(BED_X + 30, GROUND_Y - 80, 'Zzz', { fontSize: '28px', color: '#1c1c22' })
      .setDepth(12);
    level.tweens.add({ targets: zzz, y: zzz.y - 30, alpha: 0.2, duration: 1500, repeat: -1 });
  });
}
