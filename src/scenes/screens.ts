import Phaser from 'phaser';
import { ALPHA, BACULO, BURBUJERO, LENTES, MATE, PALETTE } from '../art/secreto';
import { pixelText } from '../art/text';
import { animate } from '../art/texture';
import { animationKey, drawTextures } from '../entities/panda';
import { drawCamita } from '../features/bed';
import { ganados } from '../ganados';
import { HEIGHT, LEVELS, SPEED, WIDTH } from '../level';
import { formatTiempo, INICIO, type Rules } from '../rules';
import { faltan } from '../tabla';
import { isTouch } from '../touch';
import type { LevelScene } from './LevelScene';
import { mostrarTabla, type TablaConocida } from './tablaView';

export const PAUSE_KEYS = ['P', 'ESC'];
const NUMBER_KEYS = ['ONE', 'TWO', 'THREE', 'FOUR'];
const NIGHT = 0x1d2b36;
// The x of each level's column, in the Inicio and in Secretos.
const columna = (levelIndex: number) => WIDTH / 2 + (levelIndex - (LEVELS.length - 1) / 2) * 232;
const SECRETOS: Record<string, [string, string[][]]> = {
  lentes: ['Lentes', [LENTES]],
  mate: ['Mate', [MATE]],
  baculo: ['Báculo', [BACULO]],
  burbujero: ['Burbujero', [BURBUJERO]],
};
// Where the Tabla de Supervivencia starts: its rows clear the Volver button.
const SUPERVIVENCIA_X = 220;
const CONTROLS = isTouch
  ? 'Botones ← →: caminar\nBotón ↑: saltar\nBotón del zarpazo: golpe de gatito\nBotón de la nota: música\nBotón de las barras: pausa'
  : '← → o A / D: caminar\nEspacio o ↑: saltar\nX: golpe de gatito\nM: música\nP o Esc: pausa';

// The Inicio: what to play is chosen here. The bottom is left free for Panda.
export class StartScene extends Phaser.Scene {
  // She walks in only when the game is opened.
  private pandaEntro = false;

  constructor() {
    super('start');
  }

  // A capture of each level, taken from the game without the HUD, at the size it is shown.
  preload() {
    LEVELS.forEach((_, i) => this.load.image(`captura-${i}`, `capturas/${i + 1}.png`));
  }

  create() {
    this.cameras.main.setBackgroundColor(NIGHT);
    label(this, 70, 'Las aventuras de Panda', 3);
    LEVELS.forEach((_, levelIndex) => {
      const x = columna(levelIndex);
      const play = () => this.scene.start('level', { levelIndex });
      // The frame and the caption are one button with the capture.
      const card = this.add.rectangle(x, 210, 224, 166, 0xb3505f).setInteractive({ useHandCursor: true });
      card.on('pointerdown', play).on('pointerdown', fullscreen);
      this.add.image(x, 192, `captura-${levelIndex}`);
      label(this, 274, `Nivel ${levelIndex + 1}`, 2).setX(x);
      const keys = levelIndex ? [NUMBER_KEYS[levelIndex]] : [NUMBER_KEYS[levelIndex], 'ENTER'];
      for (const key of keys) this.input.keyboard!.on(`keydown-${key}`, play);
    });
    button(this, 350, 'Supervivencia', ['S'], { jugada: INICIO }, undefined, WIDTH / 2 - 283, 1.5).on('pointerdown', fullscreen);
    button(this, 350, 'Secretos', ['E'], {}, () => this.scene.start('secretos'), WIDTH / 2 - 30, 1.5).on('pointerdown', fullscreen);
    button(this, 350, 'Tablas de tiempos', ['T'], {}, () => this.scene.start('tablas', { levelIndex: 0 }), WIDTH / 2 + 252, 1.5);
    this.panda();
  }

  // Panda below the buttons: walks to the middle, sits and does the Lavado every so often.
  private panda() {
    drawTextures(this);
    const panda = this.add.sprite(WIDTH / 2, HEIGHT - 84, 'panda-sit-0').setScale(2);
    const lavado = (startFrame = 1) => panda.play({ key: 'panda-wash-sat', startFrame });
    const sentada = () => {
      panda.play('panda-sit');
      this.time.delayedCall(5000, () => lavado());
    };
    panda.on('animationcomplete-panda-wash-sat', sentada);
    if (this.pandaEntro) return sentada();
    this.pandaEntro = true;
    // From just off the left edge, at her walking speed.
    panda.setX(-panda.displayWidth / 2).play('panda-walk');
    this.tweens.add({ targets: panda, x: WIDTH / 2, duration: ((WIDTH + panda.displayWidth) / 2 / SPEED) * 1000, onComplete: () => lavado(0) });
  }
}

