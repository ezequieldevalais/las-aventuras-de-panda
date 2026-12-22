import Phaser from 'phaser';
import { GROUND_Y, HEIGHT, WIDTH } from '../level';
import type { LevelScene } from '../scenes/LevelScene';

type Rnd = Phaser.Math.RandomDataGenerator;
type Point = [number, number];

// The Bariloche forest in pixel art. Far layers are pale and bluish so that whatever moves in front stands out.
export default function forest(level: LevelScene) {
  layer(level, 'bosque-montanas', -40, 0.1, mountains);
  layer(level, 'bosque-abetos-lejos', -30, 0.25, (p, rnd) => firs(p, rnd, 24, 418, 60, 115, 0x8fb8ae, 0x7aa59d, 0x86afa7));
  layer(level, 'bosque-abetos-cerca', -20, 0.5, (p, rnd) => firs(p, rnd, 11, 440, 130, 230, 0x6a9c7e, 0x55866a, 0x609074));
  layer(level, 'bosque-matas', -10, 0.75, bushes);
  path(level);
  pozos(level);
  platforms(level);
}

// Draws into a texture at half size, so that shown at scale 2 each art pixel is 2x2 in game.
// Coordinates are in game pixels. Whatever crosses the left or right edge comes back on the other side.
class Pixels {
  constructor(
    private ctx: CanvasRenderingContext2D,
    private width: number,
  ) {}

  // Art pixels, the only thing that touches the canvas: whole rectangles, so nothing is smoothed.
  private fill(x: number, y: number, w: number, h: number, color: number) {
    this.ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    const left = ((x % this.width) + this.width) % this.width;
    this.ctx.fillRect(left, y, w, h);
    if (left + w > this.width) this.ctx.fillRect(left - this.width, y, w, h);
  }

  rect(x: number, y: number, w: number, h: number, color: number) {
    const left = Math.round(x / 2);
    const top = Math.round(y / 2);
    this.fill(left, top, Math.max(1, Math.round((x + w) / 2) - left), Math.max(1, Math.round((y + h) / 2) - top), color);
  }

  line(x0: number, y0: number, x1: number, y1: number, color: number) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2) || 1;
    for (let i = 0; i <= steps; i++) {
      this.fill(Math.floor((x0 + ((x1 - x0) * i) / steps) / 2), Math.floor((y0 + ((y1 - y0) * i) / steps) / 2), 1, 1, color);
    }
  }

  // Scanline fill.
  polygon(points: Point[], color: number) {
    const ys = points.map(([, y]) => y / 2);
    for (let row = Math.floor(Math.min(...ys)); row < Math.max(...ys); row++) {
      const y = (row + 0.5) * 2;
      const cuts = points
        .flatMap(([ax, ay], i) => {
          const [bx, by] = points[(i + 1) % points.length];
          return ay <= y === by <= y ? [] : [(ax + ((bx - ax) * (y - ay)) / (by - ay)) / 2];
        })
        .sort((a, b) => a - b);
      for (let i = 0; i < cuts.length; i += 2) {
        const left = Math.round(cuts[i]);
        const right = Math.round(cuts[i + 1]);
        if (right > left) this.fill(left, row, right - left, 1, color);
      }
    }
  }

  disc(x: number, y: number, r: number, color: number) {
    for (let row = Math.floor((y - r) / 2); row <= (y + r) / 2; row++) {
      const dy = (row + 0.5) * 2 - y;
      if (Math.abs(dy) > r) continue;
      const half = Math.sqrt(r * r - dy * dy);
      const left = Math.round((x - half) / 2);
      this.fill(left, row, Math.max(1, Math.round((x + half) / 2) - left), 1, color);
    }
  }
}

