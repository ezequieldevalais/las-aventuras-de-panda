import { PAISAJES } from '../art/paisaje';
import { pixelText } from '../art/text';
import { formatTiempo } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// The Tiempo on screen, right of the Corazones: clear of the touch buttons.
export default function tiempo(level: LevelScene) {
  const color = PAISAJES[level.layout.name].text;
  let shown = '';
  let glyphs: Phaser.GameObjects.Image[] = [];
  level.onUpdate(() => {
    const text = formatTiempo(level.rules.tiempoMs);
    if (text === shown) return;
    shown = text;
    for (const glyph of glyphs) glyph.destroy();
    // One image per character: pixelText keeps a texture per text, and this one changes ten times a second.
    glyphs = [...text].map((c, i) =>
      pixelText(level, 128 + i * 24, 36, c, 2, color).setOrigin(0, 0.5).setScrollFactor(0).setDepth(100),
    );
  });
}
