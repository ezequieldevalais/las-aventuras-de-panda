import Phaser from 'phaser';
import { BOSQUES, PAISAJES, type Paisaje } from '../art/paisaje';
import { alturaEn, enHueco, GROUND_Y, HEIGHT, WIDTH } from '../level';
import { breakPeak, brokenPeaks, PEAKS, SCROLL_FACTOR } from '../mountain';
import type { LevelScene } from '../scenes/LevelScene';

type Rnd = Phaser.Math.RandomDataGenerator;
type Point = [number, number];

export type Bosque = keyof typeof BOSQUES;

// The landscape in pixel art: the ground, the same in every level, and what is behind it.
export default function forest(level: LevelScene) {
  const { name } = level.layout;
  // The Cueva has its own background, in cueva.ts.
  if (name !== 'cueva') bosque(level, name);
  const { terrain } = PAISAJES[name];
  path(level, terrain);
  pozos(level, terrain);
  escalones(level, terrain);
}

// The Bariloche forest. Far layers are pale and bluish so that whatever moves in front stands out.
function bosque(level: LevelScene, name: Bosque) {
  const c = BOSQUES[name];
  if (c.sky.length) sky(level, c.sky);
  if (name === 'tarde') sunset(level);
  if (name === 'noche') night(level);
  const reach = WIDTH + (level.layout.width - WIDTH) * SCROLL_FACTOR;
  for (let tile = 0; tile * WIDTH < reach; tile++) mountainTile(level, name, tile);
  layer(level, 'bosque-abetos-lejos', -30, 0.25, (p, rnd) => firs(p, rnd, 24, 418, 60, 115, c.farFirs, c.trunk));
  layer(level, 'bosque-abetos-cerca', -20, 0.5, (p, rnd) => firs(p, rnd, 11, 440, 130, 230, c.nearFirs, c.trunk));
  layer(level, 'bosque-matas', -10, 0.75, (p, rnd) => bushes(p, rnd, c));
  // Darkness under the Ramas. A rectangle: a texture that wide would be too big for a phone.
  for (const { x, width } of level.layout.sectoresDeRamas)
    level.add.rectangle(x, GROUND_Y, width, HEIGHT - GROUND_Y, 0x1c1822).setOrigin(0).setDepth(-7);
}

// One repetition of the mountains. A broken one has a texture of its own, so the rest stay whole.
function mountainTile(level: LevelScene, name: Bosque, tile: number) {
  const broken = brokenPeaks(tile);
  const key = `bosque-montanas-${name}${broken.length ? `-rota${broken.join('')}` : ''}`;
  sprite(level, key, tile * WIDTH, 0, WIDTH, HEIGHT, (p) => mountains(p, BOSQUES[name], broken))
    .setScrollFactor(SCROLL_FACTOR, 0)
    .setDepth(-40)
    .setName(`montanas-${tile}`);
}

export function breakMountain(level: LevelScene, name: Bosque, tile: number, peak: number) {
  breakPeak(tile, peak);
  level.children.getByName(`montanas-${tile}`)?.destroy();
  mountainTile(level, name, tile);
}

// Fixed to the screen, behind everything.
export function sky(level: LevelScene, bands: number[]) {
  const band = Math.ceil(360 / bands.length);
  sprite(level, `cielo-${level.layout.name}`, 0, 0, WIDTH, HEIGHT, (p) => {
    bands.forEach((color, i) => p.rect(0, i * band, WIDTH, i === bands.length - 1 ? HEIGHT - i * band : band, color));
  })
    .setScrollFactor(0)
    .setDepth(-50);
}

// The sun going down behind the mountains.
function sunset(level: LevelScene) {
  sprite(level, 'sol', 390, 150, 140, 140, (p) => {
    p.disc(70, 70, 66, 0xfdc88a);
    p.disc(70, 70, 52, 0xffdf8e);
    p.disc(70, 70, 42, 0xfff0b0);
  })
    .setScrollFactor(0)
    .setDepth(-45);
}

