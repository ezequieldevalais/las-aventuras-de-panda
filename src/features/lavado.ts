import type Phaser from 'phaser';
import type { LevelScene } from '../scenes/LevelScene';
import { slp } from '../sounds';

// Frames of 'wash' with the tongue out.
const LICKS = [2, 4, 6, 16];

// The licks of the Lavado, heard when the tongue shows. The gesture itself is in Panda and the rules.
export default function lavado(level: LevelScene) {
  level.panda.on('animationupdate', ({ key }: Phaser.Animations.Animation, frame: Phaser.Animations.AnimationFrame) => {
    // Phaser counts frames from 1.
    if (key.startsWith('panda-wash') && LICKS.includes(frame.index - 1)) slp(level);
  });
}

