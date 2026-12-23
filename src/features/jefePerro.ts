// The Perro on screen.
import Phaser from 'phaser';
import { AGACHADO, CORRE, JADEA, LADRA, MAREADO, ONDA, PALETTE, TOMA } from '../art/perro';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { alturaEn, WIDTH } from '../level';
import { sentido, type Pelea } from '../pelea';
import { Onda, perroEn } from '../perro';
import type { LevelScene } from '../scenes/LevelScene';
import { grunido, ladrido, pum } from '../sounds';
import { alcanza, flechaRoja, golpeado, pisando, rebotar } from './jefeComun';

// The animation of each paso; running in the rest.
const POSES: Record<string, string> = {
  aviso: 'agachado', mareado: 'mareado', toma: 'toma', ladrido: 'ladra', jadea: 'jadea', repone: 'toma',
};
// How fast he gets to where he has to be when an attack was cut short.
const APURO = 900;

// Returns how to draw it each frame.
export default function perro(level: LevelScene, pelea: Pelea) {
  animate(level, 'perro-corre', CORRE, PALETTE, 10);
  animate(level, 'perro-agachado', AGACHADO, PALETTE, 1);
  animate(level, 'perro-mareado', MAREADO, PALETTE, 6);
  animate(level, 'perro-toma', TOMA, PALETTE, 1);
  animate(level, 'perro-ladra', LADRA, PALETTE, 1);
  animate(level, 'perro-jadea', JADEA, PALETTE, 6);
  animate(level, 'onda', ONDA, PALETTE, 8);
  const { rules, panda } = level;
  const arena = level.layout.arena!;
  const suelo = alturaEn(level.layout, arena.x)!;
  const sprite = level.physics.add.sprite(perroEn('entrada', 0, 0, arena.x), suelo - 36, 'perro-corre-0').setDepth(6);
  // Lower than he looks: what Panda jumps over.
  sprite.body.setAllowGravity(false).setSize(72, 52).setOffset(12, 20);
  // Which way the embestida or the onda is coming.
  const flecha = flechaRoja(level, suelo - 100);
  let ondas: { regla: Onda; image: Phaser.GameObjects.Sprite }[] = [];
  let antes = '';

  level.physics.add.overlap(panda, sprite, () => {
    const resultado = pelea.contacto(pisando(level, sprite));
    if (resultado === 'golpe') {
      rebotar(level);
      golpeado(level, sprite);
    } else if (resultado === 'dano') {
      // He ran into her, even if it does not hurt her: he does not crash. The barks go on.
      if (pelea.paso === 'embestida') pelea.retirar();
      hurt(level);
    }
  });

  const rodar = (ms: number) => {
    ondas = ondas.filter(({ regla, image }) => {
      regla.tick(ms);
      image.setX(regla.x);
      const { x, y, width, height } = panda.body as Phaser.Physics.Arcade.Body;
      const toca =
        !rules.invulnerable &&
        Phaser.Geom.Intersects.RectangleToRectangle(new Phaser.Geom.Rectangle(x, y, width, height), image.getBounds());
      if (toca) hurt(level);
      if (!toca && !regla.fuera) return true;
      image.destroy();
      return false;
    });
  };

  return (ms: number) => {
    const { paso, turno } = pelea;
    if (paso === 'vencido') {
      for (const { image } of ondas) image.destroy();
      ondas = [];
      flecha.destroy();
      sprite.body.enable = false;
      sprite.setAlpha(1).setFlipX(true).play('perro-corre');
      level.tweens.add({ targets: sprite, x: arena.x + WIDTH + 150, duration: 2200, onComplete: () => sprite.destroy() });
      return;
    }
    if (paso !== antes) {
      if (paso === 'aviso') grunido(level);
      if (paso === 'mareado') pum(level);
      if (paso === 'ladrido') {
        ladrido(level);
        const regla = new Onda(arena.x);
        ondas.push({ regla, image: level.add.sprite(regla.x, suelo - 20, 'onda-0').setDepth(7).play('onda') });
      }
      antes = paso;
    }
    const x = perroEn(paso, pelea.t, turno, arena.x);
    const avance = (APURO * ms) / 1000;
    const corriendo = Math.abs(x - sprite.x) > avance;
    // He faces the way he charges; with the barks to the left, except on the way there.
    const hacia = !pelea.fase && paso !== 'entrada' ? sentido(turno) : corriendo && x > sprite.x ? 1 : -1;
    sprite.x += Phaser.Math.Clamp(x - sprite.x, -avance, avance);
    sprite
      .setFlipX(hacia > 0)
      .setAlpha(pelea.tocado && Math.floor(level.time.now / 60) % 2 ? 0.4 : 1)
      .play(`perro-${corriendo ? 'corre' : (POSES[paso] ?? 'corre')}`, true);
    flecha
      .setVisible((paso === 'aviso' || paso === 'toma') && Math.floor(level.time.now / 120) % 2 === 0)
      .setX(sprite.x + hacia * 90)
      .setScale(-hacia, 1);
    rodar(ms);
    if (alcanza(level, sprite.body) && pelea.golpear('zarpazo')) golpeado(level, sprite);
  };
}
