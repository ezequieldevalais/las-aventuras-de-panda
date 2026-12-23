import { BOSQUES, PAISAJES, type Paisaje } from '../art/paisaje';
import { alturaEn, APOYO_HEIGHT, enRamas, HEIGHT, type Level } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { sprite, type Pixels } from './forest';

// What holds up each apoyo. The bright grass on top is what can be stood on; trees and rock below are background,
// behind everything that moves and with no body.
export default function apoyos(level: LevelScene) {
  const { name, platforms } = level.layout;
  for (const apoyo of platforms) {
    if (apoyo.colgante) colgante(level, apoyo, PAISAJES[name]);
    else if (apoyo.kind === 'saliente') saliente(level, apoyo, PAISAJES[name]);
    else {
      // Ramas with the same x come out of one trunk: only the highest brings the tree.
      if (name !== 'cueva' && !platforms.some((o) => o.kind === 'rama' && o.x === apoyo.x && o.y < apoyo.y)) arbol(level, apoyo, BOSQUES[name]);
      // A floja one is drawn by its feature, which shakes it and lets it fall.
      if (!apoyo.floja) rama(level, apoyo, PAISAJES[name]);
    }
  }
}

type Apoyo = Level['platforms'][number];
type Colours = (typeof PAISAJES)[Level['name']];

// A whole tree, its trunk under the start of the branch.
function arbol(level: LevelScene, { x, y }: Apoyo, { bush: [edge, fill, light], terrain }: Paisaje) {
  const top = y - 130;
  // In a Sector de Ramas there is no ground: the trunk comes from below the screen.
  const height = (enRamas(level.layout, x) ? HEIGHT : alturaEn(level.layout, x)!) - top;
  sprite(level, `arbol-${level.layout.name}-${height}`, x - 44, top, 128, height, (p) => {
    p.polygon([[46, height], [54, height - 30], [54, 50], [74, 50], [74, height - 30], [82, height]], 0x4a2f1e);
    p.rect(56, 50, 16, height - 52, 0x6e4a32);
    for (let dy = 80; dy < height - 20; dy += 38) p.rect(58 + (dy % 3) * 4, dy, 4, 12, 0x4a2f1e);
    const crown = [[34, 62, 30], [94, 62, 30], [64, 40, 38]];
    for (const [cx, cy, r] of crown) p.disc(cx, cy, r + 2, edge);
    for (const [cx, cy, r] of crown) p.disc(cx, cy, r, fill);
    for (const [cx, cy, r] of crown) p.disc(cx - 8, cy - 8, r * 0.35, light);
  })
    .setDepth(-6)
    .setTint(terrain);
}

// The branch that comes out of the trunk to the right.
function rama(level: LevelScene, { x, y, width }: Apoyo, { terrain }: Colours) {
  sprite(level, `rama-${width}`, x, y, width, APOYO_HEIGHT, (p) => {
    // Thick at the trunk, thin at the tip.
    p.polygon([[0, 0], [width, 0], [width, 12], [0, 24]], 0x4a2f1e);
    p.polygon([[0, 8], [width - 2, 8], [width - 2, 10], [0, 20]], 0x8a5a36);
    grass(p, width);
  })
    .setDepth(-5)
    .setTint(terrain);
}

// A rock ledge that juts out from a crag standing on the ground.
function saliente(level: LevelScene, { x, y, width }: Apoyo, { terrain }: Colours) {
  const height = alturaEn(level.layout, x)! - y;
  sprite(level, `saliente-${width}-${height}`, x, y, width, height, (p) => {
    // Darker than the ledge, so that it reads as background.
    p.polygon([[24, 20], [width - 20, 20], [width - 34, height * 0.55], [width - 14, height], [12, height], [34, height * 0.5]], 0x3f4250);
    p.polygon([[30, 20], [width - 40, 20], [width - 48, height * 0.55], [width - 34, height], [24, height], [44, height * 0.5]], 0x565a68);
    for (let dy = 40; dy < height - 8; dy += 24) p.rect(48 + (dy % 5) * 8, dy, 26, 4, 0x3f4250);
    p.polygon([[0, 0], [width, 0], [width - 10, 24], [width * 0.6, 20], [width * 0.35, 26], [8, 22]], 0x4b5060);
    p.rect(4, 8, width - 8, 10, 0x9aa1ae);
    grass(p, width);
  })
    .setDepth(-5)
    .setTint(terrain);
}

// A ledge that comes out of the rock behind, with nothing under it.
function colgante(level: LevelScene, { x, y, width }: Apoyo, { terrain }: Colours) {
  sprite(level, `colgante-${width}`, x, y, width, 44, (p) => {
    p.polygon([[0, 0], [width, 0], [width - 12, 24], [12, 24]], 0x4b5060);
    // Its broken underside, a tooth every so often.
    const teeth = Math.round(width / 60);
    for (let i = 0; i < teeth; i++) {
      const [from, to] = [12 + (i * (width - 24)) / teeth, 12 + ((i + 1) * (width - 24)) / teeth];
      p.polygon([[from, 22], [to, 22], [from + (to - from) * (i % 2 ? 0.3 : 0.6), i % 2 ? 34 : 43]], 0x4b5060);
    }
    p.rect(4, 8, width - 8, 10, 0x9aa1ae);
    for (let dx = 30; dx < width - 20; dx += 58) p.rect(dx, 18, 22, 4, 0x3f4250);
    grass(p, width);
  })
    .setDepth(-5)
    .setTint(terrain);
}

// The same top on every apoyo, as wide as its solid.
function grass(p: Pixels, width: number) {
  p.rect(0, 0, width, 8, 0x6fbf55);
  p.rect(0, 0, width, 2, 0xc2ee9a);
  p.rect(0, 8, width, 2, 0x2f5a28);
  for (let dx = 8; dx < width - 8; dx += 14) p.rect(dx, 10, 4, 2 + (dx % 3) * 2, 0x6fbf55);
}
