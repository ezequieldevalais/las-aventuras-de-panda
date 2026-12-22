import { DIVE, FLEE, FLY, PALETTE } from '../art/tero';
import { animate } from '../art/texture';
import { addEnemy } from '../enemy';
import { GROUND_Y } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { chillido } from '../sounds';

const SIGHT = 240;
const DIVE_MS = 800;
const REST_MS = 1200;

// Teros: hover, dive at Panda when she comes near; defeated, they fly away.
export default function teros(level: LevelScene) {
  animate(level, 'tero-vuela', FLY, PALETTE, 8);
  animate(level, 'tero-picada', DIVE, PALETTE, 1);
  animate(level, 'tero-huye', FLEE, PALETTE, 16);
  const { panda } = level;

  for (const { x, y } of level.layout.teros) {
    const tero = level.physics.add.sprite(x, y, 'tero-vuela-0').setDepth(5).play('tero-vuela');
    tero.body.setAllowGravity(false).setSize(36, 24).setOffset(10, 14);
    let dive: Phaser.Tweens.Tween | undefined;
    let restMs = 0;

    addEnemy(level, tero, () => {
      chillido(level);
      dive?.remove();
      const away = tero.x < panda.x ? -1 : 1;
      tero.setFlipX(away < 0).play('tero-huye');
      level.tweens.add({ targets: tero, x: tero.x + away * 500, y: -60, duration: 1500, ease: 'Sine.easeIn' });
    });

    level.onUpdate((_time, delta) => {
      if (!tero.body.enable || dive?.isPlaying()) return;
      tero.setFlipX(panda.x < tero.x);
      restMs -= delta;
      if (restMs > 0 || Math.abs(panda.x - tero.x) > SIGHT) return;
      restMs = REST_MS;
      tero.play('tero-picada');
      // Aims where Panda is now, so she can get out of the way; then climbs back.
      dive = level.tweens.add({
        targets: tero,
        x: panda.x,
        y: Math.min(panda.y, GROUND_Y - 24),
        duration: DIVE_MS,
        ease: 'Sine.easeIn',
        yoyo: true,
        onYoyo: () => tero.play('tero-vuela'),
      });
    });
  }
}
