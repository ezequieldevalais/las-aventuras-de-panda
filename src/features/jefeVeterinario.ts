// The Veterinario on screen.
import Phaser from 'phaser';
import { AL_CIELO, ARRIBA, CAMINA, CARGA, JERINGA, PALETTE, TRABADO, VACUNA, VENCIDO } from '../art/veterinario';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { alturaEn, HEIGHT, WIDTH } from '../level';
import { sentido, type Pelea } from '../pelea';
import type { LevelScene } from '../scenes/LevelScene';
import { boing, pum, trueno } from '../sounds';
import { alCielo, aparecio, caidaEn, lluvia, relampago, truenos, Vacuna, VACUNAS, veterinarioEn } from '../veterinario';
import { alcanza, flechaRoja, golpeado, pisando, rebotar } from './jefeComun';

// The animation of each paso; walking in the rest.
const POSES: Record<string, string> = {
  entrada: 'quieto', aviso: 'arriba', embestida: 'carga', trabado: 'trabado', apunta: 'jeringa', tirada: 'camina', guarda: 'camina',
};
// How fast he gets to where he has to be when an attack was cut short.
const APURO = 900;
const TIRADA_MS = VACUNAS.ataque.find(([paso]) => paso === 'tirada')![1];
// In the cierre, from 0 to 1: he staggers until the first, and is on the ground at the second.
const [TAMBALEA, CAIDO] = [0.3, 0.5];

