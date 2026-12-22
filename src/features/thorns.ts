import { PALETTE, SWAY } from '../art/espinas';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { GROUND_Y, THORNS } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { addZone } from '../zone';

const THORNS_WIDTH = 60;

// Plantas con espinas: an Obstáculo, only dodged.
export default function thorns(level: LevelScene) {
  if (!level.anims.exists('espinas')) animate(level, 'espinas', SWAY, PALETTE, 5);
  for (const x of THORNS) {
    // Neighbouring plants start at different points of the sway.
    level.add.sprite(x, GROUND_Y, 'espinas-0').setOrigin(0.5, 1).setDepth(1).play({ key: 'espinas', startFrame: x % SWAY.length });

    addZone(level, x, GROUND_Y - 15, THORNS_WIDTH, 30, () => hurt(level));
  }
}
