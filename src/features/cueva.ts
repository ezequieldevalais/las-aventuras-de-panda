import { PAISAJES } from '../art/paisaje';
import { GROUND_Y, WIDTH } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { layer, sky, sprite, tierra, type Pixels } from './forest';

// Dark, not black: Panda's fur needs something lighter behind it. No pale points, which would pass for Pinchos.
const WALL = [0x34324e, 0x3a3856, 0x413f5f, 0x484668, 0x4f4d70, 0x565478];
const FAR = [0x454364, 0x3e3c5b, 0x514f72];
const NEAR = [0x3a3853, 0x32304a, 0x474563];
const MOSS = [0x3c5a50, 0x4c6f5e];
const ROOT = 0x2f2a3e;
// Stem, cap and the glow on it.
const MUSHROOMS = [[0x7d7a9c, 0x3f7f8c, 0x6fb7bd], [0x7d7a9c, 0x6d5594, 0x9a82c0]];

// The background of the Cueva and its techo.
export default function cueva(level: LevelScene) {
  if (level.layout.name !== 'cueva') return;
  sky(level, WALL);
  layer(level, 'cueva-lejos', -30, 0.25, (p, rnd) => {
    for (let i = 0; i < 5; i++) column(p, (i + rnd.realInRange(0.2, 0.8)) * (WIDTH / 5), rnd.between(26, 44), FAR);
  });
  layer(level, 'cueva-cerca', -20, 0.5, (p, rnd) => {
    for (let i = 0; i < 2; i++) column(p, (i + rnd.realInRange(0.2, 0.8)) * (WIDTH / 2), rnd.between(40, 60), NEAR);
    // Roots from above.
    for (let i = 0; i < 9; i++) {
      let x = rnd.between(0, WIDTH);
      const end = rnd.between(90, 240);
      for (let y = 0; y < end; y += 20) p.line(x, y, (x += rnd.between(-8, 8)), y + 20, ROOT);
    }
  });
  layer(level, 'cueva-hongos', -10, 0.75, (p, rnd) => {
    for (let i = 0; i < 12; i++) {
      const x = ((i + rnd.realInRange(0, 1)) * WIDTH) / 12;
      const r = rnd.between(20, 34);
      p.disc(x, GROUND_Y, r, MOSS[0]);
      p.disc(x - 4, GROUND_Y - 4, r * 0.6, MOSS[1]);
      if (i % 2) mushroom(p, x, rnd.between(34, 80), rnd.between(12, 24), rnd.pick(MUSHROOMS));
    }
  });
  techo(level);
}

// A pillar from top to bottom, narrower in the middle, with its shaded side.
function column(p: Pixels, x: number, half: number, [fill, shade, light]: number[]) {
  for (let y = 0; y < GROUND_Y; y += 10) {
    const w = half * (0.6 + 0.9 * (y / GROUND_Y - 0.5) ** 2 * 4) + (y % 30) / 6;
    p.rect(x - w, y, w * 2, 10, fill);
    p.rect(x + w * 0.4, y, w * 0.6, 10, shade);
    p.rect(x - w, y, 4, 10, light);
  }
}

function mushroom(p: Pixels, x: number, height: number, r: number, [stem, cap, glow]: number[]) {
  const top = GROUND_Y - height;
  p.rect(x - 3, top, 6, height, stem);
  p.polygon([[x - r, top + 4], [x - r * 0.6, top - r * 0.6], [x + r * 0.6, top - r * 0.6], [x + r, top + 4]], cap);
  for (const dx of [-0.4, 0.1, 0.5]) p.rect(x + dx * r, top - r * 0.3, 4, 4, glow);
}

// The rock overhead, as solid as the ground and of its same earth.
function techo(level: LevelScene) {
  const { terrain } = PAISAJES.cueva;
  // How far its moss hangs. Drawing only: the solid stays flat.
  const HANG = 12;
  level.layout.roof.forEach(({ fromX, toX, y }, i, roof) => {
    if (y <= 0) return;
    tierra(level, fromX, 0, toX - fromX, y, terrain);
    sprite(level, 'techo-borde', 0, 0, 256, 16 + HANG, (p) => {
      p.rect(0, 0, 256, 10, 0x9c7648);
      p.rect(0, 10, 256, 4, 0xd3ad7b);
      p.rect(0, 14, 256, 2, 0x3f2a22);
      for (let x = 0; x < 256; x += 6) p.rect(x, 14, 4, 2 + ((x * 7) % 11), x % 4 ? 0x3f7236 : 0x5f9e4a);
    }).destroy();
    level.add
      .tileSprite(fromX, y - 16, (toX - fromX) / 2, (16 + HANG) / 2, 'techo-borde')
      .setOrigin(0)
      .setScale(2)
      .setDepth(1)
      .setTint(terrain);
    // Its sides, where the rock next to it stops higher.
    for (const [x, beside] of [[fromX, roof[i - 1]], [toX - 4, roof[i + 1]]] as const) {
      const top = Math.max(0, beside?.y ?? y);
      if (top < y) level.add.rectangle(x, top, 4, y - top, 0x3f2a22).setOrigin(0).setDepth(1);
    }
  });
}
