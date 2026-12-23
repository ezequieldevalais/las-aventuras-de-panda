import { PAISAJES } from '../art/paisaje';
import { pixelText } from '../art/text';
import { animationKey } from '../entities/panda';
import { HEIGHT, WIDTH } from '../level';
import { PASO_MS } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { boing, nam } from '../sounds';

const FESTEJO_MS = 1000;

// The Supervivencia on screen: the number of the Pantalla, the festejo and the view going up to the next one.
export default function supervivencia(level: LevelScene) {
  const { rules, panda } = level;
  const { pantalla } = rules;
  if (!pantalla) return;
  const camera = level.cameras.main;
  // Free to go past the screen, which is all there is.
  camera.removeBounds();

  const color = PAISAJES[level.layout.name].text;
  const title = `Pantalla ${pantalla}`;
  // Top centre, where the levels count the Atunes.
  pixelText(level, WIDTH / 2, 36, title, 2, color).setScrollFactor(0).setDepth(100);
  // Below the highest apoyo, over everything.
  const cartel = pixelText(level, WIDTH / 2, 170, title, 4, color).setScrollFactor(0).setDepth(100);

  // Coming from the one below.
  if (rules.paso) {
    camera.scrollY = HEIGHT;
    level.tweens.add({ targets: camera, scrollY: 0, duration: PASO_MS, ease: 'Sine.easeOut' });
  } else camera.scrollY = 0;

  let limpia = false;
  level.onUpdate(() => {
    if (cartel.active && !rules.quieto) cartel.destroy();
    if (!rules.limpia) return;
    panda.setVelocityX(0);
    // The festejo: she hops for joy.
    if (panda.body!.blocked.down) {
      panda.setVelocityY(-300);
      panda.play(animationKey('jump', rules.wings));
      boing(level);
    }
    if (limpia) return;
    limpia = true;
    // The Corazón she got back flies from her to its place among the others, and there she sees it.
    if (rules.recuperado) {
      const heart = level.add.image(panda.x, panda.y - 50, 'corazon-0').setScale(2).setScrollFactor(0).setDepth(101);
      const { x, y } = level.hearts[rules.hearts - 1].getCenter();
      level.tweens.add({ targets: heart, x, y, scale: 1, duration: FESTEJO_MS, ease: 'Sine.easeInOut', onComplete: () => heart.destroy() });
      nam(level);
    }
    level.time.delayedCall(FESTEJO_MS, () =>
      level.tweens.add({
        targets: camera,
        scrollY: -HEIGHT,
        duration: PASO_MS,
        ease: 'Sine.easeIn',
        onComplete: () => level.scene.restart(rules.siguiente()),
      }),
    );
  });
}
