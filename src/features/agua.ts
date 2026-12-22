import { fall } from '../damage';
import { GROUND_Y, HEIGHT, type PlataformaMovil } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { chapuzon } from '../sounds';
import { sprite } from './forest';

const SURFACE = GROUND_Y + 8;

// The Agua and its Plataformas móviles. Falling in is like falling into a Pozo, with a chapuzón.
export default function agua(level: LevelScene) {
  const { aguas, plataformasMoviles } = level.layout;
  const { panda } = level;

  const waves = aguas.map(({ x, width }) => {
    sprite(level, 'agua-ola', 0, 0, 64, HEIGHT - SURFACE, (p) => {
      p.rect(0, 0, 64, HEIGHT - SURFACE, 0x2f6f9f);
      p.rect(0, 0, 64, 4, 0xa6d2e8);
      p.rect(8, 4, 24, 2, 0xc4e2f0);
      p.rect(36, 18, 18, 2, 0x5b9bc4);
      p.rect(4, 34, 14, 2, 0x5b9bc4);
      p.rect(0, 46, 64, HEIGHT - SURFACE - 46, 0x255a85);
    }).destroy();
    return level.add.tileSprite(x, SURFACE, width / 2, (HEIGHT - SURFACE) / 2, 'agua-ola').setOrigin(0).setScale(2).setDepth(1);
  });

  const boats = plataformasMoviles.map((p) => {
    const image = drawPlataforma(level, p).setDepth(2);
    // The deck: an invisible body the image follows. Only solid from above.
    const deck = level.add.zone(p.x + p.width / 2, p.y + 8, p.width, 16);
    level.physics.add.existing(deck);
    const body = deck.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false).setImmovable(true);
    body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    // Phaser carries whoever stands on it.
    level.physics.add.collider(panda, deck);
    return { ...p, body, image };
  });

  let seconds = 0;
  level.onUpdate((_, delta) => {
    seconds += delta / 1000;
    for (const wave of waves) wave.tilePositionX = Math.floor(seconds * 12);
    for (const { x, y, dx = 0, dy = 0, seconds: period, body, image } of boats) {
      // 0 to 1 and back, slowing at both ends. Steering by velocity is what lets Phaser carry Panda.
      const t = (1 - Math.cos((2 * Math.PI * seconds) / period)) / 2;
      body.setVelocity((x + dx * t - body.x) * 10, (y + dy * t - body.y) * 10);
      image.setPosition(body.x, body.y);
    }

    const feet = panda.body!.bottom;
    if (feet > GROUND_Y + 30 && aguas.some(({ x, width }) => panda.x > x && panda.x < x + width)) {
      splash(level, panda.x);
      chapuzon(level);
      fall(level);
    }
  });
}

function drawPlataforma(level: LevelScene, { kind, x, y, width }: PlataformaMovil) {
  return sprite(level, `${kind}-${width}`, x, y, width, 28, (p) => {
    if (kind === 'kayak') {
      p.polygon([[0, 0], [width, 0], [width - 22, 26], [22, 26]], 0xd9573b);
      p.rect(0, 0, width, 4, 0xf0cf7a);
      p.rect(24, 18, width - 48, 4, 0xa93c28);
    } else {
      p.rect(0, 0, width, 14, 0x9c7648);
      p.rect(0, 0, width, 4, 0xd3ad7b);
      for (let dx = 0; dx < width; dx += 22) p.rect(dx, 0, 2, 14, 0x74482a);
      for (const dx of [8, width - 16]) p.rect(dx, 14, 8, 14, 0x5e3c24);
    }
  });
}

// A few drops that jump up and fade.
function splash(level: LevelScene, x: number) {
  for (let i = -3; i <= 3; i++) {
    const drop = level.add.rectangle(x + i * 8, SURFACE, 4, 8, 0xc4e2f0).setDepth(20);
    level.tweens.add({ targets: drop, x: x + i * 26, y: SURFACE - 70 + Math.abs(i) * 12, alpha: 0, duration: 400, onComplete: () => drop.destroy() });
  }
}
