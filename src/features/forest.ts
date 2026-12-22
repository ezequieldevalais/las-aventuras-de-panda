import Phaser from 'phaser';
import { GROUND, GROUND_Y, HEIGHT, LEVEL_WIDTH, WIDTH } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

type G = Phaser.GameObjects.Graphics;
type Rnd = Phaser.Math.RandomDataGenerator;

// The Bariloche forest. Far layers are pale and bluish so that whatever moves in front stands out.
export default function forest(level: LevelScene) {
  layer(level, 'bosque-montanas', -40, 0.1, mountains);
  layer(level, 'bosque-abetos-lejos', -30, 0.25, (g, rnd) => firs(g, rnd, 24, 418, 60, 115, 0x8fb8ae, 0x7aa59d));
  layer(level, 'bosque-abetos-cerca', -20, 0.5, (g, rnd) => firs(g, rnd, 11, 440, 130, 230, 0x6a9c7e, 0x55866a));
  layer(level, 'bosque-matas', -10, 0.75, bushes);

  // Only visible where the path has a Pozo.
  level.add.rectangle(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y, 0x2b2430).setOrigin(0).setScrollFactor(0).setDepth(-5);

  path(level);
}

// Draws one screen-wide tile and repeats it as far as the camera can see at this scroll factor.
function layer(level: LevelScene, key: string, depth: number, factor: number, draw: (g: G, rnd: Rnd) => void) {
  if (!level.textures.exists(key)) {
    const g = level.make.graphics({}, false);
    draw(g, new Phaser.Math.RandomDataGenerator([key]));
    g.generateTexture(key, WIDTH, HEIGHT);
    g.destroy();
  }
  const reach = WIDTH + (LEVEL_WIDTH - WIDTH) * factor;
  for (let x = 0; x < reach; x += WIDTH) {
    level.add.image(x, 0, key).setOrigin(0).setScrollFactor(factor, 0).setDepth(depth);
  }
}

// Shapes that cross an edge of the tile are repeated on the other side, so no seam shows.
function wrapped(x: number, draw: (x: number) => void) {
  for (const dx of [-WIDTH, 0, WIDTH]) draw(x + dx);
}

// Snowy Andes with the lake at their feet.
function mountains(g: G) {
  const peaks = [
    [90, 190, 230],
    [330, 130, 260],
    [560, 210, 220],
    [780, 160, 250],
  ];
  for (const [px, top, half] of peaks) {
    wrapped(px, (x) => {
      const slope = (360 - top) / half;
      g.fillStyle(0x93abc9).fillTriangle(x - half, 360, x, top, x + half, 360);
      g.lineStyle(3, 0x7f97b8).lineBetween(x - half, 360, x, top).lineBetween(x, top, x + half, 360);
      const snow = 55;
      const w = snow / slope;
      g.fillStyle(0xf4f8fc).fillPoints(
        [
          [x, top],
          [x + w, top + snow],
          [x + w * 0.4, top + snow - 14],
          [x, top + snow + 6],
          [x - w * 0.45, top + snow - 12],
          [x - w, top + snow],
        ].map(([a, b]) => new Phaser.Math.Vector2(a, b)),
        true,
      );
    });
  }
  g.fillStyle(0x86bfdc).fillRect(0, 355, WIDTH, GROUND_Y - 355);
  g.lineStyle(3, 0xc4e2f0);
  for (let x = 40; x < WIDTH; x += 120) g.lineBetween(x, 368 + (x % 3) * 5, x + 45, 368 + (x % 3) * 5);
}

// A band of abetos standing on `base`, over a strip of undergrowth that reaches the path.
function firs(g: G, rnd: Rnd, count: number, base: number, min: number, max: number, fill: number, edge: number) {
  g.fillStyle(fill).fillRect(0, base - 8, WIDTH, GROUND_Y - base + 8);
  for (let i = 0; i < count; i++) {
    const px = ((i + rnd.realInRange(0.1, 0.9)) * WIDTH) / count;
    const h = rnd.between(min, max);
    wrapped(px, (x) => fir(g, x, base, h, fill, edge));
  }
}

function fir(g: G, x: number, base: number, h: number, fill: number, edge: number) {
  g.fillStyle(0x8a7466).fillRect(x - h * 0.03, base - h * 0.15, h * 0.06, h * 0.15);
  // Three tiers, widest at the bottom.
  for (let tier = 0; tier < 3; tier++) {
    const bottom = base - h * (0.1 + tier * 0.25);
    const top = bottom - h * 0.4;
    const half = h * (0.24 - tier * 0.05);
    g.fillStyle(fill).fillTriangle(x - half, bottom, x, top, x + half, bottom);
    g.lineStyle(2, edge).strokeTriangle(x - half, bottom, x, top, x + half, bottom);
  }
}

// Low shrubs with lupinos and amancay flowers.
function bushes(g: G, rnd: Rnd) {
  for (let i = 0; i < 12; i++) {
    const px = ((i + rnd.realInRange(0, 1)) * WIDTH) / 12;
    const r = rnd.between(16, 28);
    const lupin = rnd.frac() < 0.5;
    wrapped(px, (x) => {
      g.lineStyle(3, 0x739a68);
      for (const [dx, dy, size] of [[-r, 0, 0.8], [r, 0, 0.8], [0, -r * 0.5, 1]]) {
        g.strokeCircle(x + dx, GROUND_Y - 8 + dy, r * size);
      }
      // Filled after stroking so only the outer contour of the shrub remains.
      g.fillStyle(0x8cb57c);
      for (const [dx, dy, size] of [[-r, 0, 0.8], [r, 0, 0.8], [0, -r * 0.5, 1]]) {
        g.fillCircle(x + dx, GROUND_Y - 8 + dy, r * size);
      }
      if (lupin) {
        for (const [dx, h] of [[-12, 34], [4, 46], [18, 30]]) {
          g.lineStyle(3, 0x739a68).lineBetween(x + dx, GROUND_Y - 10, x + dx, GROUND_Y - 10 - h);
          g.fillStyle(0xab9bd0);
          for (let k = 0; k < 4; k++) g.fillCircle(x + dx, GROUND_Y - 10 - h + k * 6, 2.5 + k);
        }
      } else {
        g.fillStyle(0xf0cf7a);
        for (const [dx, dy] of [[-18, -10], [2, -30], [20, -14]]) g.fillCircle(x + dx, GROUND_Y + dy, 5);
      }
    });
  }
}

// The dirt camino over each stretch of ground, leaving the Pozos open.
function path(level: LevelScene) {
  const g = level.add.graphics().setDepth(1);
  for (const { fromX, toX } of GROUND) {
    g.fillStyle(0xd3ad7b).fillRect(fromX, GROUND_Y, toX - fromX, 22);
    g.lineStyle(3, 0x9c7648).lineBetween(fromX, GROUND_Y + 1, toX, GROUND_Y + 1);
    g.lineBetween(fromX, GROUND_Y + 22, toX, GROUND_Y + 22);
    g.fillStyle(0xb58e5e);
    for (let x = fromX + 20; x < toX - 8; x += 47) g.fillEllipse(x, GROUND_Y + 8 + (x % 3) * 4, 9, 5, 8);
  }
}
