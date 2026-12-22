import { BED_X, GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

// The Camita: the goal of the level.
export default function bed(level: LevelScene) {
  const g = level.add.graphics().setPosition(BED_X, GROUND_Y);
  g.fillStyle(0x8c3b4a).fillRoundedRect(-65, -30, 130, 30, 14);
  g.fillStyle(0xf4d9a6).fillEllipse(0, -26, 106, 20);

  // Front rim, drawn over Panda so he lies inside.
  const rim = level.add.graphics().setPosition(BED_X, GROUND_Y).setDepth(11);
  rim.fillStyle(0xb3505f).fillRoundedRect(-65, -18, 130, 18, 9);

  const zone = level.add.zone(BED_X, GROUND_Y - 40, 60, 80);
  level.physics.add.existing(zone, true);
  level.physics.add.overlap(level.panda, zone, () => {
    if (level.rules.won) return;
    level.rules.reachBed();
    level.panda.sleepAt(BED_X, GROUND_Y - 40);
    const zzz = level.add
      .text(BED_X + 30, GROUND_Y - 80, 'Zzz', { fontSize: '28px', color: '#1c1c22' })
      .setDepth(12);
    level.tweens.add({ targets: zzz, y: zzz.y - 30, alpha: 0.2, duration: 1500, repeat: -1 });
  });
}
