import { CARPA, LENA, PALETTE as CAMPAMENTO } from '../art/decorado';
import { AVISO, BRASA, LLAMARADA, PALETTE } from '../art/fogon';
import { ATIZA, ATRAS, PALETTE as FOGONERO } from '../art/fogonero';
import { PAISAJES } from '../art/paisaje';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { alturaEn } from '../level';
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
  animate(level, 'fogonero', ATIZA, FOGONERO, 3);
  animate(level, 'fogonero-atras', [ATRAS], FOGONERO, 1);
  animate(level, 'carpa', [CARPA], CAMPAMENTO, 1);
  animate(level, 'lena', [LENA], CAMPAMENTO, 1);
  const { panda } = level;
  const { terrain } = PAISAJES[level.layout.name];
  let ms = 0;
  level.onUpdate((_time, delta) => (ms += delta));

  level.layout.fogones.forEach((x, i) => {
    const ground = alturaEn(level.layout, x)!;
    // Decoration only, within the open path every Fogón has around it.
    level.add.image(x - 96, ground, 'carpa-0').setOrigin(0.5, 1).setDepth(1).setTint(terrain);
    level.add.image(x + 94, ground, 'lena-0').setOrigin(0.5, 1).setDepth(1).setTint(terrain);
    const fogonero = level.add.sprite(x + 46, ground, 'fogonero-0').setOrigin(0.5, 1).setDepth(1);
    const sprite = level.add.sprite(x, ground, 'fogon-brasa-0').setOrigin(0.5, 1).setDepth(2);
    // So that they do not all flare at once.
    const phase = () => fogonPhase(ms + i * 1700);
    level.onUpdate(() => {
      sprite.play(`fogon-${phase()}`, true);
      fogonero.play(phase() === 'llamarada' ? 'fogonero-atras' : 'fogonero', true);
    });

    addZone(level, x, ground - FLAME_HEIGHT / 2, 36, FLAME_HEIGHT, () => {
      if (phase() === 'llamarada' || panda.body!.bottom > ground - EMBERS_HEIGHT) hurt(level);
    });
  });
}