// The modo Secretos: the Secreto of every level, those of a Nivel ganado to watch.
export class SecretosScene extends Phaser.Scene {
  constructor() {
    super('secretos');
  }

  create() {
    this.cameras.main.setBackgroundColor(NIGHT);
    label(this, 70, 'Secretos', 3);
    LEVELS.forEach(({ secreto }, levelIndex) => {
      const x = columna(levelIndex);
      const { kind } = secreto!;
      const [nombre, art] = SECRETOS[kind];
      animate(this, kind, art, PALETTE, 6, -1, ALPHA);
      const open = ganados.tiene(levelIndex);
      const card = this.add.rectangle(x, 250, 224, 220, 0xb3505f);
      const parts = [this.add.image(x, 215, `${kind}-0`).setScale(2), label(this, 300, nombre, 2).setX(x), label(this, 335, `Nivel ${levelIndex + 1}`, 1).setX(x)];
      if (!open) {
        for (const part of [card, ...parts]) part.setAlpha(0.3);
        label(this, 385, `Ganá el nivel ${levelIndex + 1}`, 1).setX(x);
        return;
      }
      const play = () => this.scene.start('level', { levelIndex, modoSecretos: true });
      card.setInteractive({ useHandCursor: true }).on('pointerdown', play).on('pointerdown', fullscreen);
      this.input.keyboard!.on(`keydown-${NUMBER_KEYS[levelIndex]}`, play);
    });
    button(this, 460, 'Volver', ['ESC'], {}, () => this.scene.start('start'));
  }
}

// The Tabla de tiempos of every level and the Tabla de Supervivencia, one at a time.
export class TablasScene extends Phaser.Scene {
  constructor() {
    super('tablas');
  }

  create({ levelIndex }: { levelIndex: number | 'supervivencia' }) {
    this.cameras.main.setBackgroundColor(NIGHT);
    label(this, 28, 'Tablas de tiempos', 2);
    // Small letters, or the five do not fit.
    const tab = (x: number, text: string, keys: string[], cual: number | 'supervivencia') =>
      button(this, 85, text, keys, {}, () => this.scene.restart({ levelIndex: cual }), x, 1);
    LEVELS.forEach((_, i) => tab(130 + i * 156, `Nivel ${i + 1}`, [NUMBER_KEYS[i]], i));
    tab(790, 'Supervivencia', ['FIVE', 'S'], 'supervivencia');
    if (levelIndex === 'supervivencia') mostrarTabla(this, SUPERVIVENCIA_X, 145, 'Tabla de Supervivencia', levelIndex);
    // A little right of centre, so the tenth row clears the button.
    else mostrarTabla(this, WIDTH / 4 + 16, 145, `Nivel ${levelIndex + 1}`, levelIndex);
    button(this, 495, 'Volver', ['ESC'], {}, () => this.scene.start('start'), 98);
  }
}

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('pause');
  }

  create() {
    const { rules } = this.scene.get('level') as LevelScene;
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, NIGHT, 0.6);
    label(this, 70, 'Pausa', 3);
    label(this, 150, CONTROLS, 1);
    const resume = (event?: KeyboardEvent) => {
      // Otherwise the just-resumed level reads this same key and pauses again.
      event?.stopPropagation();
      this.scene.resume('level');
      this.scene.stop();
    };
    const options: [string, string[], (event?: unknown) => void][] = [
      // A tap hands over a Pointer, not a key event.
      ['Continuar', [...PAUSE_KEYS, 'ENTER'], (event?: unknown) => resume(event instanceof KeyboardEvent ? event : undefined)],
      ['Volver a empezar', ['R'], () => this.scene.start('level', rules.empezar())],
      ['Volver al Inicio', ['I'], () => {
        this.scene.stop('level');
        this.scene.start('start');
      }],
    ];
    // Only a level has Cajas.
    if (!rules.pantalla) options.splice(1, 0, ['Volver a la última Caja', ['C'], () => this.scene.start('level', rules.retry())]);
    const [continuar] = options.map(([text, keys, play], i) => button(this, 255 + i * 70, text, keys, {}, play));
    continuar.setStrokeStyle(4, 0xffd54a);
    if (!isTouch) label(this, 520, `P, Esc o Enter: continuar  ${rules.pantalla ? '' : 'C: última Caja  '}R: empezar  I: Inicio`, 1);
  }
}

