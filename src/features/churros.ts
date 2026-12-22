import Phaser from 'phaser';
import { GLOW, PALETTE } from '../art/churro';
import { animate } from '../art/texture';
import { CHURROS } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { salto } from '../sounds';
import { addZone } from '../zone';

const FLAP_SPEED = 500;
const GLIDE_SPEED = 90;

// Churros and the Alas de vampiro they give: flapping and gliding.
export default function churros(level: LevelScene) {
  const { rules, panda } = level;

  for (const { x, y } of CHURROS) {
    const sachet = drawSachet(level, x, y);
    const zone = addZone(level, x, y, 28, 44, () => {
      rules.eatChurro();
      sachet.destroy();
      zone.destroy();
    });
  }

  panda.onAirJump = () => {
    if (!rules.flap()) return;
    panda.setVelocityY(-FLAP_SPEED);
    panda.act('flap', 200);
    salto(level);
  };

  level.onUpdate(() => {
    const body = panda.body!;
    if (body.blocked.down) rules.land();
    else if (rules.wings && panda.jumpHeld && body.velocity.y > GLIDE_SPEED) panda.setVelocityY(GLIDE_SPEED);
    panda.wings = rules.wings;
  });
}

// Floats and glows.
function drawSachet(scene: Phaser.Scene, x: number, y: number) {
  if (!scene.anims.exists('churro')) animate(scene, 'churro', GLOW, PALETTE, 6);
  const sachet = scene.add.sprite(x, y - 4, 'churro-0').setDepth(2).play('churro');
  scene.tweens.add({ targets: sachet, y: y + 4, duration: 700, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
  return sachet;
}