// Draws a texture once (it outlives restarts) and places it at scale 2.
function sprite(level: LevelScene, key: string, x: number, y: number, width: number, height: number, draw: (p: Pixels) => void) {
  if (!level.textures.exists(key)) {
    const texture = level.textures.createCanvas(key, width / 2, height / 2)!;
    draw(new Pixels(texture.context, width / 2));
    texture.refresh().setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return level.add.image(x, y, key).setOrigin(0).setScale(2);
}

// Draws one screen-wide tile and repeats it as far as the camera can see at this scroll factor.
function layer(level: LevelScene, key: string, depth: number, factor: number, draw: (p: Pixels, rnd: Rnd) => void) {
  const reach = WIDTH + (level.layout.width - WIDTH) * factor;
  for (let x = 0; x < reach; x += WIDTH) {
    sprite(level, key, x, 0, WIDTH, HEIGHT, (p) => draw(p, new Phaser.Math.RandomDataGenerator([key])))
      .setScrollFactor(factor, 0)
      .setDepth(depth);
  }
}

// Snowy Andes with the lake at their feet.
function mountains(p: Pixels) {
  const peaks = [
    [90, 190, 230],
    [330, 130, 260],
    [560, 210, 220],
    [780, 160, 250],
  ];
  for (const [x, top, half] of peaks) {
    p.polygon([[x - half, 360], [x, top], [x + half, 360]], 0x93abc9);
    // The shaded side of the mountain.
    p.polygon([[x, top], [x + half, 360], [x + half * 0.25, 360]], 0x89a1c1);
    p.line(x - half, 360, x, top, 0x7f97b8);
    p.line(x, top, x + half, 360, 0x7f97b8);
    const snow = 55;
    const w = snow / ((360 - top) / half);
    const bottom: Point[] = [
      [x + w * 0.4, top + snow - 14],
      [x, top + snow + 6],
      [x - w * 0.45, top + snow - 12],
      [x - w, top + snow],
    ];
    p.polygon([[x, top], [x + w, top + snow], ...bottom], 0xf4f8fc);
    p.polygon([[x, top], [x + w, top + snow], bottom[0]], 0xd9e6f2);
  }
  p.rect(0, 356, WIDTH, GROUND_Y - 356, 0x86bfdc);
  p.rect(0, 356, WIDTH, 2, 0xa6d2e8);
  for (let x = 40; x < WIDTH; x += 120) {
    const y = 368 + (x % 3) * 5;
    p.rect(x, y, 46, 2, 0xc4e2f0);
    p.rect(x + 14, y + 6, 18, 2, 0xa6d2e8);
  }
}

// A band of abetos standing on `base`, over a strip of undergrowth that reaches the path.
function firs(p: Pixels, rnd: Rnd, count: number, base: number, min: number, max: number, fill: number, edge: number, shade: number) {
  p.rect(0, base - 8, WIDTH, GROUND_Y - base + 8, fill);
  for (let i = 0; i < count; i++) {
    const x = ((i + rnd.realInRange(0.1, 0.9)) * WIDTH) / count;
    const h = rnd.between(min, max);
    p.rect(x - h * 0.03, base - h * 0.15, h * 0.06, h * 0.15, 0x8a7466);
    // Three tiers, widest at the bottom.
    for (let tier = 0; tier < 3; tier++) {
      const bottom = base - h * (0.1 + tier * 0.25);
      const top = bottom - h * 0.4;
      const half = h * (0.24 - tier * 0.05);
      p.polygon([[x - half, bottom], [x, top], [x + half, bottom]], fill);
      p.polygon([[x, top], [x + half, bottom], [x, bottom]], shade);
      p.line(x - half, bottom, x, top, edge);
      p.line(x, top, x + half, bottom, edge);
      p.line(x - half, bottom - 1, x + half, bottom - 1, edge);
    }
  }
}

// Low shrubs with lupinos and amancay flowers.
function bushes(p: Pixels, rnd: Rnd) {
  for (let i = 0; i < 12; i++) {
    const x = ((i + rnd.realInRange(0, 1)) * WIDTH) / 12;
    const r = rnd.between(16, 28);
    const lupin = rnd.frac() < 0.5;
    const leaves = [[-r, 0, 0.8], [r, 0, 0.8], [0, -r * 0.5, 1]];
    // All the contours first, so only the outer one of the shrub remains.
    for (const [dx, dy, size] of leaves) p.disc(x + dx, GROUND_Y - 8 + dy, r * size + 2, 0x739a68);
    for (const [dx, dy, size] of leaves) p.disc(x + dx, GROUND_Y - 8 + dy, r * size, 0x8cb57c);
    for (const [dx, dy, size] of leaves) p.disc(x + dx - 4, GROUND_Y - 12 + dy, r * size * 0.35, 0x9dc48b);
    if (lupin) {
      for (const [dx, h] of [[-12, 34], [4, 46], [18, 30]]) {
        p.rect(x + dx, GROUND_Y - 10 - h, 2, h, 0x739a68);
        for (let k = 0; k < 4; k++) {
          p.disc(x + dx + 1, GROUND_Y - 10 - h + k * 6, 2.5 + k, 0xab9bd0);
          p.rect(x + dx - 2, GROUND_Y - 12 - h + k * 6, 2, 2, 0xc9bde4);
        }
      }
    } else {
      for (const [dx, dy] of [[-18, -10], [2, -30], [20, -14]]) {
        p.disc(x + dx, GROUND_Y + dy, 6, 0xf0cf7a);
        p.rect(x + dx - 1, GROUND_Y + dy - 1, 2, 2, 0xc98a4a);
      }
    }
  }
}

// The dirt camino over each stretch of ground, leaving the Pozos open.
function path(level: LevelScene) {
  const height = HEIGHT - GROUND_Y;
  level.layout.ground.forEach(({ fromX, toX }) => {
    const width = toX - fromX;
    sprite(level, `camino-${width}`, fromX, GROUND_Y, width, height, (p) => {
      p.rect(0, 0, width, height, 0x8a5a36);
      p.rect(0, 0, width, 22, 0xd3ad7b);
      p.rect(0, 0, width, 2, 0x9c7648);
      p.rect(0, 22, width, 2, 0x9c7648);
      p.rect(0, 24, width, 4, 0x74482a);
      // Stops short of the ends, so nothing wraps around into the other side.
      for (let x = 20; x < width - 14; x += 47) {
        const y = 6 + (x % 3) * 4;
        p.rect(x - 4, y, 8, 4, 0xb58e5e);
        p.rect(x - 2, y - 2, 4, 2, 0xe4c596);
        p.rect(x - 10, 34 + (x % 5) * 6, 6, 4, 0x74482a);
        p.rect(x + 12, 40 + (x % 4) * 6, 4, 2, 0xa06d45);
      }
    }).setDepth(1);
  });
}

// The gap between two stretches: broken earth walls and darkness below.
function pozos(level: LevelScene) {
  const height = HEIGHT - GROUND_Y;
  level.layout.ground.slice(1).forEach(({ fromX }, i) => {
    const left = level.layout.ground[i].toX;
    const width = fromX - left;
    sprite(level, `pozo-${width}`, left, GROUND_Y, width, height, (p) => {
      p.rect(0, 0, width, height, 0x2b2430);
      p.rect(0, 52, width, height - 52, 0x1c1822);
      for (let x = 0; x < width; x += 4) p.rect(x, 50, 2, 2, 0x1c1822);
      for (let y = 0; y < height; y += 2) {
        const jag = [8, 10, 8, 6, 4, 6, 8][(y / 2) % 7] - Math.floor(y / 20) * 2;
        for (const [edge, side] of [[0, 1], [width, -1]]) {
          p.rect(side > 0 ? edge : edge - jag, y, jag, 2, y < 22 ? 0x9c7648 : 0x5e3c24);
          p.rect(side > 0 ? edge + jag : edge - jag - 2, y, 2, 2, 0x3f2a22);
        }
      }
    }).setDepth(1);
  });
}

// Floating ledges of earth with grass on top, exactly the size of their solid.
function platforms(level: LevelScene) {
  for (const { x, y, width } of level.layout.platforms) {
    sprite(level, `plataforma-${width}`, x, y, width, 24, (p) => {
      p.rect(0, 0, width, 24, 0x8a5a36);
      p.rect(0, 0, width, 10, 0x5f9e4a);
      p.rect(0, 0, width, 2, 0x3f7236);
      p.rect(0, 22, width, 2, 0x4a2f1e);
      p.rect(0, 20, width, 2, 0x74482a);
      for (let dx = 6; dx < width - 6; dx += 14) {
        p.rect(dx, 4, 4, 2, 0x7cba5e);
        p.rect(dx + 4, 10, 2, 2 + (dx % 3) * 2, 0x5f9e4a);
        p.rect(dx + 2, 16 - (dx % 4), 4, 2, 0x74482a);
      }
      p.rect(0, 0, 2, 24, 0x4a2f1e);
      p.rect(width - 2, 0, 2, 24, 0x4a2f1e);
    });
  }
}
