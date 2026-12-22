// Pixel text: a 5-wide font drawn in code, 2x2 pixels like the rest of the art.
import type Phaser from 'phaser';
import { FONT } from './font';
import { animate } from './texture';

const ROWS = 9;
const GAP = 3; // empty rows between lines

// Lines of 6-wide cells, each line centred on the widest.
function textGrid(text: string) {
  const lines = text.split('\n');
  const width = Math.max(...lines.map((line) => line.length)) * 6 - 1;
  return lines.flatMap((line, l) =>
    Array.from({ length: ROWS + (l < lines.length - 1 ? GAP : 0) }, (_, y) => {
      const row = [...line].map((c) => (FONT[c] ?? FONT['?']).split(' ')[y] || '.....').join('.');
      const left = Math.floor((width - row.length) / 2);
      return ('.'.repeat(left) + row).padEnd(width, '.');
    }),
  );
}

// An image of `text` centred on x, y. `scale` multiplies the 2x2 pixels.
export function pixelText(scene: Phaser.Scene, x: number, y: number, text: string, scale = 1, color = 0xffffff) {
  const name = `text:${color}:${text}`;
  if (!scene.textures.exists(`${name}-0`)) animate(scene, name, [textGrid(text)], { '#': color }, 1);
  return scene.add.image(x, y, `${name}-0`).setScale(scale);
}
