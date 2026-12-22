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

// Floats and glows.
function drawSachet(scene: Phaser.Scene, x: number, y: number) {
  if (!scene.anims.exists('churro')) animate(scene, 'churro', GLOW, PALETTE, 6);
  const sachet = scene.add.sprite(x, y - 4, 'churro-0').setDepth(2).play('churro');
  scene.tweens.add({ targets: sachet, y: y + 4, duration: 700, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });
  return sachet;
}

// Bat wings seen from the side, rooted at Panda's back, drawn behind him.
function drawWings(scene: Phaser.Scene) {
  const g = scene.add.graphics().setDepth(9);
  g.fillStyle(0x4b2a63);
  g.lineStyle(2, 0x1c1c22);
  for (const scaleX of [-1, 0.55]) {
    const points = [[0, 0], [-10, -34], [-46, -40], [-36, -26], [-40, -14], [-24, -18], [-22, -4]].map(
      ([x, y]) => new Phaser.Math.Vector2(scaleX < 0 ? x : -x * scaleX, y),
    );
    g.fillPoints(points, true).strokePoints(points, true);
  }
  return g;
}
