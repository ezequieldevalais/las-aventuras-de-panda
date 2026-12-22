import Phaser from 'phaser';
import { GRAVITY, HEIGHT, WIDTH } from './level';
import { LevelScene } from './scenes/LevelScene';
import { EndScene, PauseScene, StartScene } from './scenes/screens';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#a9d8f0',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: GRAVITY } } },
  scene: [StartScene, LevelScene, PauseScene, EndScene],
});

// For scripts/playtest.js.
if (import.meta.env.DEV) Object.assign(window, { __game: game });
