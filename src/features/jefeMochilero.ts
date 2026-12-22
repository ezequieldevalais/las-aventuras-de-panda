// The Mochilero on screen.
import Phaser from 'phaser';
import { ANDA, MOCHILA, PALETTE, SIN_MOCHILA, TERMO, ZAPATILLA } from '../art/mochilero';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { swipeArea } from '../enemy';
import { alturaEn, WIDTH } from '../level';
import { caeMochila, cosasEn, mochilaEn } from '../mochilero';
import type { Pelea } from '../pelea';
import type { LevelScene } from '../scenes/LevelScene';
import { boing, bufido, pum } from '../sounds';

// Returns how to draw it each frame.
export default function mochilero(level: LevelScene, pelea: Pelea) {
  animate(level, 'mochilero-anda', ANDA, PALETTE, 5);
  animate(level, 'mochilero-sin', SIN_MOCHILA, PALETTE, 1);
  animate(level, 'mochilero-mochila', MOCHILA, PALETTE, 1);
  animate(level, 'mochilero-termo', TERMO, PALETTE, 1);
  animate(level, 'mochilero-zapatilla', ZAPATILLA, PALETTE, 1);
  const { rules, panda } = level;
  const arena = level.layout.arena!;
  const suelo = alturaEn(level.layout, arena.x)!;
  const crear = (key: string) => {
    const sprite = level.physics.add.sprite(arena.x + WIDTH + 100, suelo, `${key}-0`);
    sprite.body.setAllowGravity(false);
    return sprite;
  };
  // He is 112 tall; what touches is 92, which a jump from the ground clears.
  const senor = crear('mochilero-anda').setDepth(6);
  senor.body.setSize(60, 92).setOffset(10, 20);
  const mochila = crear('mochilero-mochila').setDepth(7).setVisible(false);
  mochila.body.setSize(34, 56).setOffset(2, 8);
  const cosas = cosasEn(0, pelea, suelo).map(({ kind }) => crear(`mochilero-${kind}`).setDepth(8).setVisible(false));
  // Where the mochila is going to come down.
  const sombra = level.add.ellipse(0, suelo, 80, 16, 0x14141a, 0.45).setStrokeStyle(3, 0xe8504f).setDepth(2).setVisible(false);

  // In the Fase 2 the mochila is what can be hit, apart from him.
  const blanco = () => (pelea.fase ? mochila : senor);
  const golpeado = () => {
    const sprite = blanco();
    pum(level);
    sprite.setTintFill(0xffffff);
    level.time.delayedCall(120, () => sprite.clearTint());
  };
  const tocar = (sprite: typeof senor) => {
    const body = panda.body as Phaser.Physics.Arcade.Body;
    // Falling, and her feet were above it a step ago.
    const resultado = pelea.contacto(body.velocity.y > 0 && body.prev.y + body.height <= sprite.body.top + 8, panda.x);
    if (resultado === 'golpe') {
      boing(level);
      panda.setVelocityY(-420);
      golpeado();
    } else if (resultado === 'dano') hurt(level);
  };
  level.physics.add.overlap(panda, senor, () => {
    if (!pelea.fase) tocar(senor);
    // In the Fase 2 he himself only hurts.
    else if (pelea.paso !== 'cambio' && pelea.paso !== 'vencido') hurt(level);
  });
  level.physics.add.overlap(panda, mochila, () => {
    if (mochila.visible) tocar(mochila);
  });
  for (const cosa of cosas)
    level.physics.add.overlap(panda, cosa, () => {
      if (cosa.visible) hurt(level);
    });

  let antes = '';
  return () => {
    const { paso, t } = pelea;
    if (paso === 'vencido') {
      for (const cosa of [mochila, sombra, ...cosas]) cosa.destroy();
      // Off he goes, without dying.
      senor.body.enable = false;
      senor.clearTint().setAlpha(1).setFlipX(false).play('mochilero-anda');
      level.tweens.add({ targets: senor, x: senor.x + WIDTH + 200, duration: 3000, onComplete: () => senor.destroy() });
      return;
    }
    if (paso !== antes && paso === 'revoleo') bufido(level);
    antes = paso;
    const afuera = paso === 'revoleo' || paso === 'suelo' || paso === 'recoge';
    // Walking in from the right.
    const x = paso === 'entrada' ? Phaser.Math.Linear(arena.x + WIDTH + 60, pelea.x, t) : pelea.x;
    // In the Fase 2 he faces where he throws.
    const mira = pelea.fase && paso !== 'cambio' ? (caeMochila(pelea) < pelea.x ? -1 : 1) : pelea.mira;
    // He shakes with rage before the Fase 2, and with the mochila going round before swinging it.
    const sacude = paso === 'cambio' || paso === 'aviso' ? Math.sin(t * 90) * 4 : 0;
    const parpadea = pelea.tocado && Math.floor(level.time.now / 80) % 2 ? 0.4 : 1;
    senor
      .setPosition(x + sacude, suelo - 56)
      .setFlipX(mira < 0)
      .setAngle(paso === 'aviso' ? Math.sin(t * 25) * 8 : 0)
      .setAlpha(pelea.fase ? 1 : parpadea)
      .play(afuera ? 'mochilero-sin' : 'mochilero-anda', true);
    // Standing while he turns around.
    if (!pelea.fase && pelea.girando > 0) senor.anims.pause();
    mochila.setVisible(afuera).body.enable = afuera;
    if (afuera) {
      const at = mochilaEn(paso, t, pelea, suelo);
      mochila.setPosition(at.x, at.y).setAlpha(parpadea).setAngle(paso === 'suelo' ? 0 : t * 360);
    }
    sombra
      .setVisible(paso === 'aviso' || paso === 'revoleo')
      .setX(paso === 'aviso' || paso === 'revoleo' ? caeMochila(pelea) : 0)
      .setScale(paso === 'aviso' ? 0.4 + 0.6 * t : 1);
    cosasEn(paso === 'revoleo' ? t : 0, pelea, suelo).forEach((at, i) => {
      cosas[i].setVisible(paso === 'revoleo').setPosition(at.x, at.y).setAngle(t * 720).body.enable = paso === 'revoleo';
    });
    // Its own box, not the one of a step ago: he moves outside the physics step.
    const sprite = blanco();
    const { width, height, offset } = sprite.body;
    const caja = new Phaser.Geom.Rectangle(sprite.x - sprite.displayOriginX + offset.x, sprite.y - sprite.displayOriginY + offset.y, width, height);
    const zarpazo = rules.swiping && sprite.visible && Phaser.Geom.Intersects.RectangleToRectangle(swipeArea(panda), caja);
    if (zarpazo && pelea.golpear('zarpazo', panda.x)) golpeado();
  };
}
