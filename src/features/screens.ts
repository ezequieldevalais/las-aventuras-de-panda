import type { LevelScene } from '../scenes/LevelScene';

// Level side of the screens: Esc pauses, winning leads to the end screen.
export default function screens(level: LevelScene) {
  level.input.keyboard!.on('keydown-ESC', () => {
    level.scene.pause();
    level.scene.launch('pause');
  });

  let ending = false;
  level.onUpdate(() => {
    if (ending || !level.rules.won) return;
    ending = true;
    // Long enough to see Panda fall asleep in the Camita.
    level.time.delayedCall(2500, () => level.scene.start('end', { atunes: level.rules.atunes, wings: level.rules.wings }));
  });
}
