import Phaser from 'phaser';
import { CARPA, LENA, PALETTE as CAMPAMENTO } from '../art/decorado';
import { AVISO, AVISO_ALTO, BASE, BRASA, BRASA_ALTO, CHISPA, H, HUMO, PALETTE, W } from '../art/fogon';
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
  animate(level, 'fogon-chispa', [CHISPA], PALETTE, 1);
  animate(level, 'fogon-humo', [HUMO], PALETTE, 1);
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
    const glow = ambience(level, x, ground, i);
    level.add.image(x, ground, 'fogon-base-0').setOrigin(0.5, 1).setDepth(2);
    level.onUpdate((_time, delta) => {
      const now = phase();
      // Hidden in the llamarada, on the aviso: the playtest looks for the brasa's texture.
      sprite.setVisible(now !== 'llamarada').play(`fogon-${now === 'brasa' ? 'brasa' : 'aviso'}`, true);
      fogonero.play(now === 'llamarada' ? 'fogonero-atras' : 'fogonero', true);
      const tall = flame(now === 'llamarada', ms, delta);
      // Never smaller than the painted flames.
      glow(Math.max(tall, now === 'brasa' ? BRASA_ALTO : AVISO_ALTO), ms);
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
  const texture = (level.textures.exists(key) ? level.textures.get(key) : level.textures.createCanvas(key, W, H)!) as Phaser.Textures.CanvasTexture;
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  const image = level.add.image(x, ground, key).setOrigin(0.5, 1).setScale(2).setDepth(2).setVisible(false);
  let tall = 0;
  let rise = 0;
  let due = 0;
  return (flaring: boolean, ms: number, delta: number) => {
    // It starts from the height of the aviso.
    const goal = flaring ? LLAMARADA : 0;
    if (flaring) tall = Math.max(tall, AVISO_ALTO);
    tall += (goal - tall) * Math.min(1, (delta / 1000) * (goal > tall ? 9 : 4));
    rise += (delta / 1000) * (18 + tall * 0.75);
    image.setVisible(tall > 8);
    // Redrawn 30 times a second, and at once when it shows up.
    due = image.visible ? due - delta : 0;
    if (!image.visible || due > 0) return tall;
    due += 1000 / 30;
    const { context } = texture;
    context.clearRect(0, 0, W, H);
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
    return tall;
  };
}

// The glow, sparks and smoke of one Fogón, following a flame `tall` cells high. Under the prizes,
// the enemies and Panda, so it never covers them.
function ambience(level: LevelScene, x: number, ground: number, i: number) {
  const key = 'fogon-resplandor';
  if (!level.textures.exists(key)) {
    const texture = level.textures.createCanvas(key, 128, 128)!;
    const gradient = texture.context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255, 150, 50, 1)');
    gradient.addColorStop(0.4, 'rgba(242, 107, 29, 0.45)');
    gradient.addColorStop(1, 'rgba(242, 107, 29, 0)');
    texture.context.fillStyle = gradient;
    texture.context.fillRect(0, 0, 128, 128);
    texture.refresh();
  }
  const strength = level.layout.name === 'noche' ? 0.6 : 0.3;
  const glow = level.add.image(x, ground, key).setDepth(1.5).setBlendMode(Phaser.BlendModes.ADD);
  // The flame's height in cells: sparks and smoke are born from it.
  let from = 0;
  const smoke = level.add.particles(x, ground, 'fogon-humo-0', {
    x: { min: -6, max: 6 },
    y: { onEmit: () => -from * 2 - 8 },
    speedX: { min: -4, max: 14 },
    speedY: { min: -40, max: -25 },
    scale: { start: 1, end: 3 },
    alpha: { start: 0.25, end: 0 },
    lifespan: 2200,
    frequency: 250,
  }).setDepth(1.5);
  const sparks = level.add.particles(x, ground, 'fogon-chispa-0', {
    x: { min: -12, max: 12 },
    y: { onEmit: () => -from - 8 },
    speedX: { min: -20, max: 20 },
    speedY: { min: -90, max: -40 },
    alpha: { start: 1, end: 0 },
    lifespan: { min: 500, max: 1100 },
    frequency: 200,
  }).setDepth(1.5);
  return (tall: number, ms: number) => {
    from = tall;
    const size = tall / LLAMARADA;
    const flicker = 0.9 + 0.07 * Math.sin(ms / 70 + i) + 0.03 * Math.sin(ms / 23 + i * 2);
    glow.setY(ground - tall).setScale((0.9 + 1.8 * size) * flicker).setAlpha(strength * flicker);
    // More sparks and smoke the taller it burns.
    smoke.frequency = 300 - 180 * size;
    sparks.frequency = 220 - 180 * size;
  };
}
