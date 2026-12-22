import Phaser from 'phaser';
import { pixelText } from '../art/text';
import { animationKey } from '../entities/panda';
import { drawCamita } from '../features/bed';
import { HEIGHT, LEVELS, WIDTH } from '../level';
import { formatTiempo, type Rules } from '../rules';
import type { Fila } from '../tabla';
import { isTouch } from '../touch';

export const PAUSE_KEYS = ['P', 'ESC'];
const NIGHT = 0x1d2b36;
const CONTROLS = isTouch
  ? 'Botones ← →: caminar\nBotón ↑: saltar\nBotón del zarpazo: golpe de gatito\nBotón de la nota: música\nBotón de las barras: pausa'
  : '← → o A / D: caminar\nEspacio o ↑: saltar\nX: golpe de gatito\nM: música\nP o Esc: pausa';

export class StartScene extends Phaser.Scene {
  constructor() {
    super('start');
  }

  create() {
    this.cameras.main.setBackgroundColor(NIGHT);
    label(this, 110, 'Las aventuras de Panda', 3);
    label(this, 260, CONTROLS, 2);
    button(this, 430, 'Jugar', ['ENTER', 'SPACE']).on('pointerdown', fullscreen);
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
    ['ONE', 'TWO', 'THREE'].forEach((key, levelIndex) => {
      button(this, 400, `Nivel ${levelIndex + 1}`, [key], { levelIndex }, undefined, WIDTH / 2 + (levelIndex - 1) * 240);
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

  // tabla and puesto: just saved by NombreScene. aviso: why there is no table.
  create({ rules, tabla, puesto, aviso }: { rules: Rules; tabla?: Fila[]; puesto?: number; aviso?: string }) {
    const { atunes, wings, level, isLastLevel } = rules;
    // With a table, everything about this Partida moves to the left half.
    const x = tabla ? WIDTH * 0.25 : WIDTH / 2;
    this.cameras.main.setBackgroundColor(NIGHT);
    label(this, isLastLevel ? 400 : 395, `juntaste ${atunes} de ${level.atunes.length}`, 2).setX(x);
    if (isLastLevel) {
      const all = LEVELS.reduce((sum, l) => sum + l.atunes.length, 0);
      label(this, 440, `en total ${rules.totalAtunes} de ${all}`, 2).setX(x);
    }
    label(this, 90, '¡Panda se durmió!', 3);
    label(this, 150, `Tiempo ${formatTiempo(rules.tiempoMs)}`, 2).setX(x);
    for (const part of drawCamita(this, x, 370)) part.setScale(2);
    this.add.sprite(x, 290, 'panda-sleep-0').setScale(2).play(animationKey('sleep', wings));
    label(this, 210, 'Zzz', 2).setX(x + 100);
    if (tabla) drawTabla(this, tabla, puesto);
    if (aviso) label(this, 36, aviso, 1);
    button(this, isLastLevel ? 495 : 475, isLastLevel ? 'Jugar de nuevo' : 'Seguir', ['ENTER'], rules.next(), undefined, x);
  }
}

// Rows of puesto, name and Tiempo on the right half; `destacado` is the row just saved.
function drawTabla(scene: Phaser.Scene, tabla: Fila[], destacado?: number) {
  const left = WIDTH / 2;
  pixelText(scene, WIDTH * 0.74, 145, 'Tabla de tiempos', 2);
  tabla.forEach(({ nombre, tiempoMs }, i) => {
    const color = i === destacado ? 0xffd54a : 0xffffff;
    const cell = (x: number, text: string, origin: number) => pixelText(scene, x, 180 + i * 34, text, 2, color).setOrigin(origin, 0.5);
    cell(left + 48, `${i + 1}.`, 1);
    cell(left + 64, nombre, 0);
    cell(WIDTH - 16, formatTiempo(tiempoMs), 1);
  });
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
function button(scene: Phaser.Scene, y: number, text: string, keys: string[], next = {}, play: () => void = () => scene.scene.start('level', next), x = WIDTH / 2) {
  const caption = label(scene, y, text, 2).setX(x);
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