// Returns how to draw it each frame.
export default function veterinario(level: LevelScene, pelea: Pelea) {
  animate(level, 'vet-camina', CAMINA, PALETTE, 6);
  animate(level, 'vet-quieto', [CAMINA[0]], PALETTE, 1);
  animate(level, 'vet-arriba', ARRIBA, PALETTE, 1);
  animate(level, 'vet-carga', CARGA, PALETTE, 10);
  animate(level, 'vet-trabado', TRABADO, PALETTE, 1);
  animate(level, 'vet-jeringa', JERINGA, PALETTE, 1);
  animate(level, 'vet-cielo', AL_CIELO, PALETTE, 1);
  animate(level, 'vet-vencido', VENCIDO, PALETTE, 1);
  animate(level, 'vacuna', VACUNA, PALETTE, 1);
  const { rules, panda } = level;
  const arena = level.layout.arena!;
  const suelo = alturaEn(level.layout, arena.x)!;
  const sprite = level.physics.add.sprite(veterinarioEn('entrada', 0, 0, arena.x), suelo - 60, 'vet-camina-0').setDepth(6).setVisible(false);
  // The man and the red, from 92 over the path down: what Panda jumps over.
  sprite.body.setAllowGravity(false).setSize(80, 92).setOffset(12, 28);
  const relampagueo = level.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0xdfe8ff).setScrollFactor(0).setDepth(101).setAlpha(0);
  let sonados = 0;
  // Which way the embestida is coming.
  const flecha = flechaRoja(level, suelo - 140);
  let vacuna: { regla: Vacuna; image: Phaser.GameObjects.Image } | undefined;
  // The three to the sky, each with its warning on the ground.
  let gotas: { image: Phaser.GameObjects.Image; aviso: Phaser.GameObjects.Shape[] }[] = [];
  // The turno whose vacuna was already thrown.
  let tirada = -1;
  // In the cierre, which way he falls: onto his back.
  let cae: -1 | 1 | undefined;

  const tirar = () => {
    vacuna?.image.destroy();
    vacuna = undefined;
    for (const { image, aviso } of gotas) for (const parte of [image, ...aviso]) parte.destroy();
    gotas = [];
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

  // Whether it reaches Panda, and it hurts.
  const pincha = (caja: Phaser.Geom.Rectangle) => {
    const { x, y, width, height } = panda.body as Phaser.Physics.Arcade.Body;
    return !rules.invulnerable && Phaser.Geom.Intersects.RectangleToRectangle(new Phaser.Geom.Rectangle(x, y, width, height), caja);
  };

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
    } else if (pincha(caja)) {
      tirar();
      pelea.retirar();
      hurt(level);
    }
  };

  const alzar = () => {
    gotas = lluvia(panda.x, arena.x).map((x) => ({
      image: level.add.image(x, 0, 'vacuna-0').setDepth(7),
      // The point, and a strip over it: on touch the buttons cover part of the ground.
      aviso: [
        level.add.ellipse(x, suelo, 56, 14, 0x14141a, 0.45).setStrokeStyle(3, 0xe8504f).setDepth(2),
        level.add.rectangle(x, suelo / 2, 28, suelo, 0xe8504f, 0.25).setDepth(2),
      ],
    }));
  };

  // `ms`: since he threw them.
  const llover = (ms: number) => {
    gotas.forEach(({ image, aviso }, i) => {
      const { paso, t } = caidaEn(i, ms);
      const [punto, franja] = aviso;
      punto.setVisible(paso === 'aviso' || paso === 'cae').setScale(paso === 'aviso' ? 0.4 + 0.6 * t : 1);
      franja.setVisible(punto.visible && Math.floor(ms / 120) % 2 === 0);
      if (paso === 'sube') image.setAngle(90).setPosition(sprite.x - 32 + (i - 1) * 18, Phaser.Math.Linear(suelo - 130, -40, t));
      else image.setAngle(-90).setPosition(punto.x, paso === 'aviso' ? -40 : paso === 'cae' ? Phaser.Math.Linear(-40, suelo - 12, t) : suelo - 12);
      // Stuck in the ground it fades, and no longer hurts.
      if (paso === 'clavada' || paso === 'fin') image.setAlpha(1 - t);
      if (paso !== 'cae' || !image.visible || !pincha(image.getBounds())) return;
      image.setVisible(false);
      hurt(level);
    });
    if (gotas.every((_, i) => caidaEn(i, ms).paso === 'fin')) pelea.retirar();
  };

  // He staggers, falls on his back and stays there.
  const caer = (t: number) => {
    if (!cae) {
      cae = sprite.flipX ? -1 : 1;
      tirar();
      flecha.destroy();
      relampagueo.destroy();
      sprite.body.enable = false;
      sprite.setVisible(true).setAlpha(1).stop().setTexture('vet-vencido-0').setData('x', sprite.x);
    }
    const angulo = 90 * Phaser.Math.Clamp((t - TAMBALEA) / (CAIDO - TAMBALEA), 0, 1) ** 2;
    const rad = Phaser.Math.DegToRad(angulo);
    sprite
      .setAngle(cae * angulo)
      // His heels stay on the path: from his middle there are 60 to his feet and 36 to his back.
      .setPosition(sprite.getData('x') + (t < TAMBALEA ? Math.sin(t * 80) * 4 : 0), suelo - 60 * Math.cos(rad) - 36 * Math.sin(rad));
    if (t < CAIDO || sprite.texture.key === 'vet-vencido-1') return;
    sprite.setTexture('vet-vencido-1');
    pum(level);
  };

  return (ms: number) => {
    const { paso, turno } = pelea;
    if (paso === 'cierre' || paso === 'vencido') return caer(paso === 'cierre' ? pelea.t : 1);
    if (paso === 'entrada') {
      if (truenos(pelea.t) > sonados) {
        sonados++;
        trueno(level);
      }
      sprite.setVisible(aparecio(pelea.t));
    } else sprite.setVisible(true);
    relampagueo.setAlpha(paso === 'entrada' ? relampago(pelea.t) : 0);
    const x = veterinarioEn(paso, pelea.t, turno, arena.x);
    const avance = (APURO * ms) / 1000;
    sprite.x += Phaser.Math.Clamp(x - sprite.x, -avance, avance);
    const cielo = pelea.fase === 1 && alCielo(turno);
    // He faces the way he charges; with the vacunas, to the left.
    const hacia = pelea.fase || paso === 'entrada' ? -1 : sentido(turno);
    sprite
      .setFlipX(hacia > 0)
      .setAlpha(pelea.tocado && Math.floor(level.time.now / 60) % 2 ? 0.4 : 1)
      .play(`vet-${cielo && paso === 'apunta' ? 'cielo' : POSES[paso] ?? 'camina'}`, true);
    // To the left until scaled or turned: to the sky, it points up.
    flecha
      .setVisible((paso === 'aviso' || paso === 'apunta') && Math.floor(level.time.now / 120) % 2 === 0)
      .setX(sprite.x + hacia * 90)
      .setAngle(cielo && paso === 'apunta' ? 90 : 0)
      .setScale(-hacia, 1);

    if (paso === 'tirada' && tirada !== turno) {
      tirada = turno;
      if (cielo) alzar();
      else {
        const regla = new Vacuna(arena.x);
        // At the height of a standing Panda's Golpe de gatito.
        vacuna = { regla, image: level.add.image(regla.x, suelo - 30, 'vacuna-0').setDepth(7) };
      }
    } else if (paso !== 'tirada') {
      tirada = -1;
      tirar();
    }
    if (vacuna) volar(ms);
    if (gotas.length) llover(pelea.t * TIRADA_MS);
    if (alcanza(level, sprite.body) && pelea.golpear('zarpazo')) golpeado(level, sprite);
  };
}
