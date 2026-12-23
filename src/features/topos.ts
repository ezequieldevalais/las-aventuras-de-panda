import { MONTICULO, PALETTE, TIEMBLA, TOPO } from '../art/topo';
import { animate } from '../art/texture';
import { addEnemy, tumble } from '../enemy';
import { alturaEn } from '../level';
import { topoPhase } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';

// Topos: the mound stays where one comes out, shakes before it does, and it is only there to hurt or be defeated while out.
export default function topos(level: LevelScene) {
  animate(level, 'topo', TOPO, PALETTE, 1);
  animate(level, 'topo-monticulo', MONTICULO, PALETTE, 1);
  // The playtest looks for this texture.
  animate(level, 'topo-tiembla', TIEMBLA, PALETTE, 12);
  let ms = 0;
  const { velocidad = 1 } = level.layout;
  // Not while the Enemigos of a Pantalla wait.
  level.onUpdate((_time, delta) => {
    if (!level.rules.quieto) ms += delta;
  });

  for (const x of level.layout.topos) {
    const y = alturaEn(level.layout, x)!;
    // In front of the Topo, which comes out from behind it.
    const mound = level.add.sprite(x, y - 10, 'topo-monticulo-0').setDepth(6);
    const topo = level.physics.add.sprite(x, y - 18, 'topo-0').setDepth(5);
    topo.body.setAllowGravity(false).setSize(24, 28).setOffset(6, 2);
    topo.disableBody(true, true);
    let defeated = false;
    let was = topoPhase(0, velocidad);

    addEnemy(level, topo, () => {
      defeated = true;
      mound.play('topo-monticulo');
      tumble(level, topo);
    });

    level.onUpdate(() => {
      const now = topoPhase(ms, velocidad);
      if (defeated || now === was) return;
      was = now;
      mound.play(now === 'aviso' ? 'topo-tiembla' : 'topo-monticulo');
      if (now === 'afuera') topo.enableBody(true, x, y - 18, true, true);
      else topo.disableBody(true, true);
    });
  }
}
