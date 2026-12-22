import Phaser from 'phaser';
import { CHURROS } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { salto } from '../sounds';

const FLAP_SPEED = 500;
const GLIDE_SPEED = 90;

// Churros and the Alas de vampiro they give: flapping and gliding.
export default function churros(level: LevelScene) {
  const { rules, panda } = level;

  for (const { x, y } of CHURROS) {
    const sachet = drawSachet(level, x, y);
    const zone = level.add.zone(x, y, 28, 44);
    level.physics.add.existing(zone, true);
    level.physics.add.overlap(panda, zone, () => {
      rules.eatChurro();
      sachet.destroy();
      zone.destroy();
    });
  }

  const wings = drawWings(level);
  let flapMs = 0;
  panda.onAirJump = () => {
    if (!rules.flap()) return;
    panda.setVelocityY(-FLAP_SPEED);
    flapMs = 200;
    salto(level);
  };

  level.onUpdate((_time, delta) => {
    const body = panda.body!;
    if (body.blocked.down) rules.land();
    else if (rules.wings && panda.jumpHeld && body.velocity.y > GLIDE_SPEED) panda.setVelocityY(GLIDE_SPEED);

    flapMs -= delta;
    wings
      .setVisible(rules.wings && !rules.won)
      .setPosition(panda.x + (panda.flipX ? 4 : -4), panda.y - 2)
      .setScale(panda.flipX ? -1 : 1, flapMs > 0 ? -0.6 : 1)
      .setAlpha(panda.alpha);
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

// Bat wings seen from the side, rooted at Panda's back, drawn behind him.
function drawWings(scene: Phaser.Scene) {
  const g = scene.add.graphics().setDepth(9);
  g.fillStyle(0x4b2a63);
  g.lineStyle(2, 0x1c1c22);
  for (const tip of [-1, 0.55]) {
    const points = [[0, 0], [-10, -34], [-46, -40], [-36, -26], [-40, -14], [-24, -18], [-22, -4]].map(
      ([x, y]) => new Phaser.Math.Vector2(tip < 0 ? x : -x * tip, y),
    );
    g.fillPoints(points, true).strokePoints(points, true);
  }
  return g;
}
