import { PALETTE as FUR, PANDA_SHOW } from '../art/panda';
import { ALPHA, BACULO, BOLA, BURBUJA, BURBUJA_PARTIDA, BURBUJERO, ESTRELLA, GARRA, GORRO, LENTES, MATE, NOTA, PALETTE } from '../art/secreto';
import { animate } from '../art/texture';
import { animationKey } from '../entities/panda';
import type { Level } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { nam } from '../sounds';
import baile from '../shows/baile';
import burbujas from '../shows/burbujas';
import parkour from '../shows/parkour';
import rayo from '../shows/rayo';
import type { Show } from '../shows/show';
import { addZone } from '../zone';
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

  let end: (() => void) | undefined;
  const zone = addZone(level, x, y, 28, 32, () => {
    if (!rules.startShow()) return;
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
    const stop = SHOWS[kind](level, puppet);
    end = () => {
      stop();
      level.tweens.killTweensOf(puppet);
      puppet.destroy();
      body.enable = true;
      panda.setVisible(true);
      camera.setLerp(0.1, 0.1);
    };
  });

  level.onUpdate(() => {
    if (!end || rules.inShow) return;
    end();
    end = undefined;
  });
}
