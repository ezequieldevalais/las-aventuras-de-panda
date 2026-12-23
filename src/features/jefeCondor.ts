// The Cóndor on screen: what jefe.ts needs from each Jefe is its name and a function that builds it.
import Phaser from 'phaser';
import { CLAVADO, PALETTE, PASEA, PICADA, VUELA } from '../art/condor';
import { animate } from '../art/texture';
import { condorEn, VUELO_Y } from '../condor';
import { hurt } from '../damage';
import { alturaEn, WIDTH } from '../level';
import { sentido, type Pelea } from '../pelea';
import type { LevelScene } from '../scenes/LevelScene';
import { alcanza, flechaRoja, golpeado, pisando, rebotar } from './jefeComun';

// Returns how to draw it each frame.
export default function condor(level: LevelScene, pelea: Pelea) {
  animate(level, 'condor-vuela', VUELA, PALETTE, 4);
  animate(level, 'condor-pasea', PASEA, PALETTE, 4);
  animate(level, 'condor-picada', PICADA, PALETTE, 1);
  animate(level, 'condor-clavado', CLAVADO, PALETTE, 1);
  const { rules, panda } = level;
  const arena = level.layout.arena!;
  const suelo = alturaEn(level.layout, arena.x)!;
  // The one in the sky comes down.
  const lejos = level.children.getByName('condor') as Phaser.GameObjects.Image;
  lejos.setVisible(false);
  const cielo = { x: arena.x + Phaser.Math.Clamp(lejos.x + 48, 50, WIDTH - 50), y: lejos.y + 16 };
  const sprite = level.physics.add.sprite(cielo.x, cielo.y, 'condor-vuela-0').setDepth(6);
  // 56 tall from its feet up: what a Pisotón lands on.
  sprite.body.setAllowGravity(false).setSize(80, 56).setOffset(40, 32);
  // Where the picada is going to land.
  const sombra = level.add.ellipse(0, suelo, 100, 16, 0x14141a, 0.45).setStrokeStyle(3, 0xe8504f).setDepth(2).setVisible(false);
  // Fase 2: the height it is going to fly across at, and from which side.
  const franja = level.add.rectangle(arena.x + WIDTH / 2, VUELO_Y + 16, WIDTH, 56, 0xe8504f, 0.25).setDepth(2).setVisible(false);
  const flecha = flechaRoja(level, franja.y);

  level.physics.add.overlap(panda, sprite, () => {
    const resultado = pelea.contacto(pisando(level, sprite));
    if (resultado === 'golpe') {
      rebotar(level);
      golpeado(level, sprite);
    } else if (resultado === 'dano') {
      if (!rules.invulnerable) pelea.retirar();
      hurt(level);
    }
  });

  const camera = level.cameras.main;
  // Where it leaves from in the cierre.
  let vencidoEn: { x: number; y: number } | undefined;
  return () => {
    const { paso, t } = pelea;
    if (paso === 'vencido') return [sprite, sombra, franja, flecha].forEach((cosa) => cosa.destroy());
    if (paso === 'cierre') vencidoEn ??= { x: sprite.x, y: sprite.y };
    const at = condorEn(paso, t, pelea, suelo, vencidoEn ?? cielo);
    if (paso === 'presentacion') {
      // Fixed to the screen, like the one in the sky, while the camera settles on the Arena.
      at.x += camera.scrollX - arena.x;
      at.y += camera.scrollY;
    }
    // Looking where it goes.
    const pasea = paso === 'presentacion' || paso === 'cierre';
    if (pasea && at.x !== sprite.x) sprite.setFlipX(at.x < sprite.x);
    // It shakes before taking off, and with rage before the Fase 2.
    const sacude = (paso === 'clavado' && t > 0.7) || (paso === 'cambio' && t < 0.4) ? Math.sin(t * 150) * 3 : 0;
    sprite
      .setPosition(at.x + sacude, at.y)
      // Small while still far.
      .setScale(paso === 'presentacion' ? 0.6 + 0.4 * t : 1)
      .setAlpha(pelea.tocado && !vencidoEn && Math.floor(t * 40) % 2 ? 0.4 : 1)
      .play(paso === 'picada' || paso === 'clavado' ? `condor-${paso}` : pasea ? 'condor-pasea' : 'condor-vuela', true);
    sombra
      .setVisible(paso === 'aviso' || paso === 'picada')
      .setX(pelea.blanco)
      .setScale(paso === 'aviso' ? 0.4 + 0.6 * t : 1);
    const parpadea = paso === 'acecho' && Math.floor(t * 8) % 2 === 0;
    const hacia = sentido(pelea.turno);
    franja.setVisible(parpadea);
    flecha
      .setVisible(parpadea)
      .setX(arena.x + (hacia < 0 ? WIDTH - 40 : 40))
      .setScale(-hacia, 1);
    if (alcanza(level, sprite.body) && pelea.golpear('zarpazo')) golpeado(level, sprite);
  };
}
