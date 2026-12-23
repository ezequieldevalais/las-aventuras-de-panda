import Phaser from 'phaser';
import { pixelText } from '../art/text';
import { animationKey } from '../entities/panda';
import { drawCamita } from '../features/bed';
import { HEIGHT, LEVELS, WIDTH } from '../level';
import { formatTiempo, INICIO, type Rules } from '../rules';
import { faltan } from '../tabla';
import { isTouch } from '../touch';
import { mostrarTabla, type TablaConocida } from './tablaView';

export const PAUSE_KEYS = ['P', 'ESC'];
const NUMBER_KEYS = ['ONE', 'TWO', 'THREE', 'FOUR'];
const NIGHT = 0x1d2b36;
// Where the Tabla de Supervivencia starts: its rows clear the Volver button.
const SUPERVIVENCIA_X = 220;
const CONTROLS = isTouch
  ? 'Botones ← →: caminar\nBotón ↑: saltar\nBotón del zarpazo: golpe de gatito\nBotón de la nota: música\nBotón de las barras: pausa'
  : '← → o A / D: caminar\nEspacio o ↑: saltar\nX: golpe de gatito\nM: música\nP o Esc: pausa';

// The Inicio: what to play is chosen here. The bottom is left free for Panda.
export class StartScene extends Phaser.Scene {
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
      const x = WIDTH / 2 + (levelIndex - (LEVELS.length - 1) / 2) * 232;
      const play = () => this.scene.start('level', { levelIndex });
      // The frame and the caption are one button with the capture.
      const card = this.add.rectangle(x, 210, 224, 166, 0xb3505f).setInteractive({ useHandCursor: true });
      card.on('pointerdown', play).on('pointerdown', fullscreen);
      this.add.image(x, 192, `captura-${levelIndex}`);
      label(this, 274, `Nivel ${levelIndex + 1}`, 2).setX(x);
      const keys = levelIndex ? [NUMBER_KEYS[levelIndex]] : [NUMBER_KEYS[levelIndex], 'ENTER'];
      for (const key of keys) this.input.keyboard!.on(`keydown-${key}`, play);
    });
    button(this, 350, 'Supervivencia', ['S'], { jugada: INICIO }, undefined, WIDTH / 2 - 230).on('pointerdown', fullscreen);
    button(this, 350, 'Tablas de tiempos', ['T'], {}, () => this.scene.start('tablas', { levelIndex: 0 }), WIDTH / 2 + 200);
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
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, NIGHT, 0.6);
    label(this, 72, 'Pausa', 3);
    label(this, 220, CONTROLS, 2);
    // Starts that level from scratch, also the current one.
    LEVELS.forEach((_, levelIndex) => {
      const x = WIDTH / 2 + (levelIndex - (LEVELS.length - 1) / 2) * 232;
      button(this, 400, `Nivel ${levelIndex + 1}`, [NUMBER_KEYS[levelIndex]], { levelIndex }, undefined, x);
    });
    const resume = (event?: KeyboardEvent) => {
      // A held key repeats and would pause again at once.
      if (event?.repeat) return;
      // Otherwise the just-resumed level reads this same key and pauses again.
      event?.stopPropagation();
      this.scene.resume('level');
      this.scene.stop();
    };
    for (const key of PAUSE_KEYS) this.input.keyboard!.on(`keydown-${key}`, resume);
    if (isTouch) button(this, 480, 'Seguir', [], {}, () => resume());
    else label(this, 480, 'P o Esc para seguir', 2);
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
    button(this, isLastLevel ? 505 : 475, isLastLevel ? 'Jugar de nuevo' : 'Seguir', ['ENTER'], rules.next(), undefined, x);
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
function button(scene: Phaser.Scene, y: number, text: string, keys: string[], next = {}, play: () => void = () => scene.scene.start('level', next), x = WIDTH / 2, scale = 2) {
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
  for (const key of keys) scene.input.keyboard!.on(`keydown-${key}`, play);
  return hit;
}
