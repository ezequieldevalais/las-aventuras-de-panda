// The Mochilero on screen.
import Phaser from 'phaser';
import { anda, COLCHONETA, EXPLOSION, MOCHILA, PALETTE, TERMO, TROZO, ZAPATILLA } from '../art/mochilero';
import { pixelText } from '../art/text';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { animationKey } from '../entities/panda';
import { alturaEn, WIDTH } from '../level';
import { aSalvo, caeMochila, cierreEn, cosasEn, dialogo, EXPLOTA_MS, MOCHILA_ALTO, mochilaEn, tocarSenor, trozosEn } from '../mochilero';
import type { Paso, Pelea } from '../pelea';
import type { LevelScene } from '../scenes/LevelScene';
import { bufido, clac, fogonazo, pum } from '../sounds';
import { alcanza, golpeado, pisando, rebotar } from './jefeComun';

// How long each frame of the explosion lasts.
const CUADRO_MS = 110;

const senorKey = (mochila: boolean, bastones: number, tapado: boolean) =>
  `mochilero-${mochila ? 'con' : 'sin'}-${bastones}${tapado ? '-tapado' : ''}`;

// What Panda says of him, with her in large, fixed to the screen: under the marker and over the ground.
function cartel(level: LevelScene) {
  const y = 218;
  return [
    level.add.rectangle(WIDTH / 2, y, 800, 180, 0x1c1c22),
    level.add.rectangle(WIDTH / 2, y, 788, 168, 0xf4f4ee),
    level.add.image(208, y, `${animationKey('idle', level.panda.wings, true)}-0`).setScale(2.5),
    pixelText(level, 595, y, '¡Odio\nlas mochilas!', 3, 0x1c1c22),
  ].map((parte) => parte.setScrollFactor(0).setDepth(101).setVisible(false));
}

