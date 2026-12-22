import type Phaser from 'phaser';
import type { LevelScene } from '../scenes/LevelScene';

// One choreography of a Show. It animates `puppet`, a copy of Panda with no body, standing where she is (the real
// one is hidden and frozen), for SHOW_MS with the camera still. It only uses level.tweens, level.time, level.onUpdate and camera effects, so that the
// Pausa freezes it. Returns what removes everything it added; the puppet and its tweens are removed for it.
export type Show = (level: LevelScene, puppet: Phaser.GameObjects.Sprite) => () => void;