// Stars, the moon and, every so often, a shooting star.
function night(level: LevelScene) {
  sprite(level, 'estrellas', 0, 0, WIDTH, 300, (p) => {
    const rnd = new Phaser.Math.RandomDataGenerator(['estrellas']);
    for (let i = 0; i < 90; i++) {
      const x = rnd.between(4, WIDTH - 8);
      const y = rnd.between(4, 290);
      p.rect(x, y, 2, 2, i % 3 ? 0x9fb0d8 : 0xffffff);
      if (i % 15 === 0) {
        p.rect(x - 2, y, 6, 2, 0xdfe6ff);
        p.rect(x, y - 2, 2, 6, 0xdfe6ff);
      }
    }
  })
    .setScrollFactor(0)
    .setDepth(-47);

  sprite(level, 'luna', 700, 50, 88, 88, (p) => {
    p.disc(44, 44, 43, 0x2c3d66);
    p.disc(44, 44, 34, 0xf4f2dc);
    for (const [x, y, r] of [[32, 34, 7], [54, 52, 9], [52, 28, 4], [34, 60, 4]]) p.disc(x, y, r, 0xd8d6c0);
  })
    .setScrollFactor(0)
    .setDepth(-46);

  const shoot = () => {
    const star = sprite(level, 'estrella-fugaz', Phaser.Math.Between(150, 850), Phaser.Math.Between(20, 90), 72, 36, (p) => {
      p.line(0, 0, 40, 20, 0x6f86bc);
      p.line(40, 20, 64, 32, 0xdfe6ff);
      p.rect(64, 30, 6, 4, 0xffffff);
    })
      .setScrollFactor(0)
      .setDepth(-45);
    level.tweens.add({ targets: star, x: star.x + 200, y: star.y + 100, alpha: 0, duration: 900, onComplete: () => star.destroy() });
    // The scene's clock: it stops with the pause and is cleared on restart.
    level.time.delayedCall(Phaser.Math.Between(4000, 9000), shoot);
  };
  level.time.delayedCall(2000, shoot);
}

