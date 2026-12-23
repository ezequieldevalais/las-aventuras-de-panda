import { PAISAJES } from '../art/paisaje';
import { BACK, PALETTE, RIM } from '../art/camita';
import { pixelText } from '../art/text';
import { animate } from '../art/texture';
import { ganados } from '../ganados';
import { alturaEn } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { ronroneo } from '../sounds';
import { addGate } from '../zone';

// x, y is the middle of the bottom edge.
export function drawCamita(scene: Phaser.Scene, x: number, y: number) {
  animate(scene, 'camita', [BACK], PALETTE, 1);
  animate(scene, 'camita-borde', [RIM], PALETTE, 1);
  const back = scene.add.image(x, y, 'camita-0').setOrigin(0.5, 1);
  // Front rim, drawn over Panda so she lies inside.
  const rim = scene.add.image(x, y, 'camita-borde-0').setOrigin(0.5, 1).setDepth(11);
  return [back, rim];
}

// The Camita: the goal of the level.
export default function bed(level: LevelScene) {
  if (level.rules.pantalla) return;
  const { bedX } = level.layout;
  const ground = alturaEn(level.layout, bedX)!;
  drawCamita(level, bedX, ground);

  addGate(level, bedX, 60, () => {
    if (level.rules.won) return;
    level.rules.reachBed();
    // Right now, not at the end screen: leaving in between does not lose it.
    ganados.ganar(level.rules.levelIndex);
    ronroneo(level);
    level.panda.sleepAt(bedX, ground - 40);
    const zzz = pixelText(level, bedX + 50, ground - 80, 'Zzz', 1, PAISAJES[level.layout.name].text).setDepth(12);
    level.tweens.add({ targets: zzz, y: zzz.y - 30, alpha: 0.2, duration: 1500, repeat: -1 });
  });
}
