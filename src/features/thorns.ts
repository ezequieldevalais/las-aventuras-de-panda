import { MATA, PALETTE as HOJAS } from '../art/decorado';
import { PALETTE, SWAY } from '../art/espinas';
import { PAISAJES } from '../art/paisaje';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { alturaEn } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { addZone } from '../zone';

const THORNS_WIDTH = 60;

// Plantas con espinas: an Obstáculo, only dodged.
export default function thorns(level: LevelScene) {
  animate(level, 'espinas', SWAY, PALETTE, 5);
  animate(level, 'mata', [MATA], HOJAS, 1);
  const { terrain } = PAISAJES[level.layout.name];
  for (const x of level.layout.thorns) {
    // The path, or the Rama it is on.
    const y = alturaEn(level.layout, x)!;
    // Neighbouring plants start at different points of the sway.
    level.add.sprite(x, y, 'espinas-0').setOrigin(0.5, 1).setDepth(1).play({ key: 'espinas', startFrame: x % SWAY.length });
    // In front of the roots, so the espinas grow out of it.
    level.add.image(x, y, 'mata-0').setOrigin(0.5, 1).setDepth(1).setTint(terrain);

    addZone(level, x, y - 15, THORNS_WIDTH, 30, () => hurt(level));
  }
}