// Returns how to draw it each frame.
export default function mochilero(level: LevelScene, pelea: Pelea) {
  for (const mochila of [true, false])
    for (const bastones of [1, 2])
      for (const tapado of [true, false])
        animate(level, senorKey(mochila, bastones, tapado), anda({ mochila, bastones, tapado }), PALETTE, 5);
  animate(level, 'mochilero-mochila', MOCHILA, PALETTE, 1);
  animate(level, 'mochilero-termo', TERMO, PALETTE, 1);
  animate(level, 'mochilero-zapatilla', ZAPATILLA, PALETTE, 1);
  animate(level, 'mochilero-trozo', TROZO, PALETTE, 1);
  animate(level, 'mochilero-colchoneta', COLCHONETA, PALETTE, 1);
  animate(level, 'mochilero-explosion', EXPLOSION, PALETTE, 1);
  const { rules, panda } = level;
  const arena = level.layout.arena!;
  const suelo = alturaEn(level.layout, arena.x)!;
  const crear = (key: string) => {
    const sprite = level.physics.add.sprite(arena.x + WIDTH + 100, suelo, `${key}-0`);
    sprite.body.setAllowGravity(false);
    return sprite;
  };
  // He is 112 tall; what touches is 92, which a jump from the ground clears.
  const senor = crear(senorKey(true, 1, false)).setDepth(6);
  senor.body.setSize(60, 92).setOffset(10, 20);
  const mochila = crear('mochilero-mochila').setDepth(7).setVisible(false);
  mochila.body.setSize(34, 56).setOffset(2, 8);
  const cosas = cosasEn(0, pelea, suelo).map(({ kind }) => crear(`mochilero-${kind}`).setDepth(8).setVisible(false));
  // Where the mochila is going to come down.
  const sombra = level.add.ellipse(0, suelo, 80, 16, 0x14141a, 0.45).setStrokeStyle(3, 0xe8504f).setDepth(2).setVisible(false);

  const dicho = cartel(level);

  // In the Fase 2 the mochila is what can be hit, apart from him.
  const blanco = () => (pelea.fase ? mochila : senor);
  // Nothing of his hurts her: she bounced off a bastón, or was inside him.
  let salvo = false;
  const danar = () => {
    if (!salvo) hurt(level);
  };
  level.physics.add.overlap(panda, senor, () => {
    const resultado = tocarSenor(pelea, pisando(level, senor), panda.x);
    if (resultado === 'rebote') {
      salvo = true;
      rebotar(level);
      clac(level);
    } else if (resultado === 'dano') danar();
  });
  level.physics.add.overlap(panda, mochila, () => {
    if (!mochila.visible) return;
    const resultado = pelea.contacto(pisando(level, mochila), panda.x);
    if (resultado === 'golpe') {
      rebotar(level);
      golpeado(level, mochila);
    } else if (resultado === 'dano') danar();
  });
  for (const cosa of cosas)
    level.physics.add.overlap(panda, cosa, () => {
      if (cosa.visible) danar();
    });

  let antes: Paso | undefined;
  // The cierre: where he and the mochila were, the explosion and its bits.
  let final: ReturnType<typeof empezarCierre> | undefined;
  const empezarCierre = () => {
    const desde = mochila.visible ? { x: mochila.x, y: mochila.y } : { x: senor.x, y: suelo - MOCHILA_ALTO };
    for (const cosa of [sombra, ...cosas]) cosa.destroy();
    mochila.body.enable = false;
    mochila.setVisible(true).setAlpha(1).setAngle(0).setPosition(desde.x, desde.y);
    senor.clearTint().setAlpha(1).setAngle(0).setFlipX(desde.x < senor.x);
    const explosion = level.add.image(desde.x, desde.y, 'mochilero-explosion-0').setDepth(9).setScale(1.5).setVisible(false);
    const trozos = trozosEn(0, desde, suelo).map(({ kind }) => level.add.image(0, 0, `mochilero-${kind}-0`).setDepth(8).setVisible(false));
    return { x: senor.x, desde, explosion, trozos };
  };
  const cerrar = (t: number) => {
    final ??= empezarCierre();
    const { desde, explosion, trozos } = final;
    const { explosionMs, seVa, x } = cierreEn(t, final.x, arena.x);
    if (seVa) senor.setFlipX(x < final.x);
    senor.setX(x).play(senorKey(false, 2, false), true);
    if (!seVa) senor.anims.pause();
    if (explosionMs < 0) {
      // It swells and shakes, more and more.
      const p = 1 + explosionMs / EXPLOTA_MS;
      mochila.setPosition(desde.x + Math.sin(explosionMs / 12) * 5 * p, desde.y - 10 * p).setScale(1 + 0.35 * p);
      return;
    }
    if (mochila.visible) {
      mochila.setVisible(false);
      pum(level);
      fogonazo(level, 1);
      level.cameras.main.shake(250, 0.006);
    }
    const cuadro = Math.floor(explosionMs / CUADRO_MS);
    explosion.setVisible(cuadro < EXPLOSION.length);
    if (cuadro < EXPLOSION.length) explosion.setTexture(`mochilero-explosion-${cuadro}`);
    trozosEn(explosionMs, desde, suelo).forEach(({ x, y, giro }, i) =>
      trozos[i].setVisible(true).setPosition(x, y).setAngle(giro).setAlpha(Math.min(1, (1 - t) * 6)),
    );
  };

  return () => {
    const { paso, t } = pelea;
    if (paso === 'vencido') {
      for (const cosa of [senor, mochila, final?.explosion, ...(final?.trozos ?? []), ...dicho]) cosa?.destroy();
      return;
    }
    const hablando = dialogo(pelea);
    for (const parte of dicho) parte.setVisible(hablando);
    if (paso === 'cierre') return cerrar(t);
    const enElSuelo = panda.body!.blocked.down;
    salvo = aSalvo(salvo, paso, level.physics.overlap(panda, senor), enElSuelo);
    if (paso !== antes && paso === 'revoleo') bufido(level);
    antes = paso;
    const afuera = paso === 'revoleo' || paso === 'suelo' || paso === 'recoge';
    // Walking in from the right.
    const x = paso === 'presentacion' ? Phaser.Math.Linear(arena.x + WIDTH + 60, pelea.x, t) : pelea.x;
    // In the Fase 2 he faces where he throws.
    const mira = pelea.fase && paso !== 'cambio' ? (caeMochila(pelea) < pelea.x ? -1 : 1) : pelea.mira;
    // He shakes with rage before the Fase 2, and with the mochila going round before swinging it.
    const sacude = paso === 'cambio' || paso === 'aviso' ? Math.sin(t * 90) * 4 : 0;
    const parpadea = pelea.tocado && Math.floor(level.time.now / 80) % 2 ? 0.4 : 1;
    // He covers his head as soon as Panda is in the air, so there is always a bastón where she lands.
    const tapado = (!pelea.tregua || paso === 'cambio') && !enElSuelo;
    senor
      .setPosition(x + sacude, suelo - 56)
      .setFlipX(mira < 0)
      .setAngle(paso === 'aviso' ? Math.sin(t * 25) * 8 : 0)
      .setAlpha(pelea.fase ? 1 : parpadea)
      .play(senorKey(!afuera, pelea.fase + 1, tapado), true);
    // Standing while he turns around, and without the mochila.
    if (afuera || (!pelea.fase && pelea.girando > 0)) senor.anims.pause();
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
    if (sprite.visible && alcanza(level, caja) && pelea.golpear('zarpazo', panda.x)) golpeado(level, blanco());
  };
}
