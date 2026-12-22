import Phaser from 'phaser';
import { CLAVADO, PALETTE, PICADA, VUELA } from '../art/condor';
import { pixelText } from '../art/text';
import { animate } from '../art/texture';
import { animationKey } from '../entities/panda';
import { condorEn } from '../condor';
import { hurt } from '../damage';
import { swipeArea } from '../enemy';
import { alturaEn, HEIGHT, WIDTH } from '../level';
import { GOLPES_POR_FASE, type Pelea } from '../pelea';
import type { LevelScene } from '../scenes/LevelScene';
import { boing, bufido, pum } from '../sounds';

// The fight with the Jefe: the Arena and the marker are for any of them; the rest, for the Cóndor.
export default function jefe(level: LevelScene) {
  const { arena, width } = level.layout;
  if (!arena) return;
  animate(level, 'condor-vuela', VUELA, PALETTE, 4);
  animate(level, 'condor-picada', PICADA, PALETTE, 1);
  animate(level, 'condor-clavado', CLAVADO, PALETTE, 1);
  const { rules, panda } = level;
  const camera = level.cameras.main;
  const suelo = alturaEn(level.layout, arena.x)!;
  const walls = (x: number, width: number) => level.physics.world.setBounds(x, 0, width, HEIGHT, true, true, true, false);

  // What the fight updates each frame, once it starts.
  let update: ((delta: number) => void) | undefined;

  // The golpes left, at the top. Returns how to redraw it.
  const marker = (name: string, pelea: Pelea) => {
    const parts = [
      pixelText(level, WIDTH / 2, 22, name, 2),
      ...Array.from({ length: GOLPES_POR_FASE }, (_, i) =>
        level.add.rectangle(WIDTH / 2 + (i - (GOLPES_POR_FASE - 1) / 2) * 30, 52, 20, 20).setStrokeStyle(4, 0x1c1c22),
      ),
    ];
    for (const part of parts) part.setScrollFactor(0).setDepth(100);
    const squares = parts.slice(1) as Phaser.GameObjects.Rectangle[];
    let left = -1;
    return () => {
      if (left === pelea.golpes) return;
      if (left >= 0) level.tweens.add({ targets: squares[pelea.golpes], scale: 1.8, duration: 120, yoyo: true });
      left = pelea.golpes;
      squares.forEach((square, i) => square.setFillStyle(i < left ? 0xe8504f : 0x4a4a55));
      if (!left) level.time.delayedCall(1200, () => parts.forEach((part) => part.destroy()));
    };
  };

  const condor = (pelea: Pelea) => {
    // The one in the sky comes down.
    const lejos = level.children.getByName('condor') as Phaser.GameObjects.Image;
    lejos.setVisible(false);
    const cielo = { x: arena.x + Phaser.Math.Clamp(lejos.x + 48, 50, WIDTH - 50), y: lejos.y + 16 };
    const sprite = level.physics.add.sprite(cielo.x, cielo.y, 'condor-vuela-0').setDepth(6);
    // 56 tall from its feet up: what a Pisotón lands on.
    sprite.body.setAllowGravity(false).setSize(80, 56).setOffset(40, 32);
    // Where the picada is going to land.
    const sombra = level.add.ellipse(0, suelo, 100, 16, 0x14141a, 0.45).setStrokeStyle(3, 0xe8504f).setDepth(2).setVisible(false);

    const golpeado = () => {
      pum(level);
      sprite.setTintFill(0xffffff);
      level.time.delayedCall(120, () => sprite.clearTint());
    };
    level.physics.add.overlap(panda, sprite, () => {
      const body = panda.body as Phaser.Physics.Arcade.Body;
      // Falling, and her feet were above it a step ago.
      const resultado = pelea.contacto(body.velocity.y > 0 && body.prev.y + body.height <= sprite.body.top + 8);
      if (resultado === 'golpe') {
        boing(level);
        panda.setVelocityY(-420);
        golpeado();
      } else if (resultado === 'dano') {
        if (!rules.invulnerable) pelea.retirar();
        hurt(level);
      }
    });

    return () => {
      const { paso, t } = pelea;
      if (paso === 'vencido') {
        sombra.destroy();
        sprite.body.enable = false;
        sprite.setAlpha(1).play('condor-vuela');
        level.tweens.add({ targets: sprite, x: arena.x + WIDTH + 200, y: -100, duration: 2200, ease: 'Sine.easeIn', onComplete: () => sprite.destroy() });
        return;
      }
      const at = condorEn(paso, t, pelea, suelo, cielo);
      // It shakes before taking off.
      const sacude = paso === 'clavado' && t > 0.7 ? Math.sin(t * 150) * 3 : 0;
      sprite
        .setPosition(at.x + sacude, at.y)
        // Small while still far.
        .setScale(paso === 'entrada' ? 0.6 + 0.4 * t : 1)
        .setAlpha(pelea.tocado && Math.floor(t * 40) % 2 ? 0.4 : 1)
        .play(paso === 'picada' || paso === 'clavado' ? `condor-${paso}` : 'condor-vuela', true);
      sombra
        .setVisible(paso === 'aviso' || paso === 'picada')
        .setX(pelea.blanco)
        .setScale(paso === 'aviso' ? 0.4 + 0.6 * t : 1);
      const { x, y, width, height } = sprite.body;
      const zarpazo = rules.swiping && Phaser.Geom.Intersects.RectangleToRectangle(swipeArea(panda), new Phaser.Geom.Rectangle(x, y, width, height));
      if (zarpazo && pelea.golpear('zarpazo')) golpeado();
    };
  };

  level.onUpdate((_time, delta) => {
    if (update) return update(delta);
    if (!rules.enterArena(panda.x)) return;
    const pelea = rules.pelea!;
    // The screen stays put and there is no way back or through.
    camera.stopFollow();
    level.tweens.add({ targets: camera, scrollX: arena.x, duration: 600, ease: 'Sine.easeInOut' });
    walls(arena.x, WIDTH);
    bufido(level);
    const marca = marker('Cóndor', pelea);
    const pajaro = condor(pelea);
    let fin = false;
    update = (ms) => {
      if (fin) return;
      pelea.tick(ms, panda.x);
      marca();
      pajaro();
      // The susto: she stops short, without control.
      if (rules.susto) {
        panda.setVelocityX(0);
        panda.play(animationKey(panda.body!.blocked.down ? 'idle' : 'fall', panda.wings, true), true);
      }
      if (pelea.paso !== 'vencido') return;
      fin = true;
      walls(0, width);
      // startFollow jumps to Panda: put the camera back so that it glides.
      const { scrollX } = camera;
      camera.startFollow(panda, true, 0.1, 0.1);
      camera.scrollX = scrollX;
    };
    marca();
  });
}
