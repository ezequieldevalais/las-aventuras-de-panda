import type Phaser from 'phaser';
import { pixelText } from '../art/text';
import { animationKey } from '../entities/panda';
import { WIDTH } from '../level';
import { CAMBIO_MS, GOLPES_POR_FASE, type Pelea } from '../pelea';
import type { LevelScene } from '../scenes/LevelScene';
import { bufido } from '../sounds';
import { isTouch } from '../touch';
import condor from './jefeCondor';
import mochilero from './jefeMochilero';
import perro from './jefePerro';
import veterinario from './jefeVeterinario';

// Each Jefe: its name on the marker, and what builds it on screen.
const JEFES = {
  condor: { nombre: 'Cóndor', crear: condor },
  mochilero: { nombre: 'Mochilero', crear: mochilero },
  veterinario: { nombre: 'Veterinario', crear: veterinario },
  perro: { nombre: 'Perro', crear: perro },
};

// The fight with the Jefe, what all of them share: the Arena and the marker.
export default function jefe(level: LevelScene) {
  const { arena, width } = level.layout;
  if (!arena) return;
  const { rules, panda } = level;
  const camera = level.cameras.main;

  // What the fight updates each frame, once it starts.
  let update: ((delta: number) => void) | undefined;

  // The golpes left, at the top. Returns how to redraw it.
  const marker = (name: string, pelea: Pelea) => {
    // On touch the Atún counter is at the top centre: under it.
    const top = isTouch ? 66 : 22;
    const parts = [
      pixelText(level, WIDTH / 2, top, name, 2),
      ...Array.from({ length: GOLPES_POR_FASE }, (_, i) =>
        level.add.rectangle(WIDTH / 2 + (i - (GOLPES_POR_FASE - 1) / 2) * 30, top + 30, 20, 20).setStrokeStyle(4, 0x1c1c22),
      ),
    ];
    for (const part of parts) part.setScrollFactor(0).setDepth(100);
    const squares = parts.slice(1) as Phaser.GameObjects.Rectangle[];
    let left = -1;
    let fase = pelea.fase;
    return () => {
      if (left === pelea.golpes) return;
      // A new Fase: all of them come back, with its name in the middle of the screen.
      const nueva = fase !== pelea.fase;
      fase = pelea.fase;
      if (nueva) {
        const cartel = pixelText(level, WIDTH / 2, 150, `Fase ${fase + 1}`, 5).setScrollFactor(0).setDepth(100);
        level.tweens.add({ targets: cartel, alpha: 0.2, duration: CAMBIO_MS / 10, yoyo: true, repeat: -1 });
        level.time.delayedCall(CAMBIO_MS, () => cartel.destroy());
        bufido(level);
      }
      const targets = nueva ? squares : left >= 0 && squares[pelea.golpes];
      if (targets) level.tweens.add({ targets, scale: 1.8, duration: 120, yoyo: true });
      left = pelea.golpes;
      squares.forEach((square, i) => square.setFillStyle(i < left ? 0xe8504f : 0x4a4a55));
      if (!left) level.time.delayedCall(1200, () => parts.forEach((part) => part.destroy()));
    };
  };

  level.onUpdate((_time, delta) => {
    if (update) return update(delta);
    if (!rules.enterArena(panda.x)) return;
    const pelea = rules.pelea!;
    // The screen stays put, at the bottom of the level even if she comes flying, and there is no way back or through.
    camera.stopFollow();
    level.tweens.add({ targets: camera, scrollX: arena.x, scrollY: 0, duration: 600, ease: 'Sine.easeInOut' });
    // Nor over the top of the screen: a level may go higher up than it.
    level.setWalls(arena.x, WIDTH, 0);
    bufido(level);
    const { nombre, crear } = JEFES[arena.jefe];
    const marca = marker(nombre, pelea);
    const dibujar = crear(level, pelea);
    let fin = false;
    update = (ms) => {
      if (fin) return;
      pelea.tick(ms, panda.x);
      // Taken before drawing: a golpe landed while drawing ends the fight on the next frame, once it was drawn beaten.
      const vencido = pelea.paso === 'vencido';
      marca();
      dibujar(ms);
      // The susto: she stops short, without control.
      if (rules.susto) {
        panda.setVelocityX(0);
        panda.play(animationKey(panda.body!.blocked.down ? 'idle' : 'fall', panda.wings, true), true);
      }
      if (!vencido) return;
      fin = true;
      level.setWalls(0, width);
      // Following jumps to Panda: put the camera back so that it glides.
      const { scrollX, scrollY } = camera;
      level.followPanda();
      camera.setScroll(scrollX, scrollY);
    };
    marca();
  });
}
