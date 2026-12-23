import Phaser from 'phaser';

// Turns pixel grids ('.' is transparent) into textures `name-0..n` and a looping
// animation `name`, each grid pixel 2x2 in game. `alpha` has the colours that are see-through.
export function animate(scene: Phaser.Scene, name: string, frames: string[][], palette: Record<string, number>, frameRate: number, repeat = -1, alpha: Record<string, number> = {}) {
  // Textures and animations outlive restarts.
  if (scene.anims.exists(name)) return;
  const g = scene.make.graphics({}, false);
  frames.forEach((grid, i) => {
    g.clear();
    grid.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c !== '.') g.fillStyle(palette[c], alpha[c]).fillRect(x * 2, y * 2, 2, 2);
      }),
    );
    g.generateTexture(`${name}-${i}`, grid[0].length * 2, grid.length * 2);
    scene.textures.get(`${name}-${i}`).setFilter(Phaser.Textures.FilterMode.NEAREST);
  });
  scene.anims.create({ key: name, frames: frames.map((_, i) => ({ key: `${name}-${i}` })), frameRate, repeat });
  g.destroy();
}
