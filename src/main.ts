import Phaser from 'phaser';
import { HEIGHT, WIDTH } from './level';
import { LevelScene } from './scenes/LevelScene';

new Phaser.Game({
  type: Phaser.AUTO,
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#a9d8f0',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 1400 } } },
  scene: [LevelScene],
});
