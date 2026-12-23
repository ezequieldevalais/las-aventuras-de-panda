import type { LevelScene } from '../scenes/LevelScene';
import { PAUSE_KEYS } from '../scenes/screens';
import { califica, tiempoRazonable } from '../tabla';

// Level side of the screens: P or Esc pauses, winning leads to the end screen.
export default function screens(level: LevelScene) {
  const pause = (event: KeyboardEvent) => {
    if (event.repeat) return;
    // The list of Secretos must not read this same key.
    if (level.rules.modoSecretos) event.stopPropagation();
    level.pausar();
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