// Draws into a texture at half size, so that shown at scale 2 each art pixel is 2x2 in game.
// Coordinates are in game pixels. Whatever crosses the left or right edge comes back on the other side.
export class Pixels {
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
export function sprite(level: LevelScene, key: string, x: number, y: number, width: number, height: number, draw: (p: Pixels) => void) {
  if (!level.textures.exists(key)) {
    const texture = level.textures.createCanvas(key, width / 2, height / 2)!;
    draw(new Pixels(texture.context, width / 2));
    texture.refresh().setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return level.add.image(x, y, key).setOrigin(0).setScale(2);
}

// Draws one screen-wide tile and repeats it as far as the camera can see at this scroll factor, to the right and up.
// `seed` shapes it, the same in every level; the level's name keys its colours.
export function layer(level: LevelScene, seed: string, depth: number, factor: number, draw: (p: Pixels, rnd: Rnd) => void) {
  const reach = WIDTH + (level.layout.width - WIDTH) * factor;
  for (let y = 0; y > level.layout.top * factor - HEIGHT; y -= HEIGHT) {
    for (let x = 0; x < reach; x += WIDTH) {
      sprite(level, `${seed}-${level.layout.name}`, x, y, WIDTH, HEIGHT, (p) => draw(p, new Phaser.Math.RandomDataGenerator([seed])))
        .setScrollFactor(factor)
        .setDepth(depth);
    }
  }
}

// Snowy Andes with the lake at their feet.
function mountains(p: Pixels, { mountain: [fill, shade, edge, snowFill, snowShade], lake: [water, shine, ripple] }: Paisaje, broken: number[]) {
  for (const [i, [x, top, half]] of PEAKS.entries()) {
    if (broken.includes(i)) {
      brokenPeak(p, x, top, half, [fill, shade, edge]);
      continue;
    }
    p.polygon([[x - half, 360], [x, top], [x + half, 360]], fill);
    // The shaded side of the mountain.
    p.polygon([[x, top], [x + half, 360], [x + half * 0.25, 360]], shade);
    p.line(x - half, 360, x, top, edge);
    p.line(x, top, x + half, 360, edge);
    const snow = 55;
    const w = snow / ((360 - top) / half);
    const bottom: Point[] = [
      [x + w * 0.4, top + snow - 14],
      [x, top + snow + 6],
      [x - w * 0.45, top + snow - 12],
      [x - w, top + snow],
    ];
    p.polygon([[x, top], [x + w, top + snow], ...bottom], snowFill);
    p.polygon([[x, top], [x + w, top + snow], bottom[0]], snowShade);
  }
  p.rect(0, 356, WIDTH, GROUND_Y - 356, water);
  p.rect(0, 356, WIDTH, 2, shine);
  for (let x = 40; x < WIDTH; x += 120) {
    const y = 368 + (x % 3) * 5;
    p.rect(x, y, 46, 2, ripple);
    p.rect(x + 14, y + 6, 18, 2, shine);
  }
}

// The summit blown off: a jagged rim and cracks. It goes no deeper than 64, so that no part of it crosses into the
// next repetition.
function brokenPeak(p: Pixels, x: number, top: number, half: number, [fill, shade, edge]: number[]) {
  const slope = half / (360 - top);
  const rim = [[-55, 55], [-25, 38], [-8, 62], [18, 44], [35, 64], [50, 50]].map(([dx, dy]): Point => [x + dx * slope, top + dy]);
  p.polygon([[x - half, 360], ...rim, [x + half, 360]], fill);
  p.polygon([...rim.slice(3), [x + half, 360], [x + half * 0.25, 360]], shade);
  const outline: Point[] = [[x - half, 360], ...rim, [x + half, 360]];
  outline.slice(1).forEach(([toX, toY], i) => p.line(...outline[i], toX, toY, edge));
  for (const [from, dx] of [[2, 14], [4, -12]]) {
    const [cx, cy] = rim[from];
    p.line(cx, cy, cx + dx, cy + 28, edge);
    p.line(cx + dx, cy + 28, cx + dx / 3, cy + 52, edge);
  }
}

// A band of abetos standing on `base`, over a strip of undergrowth that reaches the path.
function firs(p: Pixels, rnd: Rnd, count: number, base: number, min: number, max: number, [fill, edge, shade]: Paisaje['farFirs'], trunk: number) {
  p.rect(0, base - 8, WIDTH, GROUND_Y - base + 8, fill);
  for (let i = 0; i < count; i++) {
    const x = ((i + rnd.realInRange(0.1, 0.9)) * WIDTH) / count;
    const h = rnd.between(min, max);
    p.rect(x - h * 0.03, base - h * 0.15, h * 0.06, h * 0.15, trunk);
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
function bushes(p: Pixels, rnd: Rnd, { bush, lupin: petals, amancay }: Paisaje) {
  for (let i = 0; i < 12; i++) {
    const x = ((i + rnd.realInRange(0, 1)) * WIDTH) / 12;
    const r = rnd.between(16, 28);
    const lupin = rnd.frac() < 0.5;
    const leaves = [[-r, 0, 0.8], [r, 0, 0.8], [0, -r * 0.5, 1]];
    // All the contours first, so only the outer one of the shrub remains.
    for (const [dx, dy, size] of leaves) p.disc(x + dx, GROUND_Y - 8 + dy, r * size + 2, bush[0]);
    for (const [dx, dy, size] of leaves) p.disc(x + dx, GROUND_Y - 8 + dy, r * size, bush[1]);
    for (const [dx, dy, size] of leaves) p.disc(x + dx - 4, GROUND_Y - 12 + dy, r * size * 0.35, bush[2]);
    if (lupin) {
      for (const [dx, h] of [[-12, 34], [4, 46], [18, 30]]) {
        p.rect(x + dx, GROUND_Y - 10 - h, 2, h, bush[0]);
        for (let k = 0; k < 4; k++) {
          p.disc(x + dx + 1, GROUND_Y - 10 - h + k * 6, 2.5 + k, petals[0]);
          p.rect(x + dx - 2, GROUND_Y - 12 - h + k * 6, 2, 2, petals[1]);
        }
      }
    } else {
      for (const [dx, dy] of [[-18, -10], [2, -30], [20, -14]]) {
        p.disc(x + dx, GROUND_Y + dy, 6, amancay[0]);
        p.rect(x + dx - 1, GROUND_Y + dy - 1, 2, 2, amancay[1]);
      }
    }
  }
}

// How far the grass sticks up over the path. Drawing only: the solid stays flat at the height of its stretch.
const TUFT = 8;

// The dirt camino over each stretch of ground, leaving the Pozos open.
function path(level: LevelScene, tint: number) {
  const height = HEIGHT - GROUND_Y;
  level.layout.ground.forEach(({ fromX, toX, y: top }) => {
    const width = toX - fromX;
    if (top < GROUND_Y) tierra(level, fromX, top + height, width, HEIGHT - top - height, tint);
    sprite(level, `camino-${width}`, fromX, top - TUFT, width, height + TUFT, (p) => {
      const rnd = new Phaser.Math.RandomDataGenerator([`camino-${width}`]);
      p.rect(0, TUFT, width, height, 0x8a5a36);
      // The trodden earth, with a ragged lower edge.
      for (let x = 0; x < width; ) {
        const w = Math.min(rnd.between(3, 10) * 2, width - x);
        const depth = rnd.between(9, 14) * 2;
        p.rect(x, TUFT, w, depth, 0xd3ad7b);
        p.rect(x, TUFT + depth, w, 2, 0x9c7648);
        p.rect(x, TUFT + depth + 2, w, 4, 0x74482a);
        x += w;
      }
      p.rect(0, TUFT, width, 2, 0x9c7648);
      // Everything below stops short of the ends, so nothing wraps around into the other side.
      for (let x = 14; x < width - 40; x += rnd.between(26, 60)) {
        // A loose stone, half sunk or lying on top.
        const y = TUFT + rnd.pick([-2, 4, 10, 16]);
        p.rect(x, y, 8, 4, 0xb58e5e);
        p.rect(x + 2, y - 2, 4, 2, 0xe4c596);
        p.rect(x, y + 4, 8, 2, 0x74482a);
        p.rect(x + rnd.between(8, 24), TUFT + rnd.between(36, 62), rnd.pick([4, 6]), 4, rnd.pick([0x74482a, 0xa06d45]));
      }
      for (let x = 20; x < width - 40; x += rnd.between(70, 170)) {
        // A root, forked.
        const y = TUFT + rnd.between(30, 40);
        const bend = x + rnd.between(8, 20);
        p.line(x, y, bend, y + 10, 0x4a2f1e);
        p.line(bend, y + 10, bend + rnd.between(-6, 14), y + rnd.between(20, 28), 0x4a2f1e);
        p.line(bend, y + 10, bend + 12, y + 12, 0x4a2f1e);
      }
      for (let x = 6; x < width - 16; x += rnd.between(18, 70)) {
        // A tuft of grass, low enough not to pass for a Planta con espinas.
        for (let dx = 0; dx < rnd.between(3, 5) * 2; dx += 2) {
          const h = rnd.between(2, 5) * 2;
          p.rect(x + dx, TUFT + 2 - h, 2, h, rnd.pick([0x3f7236, 0x5f9e4a, 0x7cba5e]));
        }
      }
    })
      .setDepth(1)
      .setTint(tint);
  });
}

// Plain earth: under the path of a raised stretch, and the techo. Tiled: a texture that big would be too much for a phone.
export function tierra(level: LevelScene, x: number, y: number, width: number, height: number, tint: number) {
  sprite(level, 'tierra', 0, 0, 256, 128, (p) => {
    const rnd = new Phaser.Math.RandomDataGenerator(['tierra']);
    p.rect(0, 0, 256, 128, 0x8a5a36);
    for (let i = 0; i < 12; i++) p.rect(rnd.between(0, 124) * 2, rnd.between(2, 60) * 2, rnd.pick([4, 6, 10]), 4, rnd.pick([0x74482a, 0xa06d45]));
  }).destroy();
  return level.add.tileSprite(x, y, width / 2, height / 2, 'tierra').setOrigin(0).setScale(2).setDepth(1).setTint(tint);
}

// A broken bank of earth with hanging roots and grass, `height` tall from `top` down. On the left edge of a texture
// `width` wide, facing right, or the other way round if `side` is -1.
function bank(p: Pixels, rnd: Rnd, side: number, width: number, top: number, height: number) {
  // A rect `d` away from this bank, towards the open.
  const rect = (d: number, y: number, w: number, h: number, color: number) =>
    p.rect(side > 0 ? d : width - d - w, top + y, w, h, color);
  const at = (d: number) => (side > 0 ? d : width - d);
  // Never further out than 14, or Panda would seem to fall through earth.
  let jag = 10;
  for (let y = 0; y < height; y += 4) {
    jag = Phaser.Math.Clamp(jag + rnd.pick([-6, -4, 4, 6]), 4, 14);
    const w = Math.max(2, jag - Math.floor(y / 24) * 2);
    rect(0, y, w, 4, y < 22 ? 0x9c7648 : 0x5e3c24);
    // Pale near the top, so the edge shows at night.
    if (y < 36) rect(w, y, 4, 4, 0xfff0c8);
    else rect(w, y, 2, 4, 0x3f2a22);
  }
  for (const y of [rnd.between(10, 22), rnd.between(28, 44)]) {
    const d = rnd.between(14, 24);
    p.line(at(4), top + y, at(d), top + y + rnd.between(2, 8), 0xb58e5e);
    p.line(at(d), top + y + 6, at(d + rnd.between(-4, 4)), top + y + rnd.between(14, 24), 0xb58e5e);
  }
  // Grass leaning out over the edge.
  rect(0, -2, 12, 4, 0x5f9e4a);
  for (let d = 0; d < 16; d += 2) {
    const h = rnd.between(2, 4) * 2;
    rect(d, d < 8 ? -h : 0, 2, d < 8 ? h : h + 2, rnd.pick([0x5f9e4a, 0x7cba5e]));
  }
}

// A Pozo: its two banks, each at the height of its side, and darkness below the lower one.
function pozos(level: LevelScene, tint: number) {
  level.layout.pozos.forEach(({ x: left, width }) => {
    const banks = [alturaEn(level.layout, left - 1)!, alturaEn(level.layout, left + width)!];
    const top = Math.min(...banks) - TUFT;
    const seed = `pozo-${left}-${width}`;
    sprite(level, `${seed}-${banks}`, left, top, width, HEIGHT - top, (p) => {
      const rnd = new Phaser.Math.RandomDataGenerator([seed]);
      const dark = Math.max(...banks) - top;
      p.rect(0, dark, width, HEIGHT - top - dark, 0x2b2430);
      p.rect(0, dark + 52, width, HEIGHT - top - dark - 52, 0x1c1822);
      for (let x = 0; x < width; x += 4) p.rect(x, dark + 50, 2, 2, 0x1c1822);
      banks.forEach((y, i) => bank(p, rnd, i ? -1 : 1, width, y - top, HEIGHT - y));
    })
      .setDepth(1)
      .setTint(tint);
  });
}

// The cut earth where a stretch stands higher than what is next to it: an Escalón, the Agua or a Sector de Ramas.
function escalones(level: LevelScene, tint: number) {
  const { layout } = level;
  // Wide enough for the roots.
  const width = 40;
  for (const { fromX, toX, y } of layout.ground)
    for (const [side, edge, beside] of [[-1, fromX, fromX - 1], [1, toX, toX]]) {
      if (beside < 0 || beside >= layout.width) continue;
      // Pozos draw their own banks.
      if (layout.pozos.some((p) => beside >= p.x && beside < p.x + p.width)) continue;
      const height = (enHueco(layout, beside) ? GROUND_Y : alturaEn(layout, beside)!) - y;
      if (height <= 0) continue;
      const key = `escalon-${edge}-${side}-${height}`;
      sprite(level, key, side > 0 ? edge : edge - width, y - TUFT, width, height + TUFT, (p) =>
        bank(p, new Phaser.Math.RandomDataGenerator([key]), side, width, TUFT, height),
      )
        .setDepth(1)
        .setTint(tint);
    }
}