export class EndScene extends Phaser.Scene {
  constructor() {
    super('end');
  }

  // The rest comes from NombreScene, when it already knows the table or that there is none.
  create({ rules, ...conocida }: { rules: Rules } & TablaConocida) {
    const { atunes, wings, level, isLastLevel } = rules;
    // The left half is about this Partida, the right one the Tabla de tiempos.
    const x = WIDTH * 0.25;
    this.cameras.main.setBackgroundColor(NIGHT);
    label(this, 395, `juntaste ${atunes} de ${level.atunes.length}`, 2).setX(x);
    const missing = faltan(atunes, level.atunes.length);
    if (missing) label(this, 424, `${missing === 1 ? 'te faltó 1 Atún' : `te faltaron ${missing} Atunes`} para la tabla`, 1).setX(x);
    if (isLastLevel) {
      const all = LEVELS.reduce((sum, l) => sum + l.atunes.length, 0);
      label(this, 453, `en total ${rules.totalAtunes} de ${all}`, 2).setX(x);
    }
    label(this, 90, '¡Panda se durmió!', 3);
    label(this, 150, `Tiempo ${formatTiempo(rules.tiempoMs)}`, 2).setX(x);
    for (const part of drawCamita(this, x, 370)) part.setScale(2);
    this.add.sprite(x, 290, 'panda-sleep-0').setScale(2).play(animationKey('sleep', wings));
    label(this, 210, 'Zzz', 2).setX(x + 100);
    mostrarTabla(this, WIDTH / 2, 145, 'Tabla de tiempos', rules.levelIndex, conocida);
    // Smaller on the last level, or the two do not fit left of the table.
    const [y, size, first, second] = isLastLevel ? [505, 1.5, 156, 396] : [475, 2, 134, 346];
    button(this, y, isLastLevel ? 'Jugar de nuevo' : 'Seguir', ['ENTER'], rules.next(), undefined, first, size);
    button(this, y, 'Inicio', ['ESC'], {}, () => this.scene.start('start'), second, size);
  }
}

// The end of a Supervivencia: the Pantalla that was being played and how long it all took.
export class FinalScene extends Phaser.Scene {
  constructor() {
    super('final');
  }

  // The rest comes from NombreScene, as in EndScene.
  create({ rules, ...conocida }: { rules: Rules } & TablaConocida) {
    this.cameras.main.setBackgroundColor(NIGHT);
    label(this, 36, 'Fin de la Supervivencia', 3);
    label(this, 80, `Llegaste a la Pantalla ${rules.pantalla} en ${formatTiempo(rules.tiempoMs)}`, 2);
    mostrarTabla(this, SUPERVIVENCIA_X, 120, 'Tabla de Supervivencia', 'supervivencia', conocida);
    button(this, 500, 'Jugar de nuevo', ['ENTER'], { jugada: INICIO }, undefined, WIDTH / 2 - 130);
    button(this, 500, 'Inicio', ['ESC'], {}, () => this.scene.start('start'), WIDTH / 2 + 180);
  }
}

// A finger only counts as permission once it lifts. Where the browser has no fullscreen (iPhone), nothing happens.
function fullscreen() {
  if (!isTouch) return;
  const enter = () => void document.documentElement.requestFullscreen?.().catch(() => {});
  window.addEventListener('pointerup', enter, { once: true });
}

function label(scene: Phaser.Scene, y: number, text: string, scale: number) {
  return pixelText(scene, WIDTH / 2, y, text, scale);
}

// Starts a fresh level (the day, without `next`): everything LevelScene.create() sets up is built again.
function button(scene: Phaser.Scene, y: number, text: string, keys: string[], next = {}, play: (event?: unknown) => void = () => scene.scene.start('level', next), x = WIDTH / 2, scale = 2) {
  const caption = label(scene, y, text, scale).setX(x);
  const width = caption.displayWidth + 48;
  const height = caption.displayHeight + 24;
  // Two crossed rectangles leave the corners notched, pixel style.
  scene.add.rectangle(x, y, width + 8, height - 8, 0xb3505f);
  const hit = scene.add
    .rectangle(x, y, width, height, 0xb3505f)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', play);
  caption.setDepth(1);
  // A held key repeats, and would also press the button of the screen it has just opened.
  const press = (event: KeyboardEvent) => event.repeat || play(event);
  for (const key of keys) scene.input.keyboard!.on(`keydown-${key}`, press);
  return hit;
}
