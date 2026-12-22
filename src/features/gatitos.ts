import { addEnemy } from '../enemy';
import { GATITOS, GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

const GATITO_SPEED = 60;
const FUR = 0xd98a3d;
const DARK = 0x4a2c17;

// Gatitos bebé: walk the path; defeated, they fall asleep where they are.
export default function gatitos(level: LevelScene) {
  drawTextures(level);
  for (const { fromX, toX } of GATITOS) {
    const gatito = level.physics.add.sprite(toX, GROUND_Y - 18, 'gatito').setDepth(5).setFlipX(true);
    gatito.body.setAllowGravity(false).setSize(36, 30).setOffset(6, 6);
    gatito.setVelocityX(-GATITO_SPEED);

    addEnemy(level, gatito, () => gatito.setTexture('gatito-dormido'));

    level.onUpdate(() => {
      if (!gatito.body.enable || (gatito.x > fromX && gatito.x < toX)) return;
      const dir = gatito.x <= fromX ? 1 : -1;
      gatito.setVelocityX(dir * GATITO_SPEED).setFlipX(dir < 0);
    });
  }
}

// Both textures are 48x36, facing right, feet on the bottom edge.
function drawTextures(scene: Phaser.Scene) {
  if (scene.textures.exists('gatito')) return;
  const g = scene.make.graphics({}, false);

  g.lineStyle(5, FUR).lineBetween(10, 24, 4, 10);
  g.fillStyle(FUR);
  for (const x of [11, 18, 27, 33]) g.fillRect(x, 27, 5, 9);
  g.fillEllipse(22, 24, 30, 16);
  head(g, 34, 17);
  g.fillStyle(DARK).fillCircle(31, 16, 2).fillCircle(38, 16, 2);
  g.generateTexture('gatito', 48, 36);

  // Curled up, eyes closed.
  g.clear();
  g.fillStyle(FUR).fillEllipse(21, 27, 34, 18);
  head(g, 34, 25);
  g.lineStyle(1.5, DARK).lineBetween(29, 25, 33, 25).lineBetween(36, 25, 40, 25);
  g.lineStyle(5, FUR).lineBetween(8, 32, 26, 33);
  g.generateTexture('gatito-dormido', 48, 36);
  g.destroy();
}

function head(g: Phaser.GameObjects.Graphics, x: number, y: number) {
  g.fillStyle(FUR).fillTriangle(x - 10, y - 3, x - 8, y - 15, x - 1, y - 9);
  g.fillTriangle(x + 10, y - 3, x + 8, y - 15, x + 1, y - 9);
  g.fillCircle(x, y, 11);
}
