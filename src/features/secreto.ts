import { PALETTE as FUR, PANDA_SHOW } from '../art/panda';
import { ALPHA, BACULO, BOLA, BURBUJA, BURBUJA_PARTIDA, BURBUJERO, ESTRELLA, GARRA, GORRO, LENTES, MATE, NOTA, PALETTE } from '../art/secreto';
import { animate } from '../art/texture';
import { animationKey } from '../entities/panda';
import { HEIGHT, SPEED, VISTA_ARRIBA, type Level } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { nam } from '../sounds';
import baile from '../shows/baile';
import burbujas from '../shows/burbujas';
import parkour from '../shows/parkour';
import rayo from '../shows/rayo';
import type { Show } from '../shows/show';
import { addZone } from '../zone';
import { pisoDelShow } from '../shows/stage';
import { hush } from './music';

const SHOWS: Record<NonNullable<Level['secreto']>['kind'], Show> = { lentes: baile, mate: parkour, baculo: rayo, burbujero: burbujas };
const ART = { lentes: [LENTES], mate: [MATE], baculo: [BACULO], gorro: [GORRO], estrella: [ESTRELLA], nota: [NOTA], bola: BOLA, burbujero: [BURBUJERO], burbuja: [BURBUJA], 'burbuja-partida': BURBUJA_PARTIDA, garra: [GARRA] };

// The level's Secreto and the Show it gives. The rules say when it ends; this only animates.
export default function secreto(level: LevelScene) {
  const { rules, panda, layout } = level;
  if (!layout.secreto || rules.secretoUsed) return;
  const { x, y, kind } = layout.secreto;
  for (const [name, frames] of Object.entries(ART)) animate(level, name, frames, PALETTE, 6, -1, ALPHA);
  for (const [name, { frames, rate }] of Object.entries(PANDA_SHOW)) animate(level, name, frames, FUR, rate);
  // A pulsing glow, to be seen when passing near.
  const glow = level.add.circle(x, y, 22, 0xffe46b, 0.35).setDepth(2);
  const item = level.add.image(x, y - 3, `${kind}-0`).setDepth(2);
  level.tweens.add({ targets: glow, scale: 0.6, alpha: 0.15, duration: 600, yoyo: true, repeat: -1 });
  level.tweens.add({ targets: item, y: y + 3, duration: 700, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });

  // The modo Secretos: Panda hangs on the Secreto, and the camera stays on the floor where its Show will be, which may
  // be far below (or, the Burbujero's, far above the start).
  if (rules.modoSecretos) {
    const body = panda.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.reset(x, y);
    level.cameras.main.centerOn(x, pisoDelShow(layout).y - VISTA_ARRIBA + HEIGHT / 2);
  }

  let end: (() => void) | undefined;
  const zone = addZone(level, x, y, 28, 32, () => {
    // In the modo Secretos the Show starts only once she is in its place.
    if (!rules.modoSecretos && !rules.startShow()) return;
    const body = panda.body as Phaser.Physics.Arcade.Body;
    const camera = level.cameras.main;
    nam(level);
    hush();
    for (const part of [glow, item, zone]) part.destroy();
    // Frozen as she is: no body, so nothing pushes or touches her, and she goes on from here with the same speed.
    body.enable = false;
    panda.setVisible(false);
    camera.setLerp(0, 0);
    const puppet = level.add.sprite(panda.x, panda.y, animationKey('idle', rules.wings) + '-0').setDepth(10);
    const dar = () => {
      const stop = SHOWS[kind](level, puppet);
      end = () => {
        stop();
        level.tweens.killTweensOf(puppet);
        puppet.destroy();
        body.enable = true;
        panda.setVisible(true);
        camera.setLerp(0.1, 0.1);
      };
    };
    if (!rules.modoSecretos) return dar();
    // First to the middle of the floor, and only there the Show.
    const piso = pisoDelShow(layout);
    const [toX, toY] = [piso.x, piso.y - 32];
    puppet.setFlipX(toX < puppet.x).play(animationKey(toY > puppet.y ? 'fall' : 'walk', false));
    level.tweens.add({
      targets: puppet,
      x: toX,
      y: toY,
      delay: 300,
      // At a walk, and no less than a moment to see her get there.
      duration: Math.max(400, (Math.hypot(toX - puppet.x, toY - puppet.y) / SPEED) * 1000),
      onComplete: () => {
        rules.startShow();
        dar();
      },
    });
  });

  level.onUpdate(() => {
    if (rules.mirado) return void level.scene.start('secretos');
    if (!end || rules.inShow) return;
    end();
    end = undefined;
  });
}
