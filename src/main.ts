import Phaser from 'phaser';
import { GRAVITY, HEIGHT, WIDTH } from './level';
import { LevelScene } from './scenes/LevelScene';
import { NombreScene } from './scenes/NombreScene';
import { EndScene, FinalScene, PauseScene, SecretosScene, StartScene, TablasScene } from './scenes/screens';
import { touchControls } from './touch';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#a9d8f0',
  scale: { parent: 'game', mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: GRAVITY } } },
  scene: [StartScene, LevelScene, PauseScene, NombreScene, EndScene, FinalScene, TablasScene, SecretosScene],
});

touchControls(game);

// For scripts/playtest.js.
if (import.meta.env.DEV) Object.assign(window, { __game: game });
