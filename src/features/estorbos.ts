import { DERRUMBE, PALETTE, PIEDRA, PINO, TRONCO } from '../art/estorbos';
import { PAISAJES } from '../art/paisaje';
import { animate } from '../art/texture';
import { ESTORBOS, GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

// Estorbos: solid, they stop Panda without hurting and she can stand on them.
export default function estorbos(level: LevelScene) {
  animate(level, 'piedra', [PIEDRA], PALETTE, 1);
  animate(level, 'tronco', [TRONCO], PALETTE, 1);
  animate(level, 'pino', [PINO], PALETTE, 1);
  animate(level, 'derrumbe', [DERRUMBE], PALETTE, 1);
  const { terrain } = PAISAJES[level.layout.name];
  for (const { kind, x } of level.layout.estorbos) {
    const { width, height } = ESTORBOS[kind];
    level.add.image(x, GROUND_Y, `${kind}-0`).setOrigin(0.5, 1).setDepth(2).setTint(terrain);
    level.solids.add(level.add.rectangle(x, GROUND_Y - height / 2, width, height).setVisible(false));
  }
}
