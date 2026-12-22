import Phaser from 'phaser';
import { CARPA, LENA, PALETTE as CAMPAMENTO } from '../art/decorado';
import { AVISO, BASE, BRASA, PALETTE } from '../art/fogon';
import { ATIZA, ATRAS, PALETTE as FOGONERO } from '../art/fogonero';
import { llama, LLAMARADA, PALETTE as LLAMA } from '../art/llama';
import { PAISAJES } from '../art/paisaje';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { alturaEn } from '../level';
import { fogonPhase } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { addZone } from '../zone';

const EMBERS_HEIGHT = 30;
const FLAME_HEIGHT = 200;

// Fogones: an Obstáculo, low enough to jump except during the llamarada.
export default function fogones(level: LevelScene) {
  animate(level, 'fogon-brasa', BRASA, PALETTE, 4);
  animate(level, 'fogon-aviso', AVISO, PALETTE, 10);
  animate(level, 'fogon-base', [BASE], PALETTE, 1);
  animate(level, 'fogonero', ATIZA, FOGONERO, 3);
  animate(level, 'fogonero-atras', [ATRAS], FOGONERO, 1);
  animate(level, 'carpa', [CARPA], CAMPAMENTO, 1);
  animate(level, 'lena', [LENA], CAMPAMENTO, 1);
  const { panda } = level;
  const { terrain } = PAISAJES[level.layout.name];
  let ms = 0;
  level.onUpdate((_time, delta) => (ms += delta));

  level.layout.fogones.forEach((x, i) => {
    const ground = alturaEn(level.layout, x)!;
    // Decoration only, within the open path every Fogón has around it.
    level.add.image(x - 96, ground, 'carpa-0').setOrigin(0.5, 1).setDepth(1).setTint(terrain);
    level.add.image(x + 94, ground, 'lena-0').setOrigin(0.5, 1).setDepth(1).setTint(terrain);
    const fogonero = level.add.sprite(x + 46, ground, 'fogonero-0').setOrigin(0.5, 1).setDepth(1);
    const sprite = level.add.sprite(x, ground, 'fogon-brasa-0').setOrigin(0.5, 1).setDepth(2);
    // So that they do not all flare at once.
    const phase = () => fogonPhase(ms + i * 1700);
    const flame = liveFlame(level, x, ground, i);
    level.add.image(x, ground, 'fogon-base-0').setOrigin(0.5, 1).setDepth(2);
    level.onUpdate((_time, delta) => {
      const now = phase();
      // Hidden in the llamarada, on the aviso: the playtest looks for the brasa's texture.
      sprite.setVisible(now !== 'llamarada').play(`fogon-${now === 'brasa' ? 'brasa' : 'aviso'}`, true);
      fogonero.play(now === 'llamarada' ? 'fogonero-atras' : 'fogonero', true);
      flame(now === 'llamarada', ms, delta);
    });

    addZone(level, x, ground - FLAME_HEIGHT / 2, 36, FLAME_HEIGHT, () => {
      if (phase() === 'llamarada' || panda.body!.bottom > ground - EMBERS_HEIGHT) hurt(level);
    });
  });
}

// The live flame of one Fogón: it shoots up in the llamarada and shrinks over the brasa after it.
function liveFlame(level: LevelScene, x: number, ground: number, i: number) {
  const key = `fogon-llama-${i}`;
  // Textures outlive restarts.
  const texture = (level.textures.exists(key) ? level.textures.get(key) : level.textures.createCanvas(key, 22, 105)!) as Phaser.Textures.CanvasTexture;
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  const image = level.add.image(x, ground, key).setOrigin(0.5, 1).setScale(2).setDepth(2).setVisible(false);
  let tall = 0;
  let rise = 0;
  let due = 0;
  return (flaring: boolean, ms: number, delta: number) => {
    // It starts from the height of the aviso.
    const goal = flaring ? LLAMARADA : 0;
    if (flaring) tall = Math.max(tall, 11);
    tall += (goal - tall) * Math.min(1, (delta / 1000) * (goal > tall ? 9 : 4));
    rise += (delta / 1000) * (18 + tall * 0.75);
    image.setVisible(tall > 8);
    // Redrawn 30 times a second, and at once when it shows up.
    due = image.visible ? due - delta : 0;
    if (!image.visible || due > 0) return;
    due += 1000 / 30;
    const { context } = texture;
    context.clearRect(0, 0, 22, 105);
    llama(ms / 1000, rise, tall, i * 37).forEach((row, y) =>
      [...row].forEach((c, column) => {
        if (c === '.') return;
        const [color, alpha] = LLAMA[c];
        context.globalAlpha = alpha;
        context.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
        context.fillRect(column, y, 1, 1);
      }),
    );
    texture.refresh();
  };
}
