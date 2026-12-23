import type { LevelScene } from '../scenes/LevelScene';
import { PAUSE_KEYS } from '../scenes/screens';
import { califica, tiempoRazonable } from '../tabla';

// Level side of the screens: P or Esc pauses, winning leads to the end screen.
export default function screens(level: LevelScene) {
  const pause = (event: KeyboardEvent) => {
    if (event.repeat) return;
    // Watching a Secreto there is no Pausa: back to the list, which must not read this same key.
    if (level.rules.secretos) {
      event.stopPropagation();
      level.scene.start('secretos');
      return;
    }
    level.scene.pause();
    level.scene.launch('pause');
  };
  for (const key of PAUSE_KEYS) level.input.keyboard!.on(`keydown-${key}`, pause);

  let ending = false;
  level.onUpdate(() => {
    if (ending || !level.rules.won) return;
    ending = true;
    // Long enough to see Panda fall asleep in the Camita.
    level.time.delayedCall(2500, () => {
      const { rules } = level;
      const nombre = califica(rules.atunes, rules.level.atunes.length) && tiempoRazonable(rules.tiempoMs);
      level.scene.start(nombre ? 'nombre' : 'end', { rules });
    });
  });
}
