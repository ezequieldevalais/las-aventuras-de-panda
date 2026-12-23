import { fall } from '../damage';
import { GROUND_Y, HEIGHT, plataformaEn, SINK, techoEn, type PlataformaMovil } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { chapuzon } from '../sounds';
import { sprite } from './forest';

const SURFACE = GROUND_Y + 8;
type Support = Omit<PlataformaMovil, 'kind'> & { kind: PlataformaMovil['kind'] | 'roca' };

// The Agua, its rocas and cascadas, and every Plataforma móvil, also the losas of the Cueva. Falling in is like falling into a Pozo, with a chapuzón.
export default function agua(level: LevelScene) {
  const { aguas, plataformasMoviles, rocas, cascadas } = level.layout;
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

  // Behind the supports, with no body: they neither push nor hurt.
  const falls = cascadas.map(({ x, y, width }) => {
    // The lip sits under the deck of whatever is at this height.
    const top = y + 10;
    sprite(level, 'cascada', 0, 0, 64, 64, (p) => {
      p.rect(0, 0, 64, 64, 0x3d6f9a);
      for (const [dx, dy, h] of [[6, 0, 28], [20, 24, 34], [34, 8, 22], [50, 36, 26]]) p.rect(dx, dy, 4, h, 0x8fc0de);
    }).destroy();
    level.add.rectangle(x - 4, top - 4, width + 8, 8, 0xdff1fa).setOrigin(0).setDepth(0);
    return level.add.tileSprite(x, top, width / 2, (SURFACE - top) / 2, 'cascada').setOrigin(0).setScale(2).setDepth(0).setAlpha(0.75);
  });

  const supports: Support[] = [...plataformasMoviles, ...rocas.map((r) => ({ ...r, kind: 'roca' as const, seconds: 1 }))];
  const boats = supports.map((p) => {
    const start = plataformaEn(p, 0);
    const image = drawPlataforma(level, p).setDepth(2);
    const chains = p.kind === 'losa' ? [16, p.width - 28].map((at) => ({ at, image: drawCadena(level, p) })) : [];
    // The deck: an invisible body the image follows. Only solid from above.
    const deck = level.add.zone(start.x + p.width / 2, start.y + 8, p.width, 16);
    level.physics.add.existing(deck);
    const body = deck.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false).setImmovable(true);
    body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    // Phaser carries whoever stands on it.
    level.physics.add.collider(panda, deck);
    return { ...p, body, image, chains, sink: 0 };
  });

  let seconds = 0;
  level.onUpdate((_, delta) => {
    seconds += delta / 1000;
    for (const wave of waves) wave.tilePositionX = Math.floor(seconds * 12);
    for (const fall of falls) fall.tilePositionY = -Math.floor(seconds * 60);
    for (const boat of boats) {
      const { kind, width, body, image, chains } = boat;
      if (kind === 'tronco') {
        // By position, not body.touching, which flickers while the tronco goes down.
        const on = Math.abs(panda.body!.bottom - body.y) < 6 && panda.body!.right > body.x && panda.body!.left < body.x + width;
        boat.sink += ((on ? SINK : 0) - boat.sink) * Math.min(1, delta / 120);
      }
      const { x, y } = plataformaEn(boat, seconds);
      // Steering by velocity is what lets Phaser carry Panda.
      body.setVelocity((x - body.x) * 10, (y + boat.sink - body.y) * 10);
      image.setPosition(body.x, body.y);
      for (const chain of chains) chain.image.setPosition(body.x + chain.at, body.y + 4);
    }

    const feet = panda.body!.bottom;
    if (feet > GROUND_Y + 30 && aguas.some(({ x, width }) => panda.x > x && panda.x < x + width)) {
      splash(level, panda.x);
      chapuzon(level);
      fall(level);
    }
  });
}

function drawPlataforma(level: LevelScene, { kind, x, y, width }: Support) {
  // A roca reaches down to the bottom of the screen.
  const height = kind === 'roca' ? HEIGHT - y : 28;
  return sprite(level, `${kind}-${width}-${height}`, x, y, width, height, (p) => {
    if (kind === 'roca') {
      p.rect(0, 0, width, height, 0x6d7280);
      p.rect(0, 0, width, 6, 0xc3c9d4);
      p.rect(0, 0, 4, height, 0x9aa1ae);
      p.rect(width - 10, 6, 10, height - 6, 0x4b5060);
      for (let dy = 24; dy < height; dy += 34) p.rect(14 + (dy % 3) * 12, dy, 30, 4, 0x4b5060);
    } else if (kind === 'tronco') {
      p.rect(0, 0, width, 22, 0x8a5a36);
      p.rect(0, 0, width, 4, 0xd3ad7b);
      p.rect(0, 18, width, 4, 0x4a2f1e);
      for (let dx = 18; dx < width - 30; dx += 36) p.rect(dx, 10, 20, 2, 0x5e3c24);
      // The cut end.
      p.rect(width - 14, 0, 14, 22, 0xe4c596);
      p.rect(width - 9, 7, 4, 8, 0x9c7648);
    } else if (kind === 'losa') {
      p.polygon([[0, 0], [width, 0], [width - 8, 24], [8, 24]], 0x1c1c22);
      p.polygon([[2, 6], [width - 2, 6], [width - 10, 22], [10, 22]], 0x6f7cae);
      p.rect(0, 0, width, 6, 0xd9e4ff);
      p.rect(8, 10, width - 16, 4, 0x97a5d6);
      // The rings of its chains.
      for (const dx of [14, width - 30]) p.rect(dx, 4, 16, 10, 0x1c1c22);
      for (const dx of [18, width - 26]) p.rect(dx, 6, 8, 4, 0xaeb4c8);
    } else if (kind === 'kayak') {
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

// What a losa hangs from: as long as at its lowest, since the rock overhead covers what is left over.
function drawCadena(level: LevelScene, { x, y, dy = 0 }: Support) {
  sprite(level, 'cadena', 0, 0, 12, 24, (p) => {
    p.rect(2, 0, 8, 14, 0x1c1c22);
    p.rect(4, 2, 4, 10, 0x8d93a8);
    p.rect(4, 14, 4, 10, 0x5c6178);
  }).destroy();
  // With no rock overhead, as in a Pantalla, up to the top.
  const height = y + dy - Math.max(level.layout.top, techoEn(level.layout, x));
  // Behind the apoyos, or it would cross them.
  return level.add.tileSprite(x, y, 6, height / 2, 'cadena').setOrigin(0, 1).setScale(2).setDepth(-6).setAlpha(0.7);
}

// A few drops that jump up and fade.
function splash(level: LevelScene, x: number) {
  for (let i = -3; i <= 3; i++) {
    const drop = level.add.rectangle(x + i * 8, SURFACE, 4, 8, 0xc4e2f0).setDepth(20);
    level.tweens.add({ targets: drop, x: x + i * 26, y: SURFACE - 70 + Math.abs(i) * 12, alpha: 0, duration: 400, onComplete: () => drop.destroy() });
  }
}
