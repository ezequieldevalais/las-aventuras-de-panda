import { PAISAJES } from '../art/paisaje';
import { APOYO_HEIGHT } from '../level';
import { RamaFloja } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { sprite } from './forest';

// Ramas flojas: dry, without grass; they shake under Panda, fall and come back.
export default function flojas(level: LevelScene) {
  const { panda } = level;
  const { terrain } = PAISAJES[level.layout.name];

  const ramas = level.layout.platforms
    .filter((p) => p.floja)
    .map((apoyo) => {
      const { x, y, width } = apoyo;
      const image = sprite(level, `floja-${width}`, x, y, width, APOYO_HEIGHT, (p) => {
        // Bleached wood, thick at the trunk, cracked, with bare twigs underneath.
        p.polygon([[0, 0], [width, 0], [width, 8], [0, 20]], 0x8c7b68);
        p.rect(0, 0, width, 3, 0xd8c7a8);
        for (let dx = 24; dx < width - 12; dx += 34) p.polygon([[dx, 0], [dx + 4, 0], [dx - 2, 8], [dx + 2, 14], [dx - 6, 8]], 0x3d2f24);
        for (let dx = 40; dx < width - 12; dx += 52) p.polygon([[dx, 10], [dx + 4, 10], [dx + 12, 23], [dx + 9, 23]], 0x8c7b68);
      })
        .setDepth(-5)
        .setTint(terrain);
      return { apoyo, image, body: level.addApoyo(apoyo), rule: new RamaFloja() };
    });

  let ms = 0;
  level.onUpdate((_time, delta) => {
    ms += delta;
    const feet = panda.body as Phaser.Physics.Arcade.Body;
    for (const { apoyo, image, body, rule } of ramas) {
      const { x, y, width } = apoyo;
      if (feet.blocked.down && Math.abs(feet.bottom - y) < 2 && feet.right > x && feet.left < x + width) rule.step();
      rule.tick(delta);
      const { phase } = rule;
      body.enable = phase !== 'caida';
      if (phase === 'caida') {
        image.y += delta * 0.5;
        image.setAlpha(Math.max(0, image.alpha - delta / 400));
      } else image.setPosition(x + (phase === 'tiembla' ? (Math.floor(ms / 50) % 2 ? 2 : -2) : 0), y).setAlpha(1);
    }
  });

  level.onRespawn(() => {
    for (const { image, body, apoyo, rule } of ramas) {
      rule.reset();
      body.enable = true;
      image.setPosition(apoyo.x, apoyo.y).setAlpha(1);
    }
  });
}
