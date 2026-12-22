import Phaser from 'phaser';
import { pixelText } from '../art/text';
import { drawCamita } from '../features/bed';
import { ATUNES, HEIGHT, WIDTH } from '../level';
import type { LevelScene } from './LevelScene';

const NIGHT = 0x1d2b36;

export class StartScene extends Phaser.Scene {
  constructor() {
    super('start');
  }

  create() {
    this.cameras.main.setBackgroundColor(NIGHT);
    label(this, 110, 'Las aventuras de Panda', 3);
    label(this, 260, '← → o A / D: caminar\nEspacio o ↑: saltar\nX: golpe de gatito\nEsc: pausa', 2);
    button(this, 430, 'Jugar', ['ENTER', 'SPACE']);
  }
}

export class PauseScene extends Phaser.Scene {
  constructor() {
    super('pause');
  }

  create() {
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, NIGHT, 0.6);
    label(this, HEIGHT / 2 - 30, 'Pausa', 3);
    label(this, HEIGHT / 2 + 40, 'Esc para seguir', 2);
    this.input.keyboard!.on('keydown-ESC', (event: KeyboardEvent) => {
      // Otherwise the just-resumed level reads this same Esc and pauses again.
      event.stopPropagation();
      this.scene.resume('level');
      this.scene.stop();
    });
  }
}

export class EndScene extends Phaser.Scene {
  constructor() {
    super('end');
  }

  create({ atunes }: { atunes: number }) {
    this.cameras.main.setBackgroundColor(NIGHT);
    label(this, 400, `juntaste ${atunes} de ${ATUNES.length}`, 2);
    label(this, 90, '¡Panda se durmió!', 3);
    for (const part of drawCamita(this, WIDTH / 2, 370)) part.setScale(2.5);
    const { wings } = (this.scene.get('level') as LevelScene).rules;
    this.add.sprite(WIDTH / 2, 270, 'panda-sleep-0').setScale(2.5).play(wings ? 'panda-sleep-alas' : 'panda-sleep');
    label(this, 180, 'Zzz', 2).setX(WIDTH / 2 + 130);
    button(this, 450, 'Jugar de nuevo', ['ENTER']);
  }
}

function label(scene: Phaser.Scene, y: number, text: string, scale: number) {
  return pixelText(scene, WIDTH / 2, y, text, scale);
}

// Starts a fresh level: everything LevelScene.create() sets up is built again.
function button(scene: Phaser.Scene, y: number, text: string, keys: string[]) {
  const play = () => scene.scene.start('level');
  const caption = label(scene, y, text, 2);
  const width = caption.displayWidth + 48;
  const height = caption.displayHeight + 24;
  // Two crossed rectangles leave the corners notched, pixel style.
  scene.add.rectangle(WIDTH / 2, y, width + 8, height - 8, 0xb3505f);
  scene.add
    .rectangle(WIDTH / 2, y, width, height, 0xb3505f)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', play);
  caption.setDepth(1);
  for (const key of keys) scene.input.keyboard!.on(`keydown-${key}`, play);
}
