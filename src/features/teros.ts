import { addEnemy } from '../enemy';
import { GROUND_Y, TEROS } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

const SIGHT = 240;
const DIVE_MS = 800;
const REST_MS = 1200;

// Teros: hover, dive at Panda when he comes near; defeated, they fly away.
export default function teros(level: LevelScene) {
  drawTextures(level);
  const { panda } = level;

  for (const { x, y } of TEROS) {
    const tero = level.physics.add.sprite(x, y, 'tero').setDepth(5);
    tero.body.setAllowGravity(false).setSize(36, 24).setOffset(10, 14);
    let dive: Phaser.Tweens.Tween | undefined;
    let restMs = 0;

    addEnemy(level, tero, () => {
      dive?.remove();
      const away = tero.x < panda.x ? -1 : 1;
      tero.setFlipX(away < 0);
      level.tweens.add({ targets: tero, x: tero.x + away * 500, y: -60, duration: 1500, ease: 'Sine.easeIn' });
    });

    level.onUpdate((time, delta) => {
      // The wings keep beating while it flies away.
      tero.setTexture(time % 300 < 150 ? 'tero' : 'tero-aleteo');
      if (!tero.body.enable || dive?.isPlaying()) return;
      tero.setFlipX(panda.x < tero.x);
      restMs -= delta;
      if (restMs > 0 || Math.abs(panda.x - tero.x) > SIGHT) return;
      restMs = REST_MS;
      // Aims where Panda is now, so he can get out of the way; then climbs back.
      dive = level.tweens.add({
        targets: tero,
        x: panda.x,
        y: Math.min(panda.y, GROUND_Y - 24),
        duration: DIVE_MS,
        ease: 'Sine.easeIn',
        yoyo: true,
      });
    });
  }
}

// Both textures are 56x48, facing right: wings up and wings down.
function drawTextures(scene: Phaser.Scene) {
  if (scene.textures.exists('tero')) return;
  const g = scene.make.graphics({}, false);

  for (const [key, tip] of [['tero', 4], ['tero-aleteo', 42]] as const) {
    g.clear();
    // Pink legs and dark tail.
    g.lineStyle(2, 0xd9667a).lineBetween(22, 30, 18, 40).lineBetween(28, 30, 26, 40);
    g.fillStyle(0x1c1c22).fillTriangle(16, 22, 2, 20, 4, 30);
    // Grey back, white belly, black chest.
    g.fillStyle(0x8b8f94).fillEllipse(27, 24, 30, 18);
    g.fillStyle(0xffffff).fillEllipse(27, 29, 22, 8);
    g.fillStyle(0x1c1c22).fillCircle(37, 27, 6);
    // Head with its thin crest, red eye and beak.
    g.fillStyle(0x8b8f94).fillCircle(40, 18, 8);
    g.lineStyle(2, 0x1c1c22).lineBetween(37, 12, 26, 6);
    g.fillStyle(0xc8323c).fillCircle(43, 17, 2).fillTriangle(47, 18, 55, 21, 46, 23);
    // Wing.
    g.fillStyle(0x55606b).fillTriangle(18, 22, 34, 22, 16, tip);
    g.generateTexture(key, 56, 48);
  }
  g.destroy();
}
