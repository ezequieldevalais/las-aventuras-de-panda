import type { LevelScene } from './scenes/LevelScene';

// A static area centred on x, y that calls `touch` while Panda overlaps it.
export function addZone(level: LevelScene, x: number, y: number, width: number, height: number, touch: () => void) {
  const zone = level.add.zone(x, y, width, height);
  level.physics.add.existing(zone, true);
  level.physics.add.overlap(level.panda, zone, touch);
  return zone;
}
