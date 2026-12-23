import { HUMO } from '../art/fogon';
import { animate } from '../art/texture';
import { hurt } from '../damage';
import { FUEGO, fuegoDe, techoEn } from '../level';
import { fugaPhase } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { fogonazo, silbido } from '../sounds';
import { addZone } from '../zone';
import { liveFlame } from './fogones';
import { sprite } from './forest';

// Everything is drawn pointing up and turned this much.
const GIRO = { arriba: 0, derecha: 90, abajo: 180, izquierda: -90 };
// What shines inside the mouth in each phase. The playtest looks for the texture of each.
const BOCA = { apagada: 0x1c1c22, aviso: 0xc8f5d4, fuego: 0xffd23f };
type Momento = keyof typeof BOCA;
// How much of the caño sticks out of the rock, and how much of it shows inside.
const [AFUERA, ADENTRO] = [6, 34];
// From this far on it is not heard.
const OIDO = 600;

// Fugas de gas: an Obstáculo that only hurts while it burns. The hiss, seen and heard, comes first.
export default function fugas(level: LevelScene) {
  animate(level, 'fuga-gas', [HUMO], { g: BOCA.aviso }, 1);
  const { panda } = level;
  let ms = 0;
  level.onUpdate((_time, delta) => (ms += delta));

  level.layout.fugas.forEach((fuga, i) => {
    const { x, y, punta, desfase } = fuga;
    const angle = GIRO[punta];
    const [dx, dy] = [Math.sin((angle * Math.PI) / 180), -Math.cos((angle * Math.PI) / 180)];
    // One of the techo hangs all the way down to its mouth.
    const adentro = punta === 'abajo' ? Math.max(ADENTRO, y - techoEn(level.layout, x) + 20) : ADENTRO;
    const cano = drawCano(level, adentro).setPosition(x, y).setAngle(angle).setDepth(2.5);
    // The llama has 8 px of logs under it, which here stay in the caño.
    const flame = liveFlame(level, `fuga-llama-${i}`, x - dx * 8, y - dy * 8, i * 37, FUEGO.largo / 2, angle);
    const gas = level.add.particles(x, y, 'fuga-gas-0', {
      angle: { min: angle - 98, max: angle - 82 },
      speed: { min: 110, max: 210 },
      scale: { start: 1, end: 3 },
      alpha: { start: 0.9, end: 0 },
      lifespan: 700,
      frequency: 35,
      emitting: false,
    }).setDepth(2);
    const phase = () => fugaPhase(ms, desfase);
    let was = phase();
    level.onUpdate((_time, delta) => {
      const now = phase();
      cano.setTexture(`fuga-${adentro}-${now}`);
      gas.emitting = now === 'aviso';
      flame(now === 'fuego', ms, delta);
      if (now === was) return;
      was = now;
      const near = 1 - Math.hypot(panda.x - x, panda.y - y) / OIDO;
      if (near <= 0 || level.rules.won) return;
      if (now === 'aviso') silbido(level, near);
      else if (now === 'fuego') fogonazo(level, near);
    });

    const fuego = fuegoDe(fuga);
    addZone(level, fuego.x + fuego.width / 2, fuego.y + fuego.height / 2, fuego.width, fuego.height, () => {
      if (phase() === 'fuego') hurt(level);
    });
  });
}

// The caño, one texture for each phase, with the middle of its mouth as the origin.
function drawCano(level: LevelScene, adentro: number) {
  const [width, height] = [32, AFUERA + adentro];
  const draw = (phase: Momento) =>
    sprite(level, `fuga-${adentro}-${phase}`, 0, 0, width, height, (p) => {
      p.rect(6, 8, 20, height - 8, 0x1c1c22);
      p.rect(8, 8, 16, height - 10, 0xb0803c);
      p.rect(8, 8, 4, height - 10, 0xe8c070);
      p.rect(20, 8, 4, height - 10, 0x74502a);
      // A joint every so often.
      for (let y = 30; y < height - 6; y += 44) {
        p.rect(4, y, 24, 8, 0x1c1c22);
        p.rect(6, y + 2, 20, 4, 0xb0803c);
      }
      p.rect(0, 0, width, 14, 0x1c1c22);
      p.rect(2, 2, width - 4, 10, 0xe8c070);
      p.rect(6, 0, width - 12, 8, BOCA[phase]);
    });
  draw('aviso').destroy();
  draw('fuego').destroy();
  return draw('apagada').setOrigin(0.5, AFUERA / height);
}
