import Phaser from 'phaser';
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

// A generic sachet with orange cream, no brand.
function drawSachet(scene: Phaser.Scene, x: number, y: number) {
  const g = scene.add.graphics().setPosition(x, y).setDepth(2);
  g.fillStyle(0xf4f1ea).fillRoundedRect(-9, -18, 18, 40, 4);
  g.lineStyle(2, 0x1c1c22).strokeRoundedRect(-9, -18, 18, 40, 4);
  g.fillStyle(0xf28c28).fillRect(-8, -4, 16, 18);
  // Cream squeezed out of the open top.
  g.fillCircle(0, -20, 5).fillCircle(3, -25, 4).fillCircle(1, -29, 2.5);
  return g;
}
