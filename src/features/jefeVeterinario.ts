// The Veterinario on screen.
import Phaser from 'phaser';
import { ARRIBA, CAMINA, CARGA, JERINGA, PALETTE, TRABADO, VACUNA } from '../art/veterinario';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { alturaEn, WIDTH } from '../level';
import { sentido, type Pelea } from '../pelea';
import type { LevelScene } from '../scenes/LevelScene';
import { boing } from '../sounds';
import { Vacuna, veterinarioEn } from '../veterinario';
import { alcanza, flechaRoja, golpeado, pisando, rebotar } from './jefeComun';

// The animation of each paso; walking in the rest.
const POSES: Record<string, string> = {
  aviso: 'arriba', embestida: 'carga', trabado: 'trabado', apunta: 'jeringa', tirada: 'camina', guarda: 'camina',
};
// How fast he gets to where he has to be when an attack was cut short.
const APURO = 900;

// Returns how to draw it each frame.
export default function veterinario(level: LevelScene, pelea: Pelea) {
  animate(level, 'vet-camina', CAMINA, PALETTE, 6);
  animate(level, 'vet-arriba', ARRIBA, PALETTE, 1);
  animate(level, 'vet-carga', CARGA, PALETTE, 10);
  animate(level, 'vet-trabado', TRABADO, PALETTE, 1);
  animate(level, 'vet-jeringa', JERINGA, PALETTE, 1);
  animate(level, 'vacuna', VACUNA, PALETTE, 1);
  const { rules, panda } = level;
  const arena = level.layout.arena!;
  const suelo = alturaEn(level.layout, arena.x)!;
  const sprite = level.physics.add.sprite(veterinarioEn('entrada', 0, 0, arena.x), suelo - 56, 'vet-camina-0').setDepth(6);
  // The man and the red, from 92 over the path down: what Panda jumps over.
  sprite.body.setAllowGravity(false).setSize(80, 92).setOffset(12, 20);
  // Which way the embestida is coming.
  const flecha = flechaRoja(level, suelo - 140);
  let vacuna: { regla: Vacuna; image: Phaser.GameObjects.Image } | undefined;
  // The turno whose vacuna was already thrown.
  let tirada = -1;
  // Where he leaves from in the cierre.
  let salida: number | undefined;

  const tirar = () => {
    vacuna?.image.destroy();
    vacuna = undefined;
  };
  level.physics.add.overlap(panda, sprite, () => {
    const resultado = pelea.contacto(pisando(level, sprite));
    if (resultado === 'golpe') {
      rebotar(level);
      golpeado(level, sprite);
    } else if (resultado === 'dano') {
      // The red got her: it does not get stuck.
      if (pelea.paso === 'embestida' && !rules.invulnerable) pelea.retirar();
      hurt(level);
    }
  });

  const volar = (ms: number) => {
    const { regla, image } = vacuna!;
    regla.tick(ms);
    image.setX(regla.x).setFlipX(regla.devuelta);
    const caja = image.getBounds();
    if (regla.llego) {
      if (pelea.golpear('vacuna')) golpeado(level, sprite);
      tirar();
    } else if (regla.devuelta) return;
    // Too close to him it cannot be sent back, swipe or not: it hits her.
    else if (alcanza(level, caja) && regla.devolver()) {
      boing(level);
    } else if (!rules.invulnerable) {
      const { x, y, width, height } = panda.body as Phaser.Physics.Arcade.Body;
      if (!Phaser.Geom.Intersects.RectangleToRectangle(new Phaser.Geom.Rectangle(x, y, width, height), caja)) return;
      tirar();
      pelea.retirar();
      hurt(level);
    }
  };

  return (ms: number) => {
    const { paso, turno } = pelea;
    if (paso === 'vencido') return sprite.destroy();
    if (paso === 'cierre') {
      if (salida === undefined) {
        salida = sprite.x;
        tirar();
        flecha.destroy();
        sprite.setAlpha(1).setFlipX(true).play('vet-camina');
      }
      sprite.setX(Phaser.Math.Linear(salida, arena.x + WIDTH + 150, pelea.t));
      return;
    }
    const x = veterinarioEn(paso, pelea.t, turno, arena.x);
    const avance = (APURO * ms) / 1000;
    sprite.x += Phaser.Math.Clamp(x - sprite.x, -avance, avance);
    // He faces the way he charges; with the vacunas, to the left.
    const hacia = pelea.fase || paso === 'entrada' ? -1 : sentido(turno);
    sprite
      .setFlipX(hacia > 0)
      .setAlpha(pelea.tocado && Math.floor(level.time.now / 60) % 2 ? 0.4 : 1)
      .play(`vet-${POSES[paso] ?? 'camina'}`, true);
    flecha
      .setVisible((paso === 'aviso' || paso === 'apunta') && Math.floor(level.time.now / 120) % 2 === 0)
      .setX(sprite.x + hacia * 90)
      .setScale(-hacia, 1);

    if (paso === 'tirada' && tirada !== turno) {
      tirada = turno;
      const regla = new Vacuna(arena.x);
      // At the height of a standing Panda's Golpe de gatito.
      vacuna = { regla, image: level.add.image(regla.x, suelo - 30, 'vacuna-0').setDepth(7) };
    } else if (paso !== 'tirada') {
      tirada = -1;
      tirar();
    }
    if (vacuna) volar(ms);
    if (alcanza(level, sprite.body) && pelea.golpear('zarpazo')) golpeado(level, sprite);
  };
}
