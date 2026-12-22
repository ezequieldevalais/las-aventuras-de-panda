import { AVISO, BRASA, FOGONERO, LLAMARADA, PALETTE } from '../art/fogon';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { GROUND_Y } from '../level';
import { fogonPhase } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { addZone } from '../zone';

const EMBERS_HEIGHT = 30;
const FLAME_HEIGHT = 200;

// Fogones: an Obstáculo, low enough to jump except during the llamarada.
export default function fogones(level: LevelScene) {
  animate(level, 'fogon-brasa', BRASA, PALETTE, 4);
  animate(level, 'fogon-aviso', AVISO, PALETTE, 10);
  animate(level, 'fogon-llamarada', LLAMARADA, PALETTE, 10);
  animate(level, 'fogonero', FOGONERO, PALETTE, 1);
  const { panda } = level;
  let ms = 0;
  level.onUpdate((_time, delta) => (ms += delta));

  level.layout.fogones.forEach((x, i) => {
    level.add.image(x + 46, GROUND_Y, 'fogonero-0').setOrigin(0.5, 1).setDepth(1);
    const sprite = level.add.sprite(x, GROUND_Y, 'fogon-brasa-0').setOrigin(0.5, 1).setDepth(2);
    // So that they do not all flare at once.
    const phase = () => fogonPhase(ms + i * 1700);
    level.onUpdate(() => sprite.play(`fogon-${phase()}`, true));

    addZone(level, x, GROUND_Y - FLAME_HEIGHT / 2, 36, FLAME_HEIGHT, () => {
      if (phase() === 'llamarada' || panda.body!.bottom > GROUND_Y - EMBERS_HEIGHT) hurt(level);
    });
  });
}
