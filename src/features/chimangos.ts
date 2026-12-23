import { FLY, PALETTE } from '../art/chimango';
import { animate } from '../art/texture';
import { rebotes } from '../damage';
import { swipes, tumble } from '../enemy';
import { CHIMANGO_SIGHT, WIDTH } from '../level';
import { chimangoEntra, VUELVE_MS } from '../rules';
import type { LevelScene } from '../scenes/LevelScene';
import { grito, pum } from '../sounds';

// Faster than the Bandurria's chase, slow enough to see it coming.
const SPEED = 220;

// Chimangos: cross in a straight line through platforms and Derrumbes; a Pisotón or a Golpe de gatito defeats them.
// In the Supervivencia they start by themselves and come back after each crossing.
export default function chimangos(level: LevelScene) {
  animate(level, 'chimango-vuela', FLY, PALETTE, 8);
  const { panda } = level;
  const rebotable = rebotes(level);
  const { pantalla } = level.rules;
  const { velocidad = 1, espejada } = level.layout;
  // To the left, but for those of a mirrored Pantalla.
  const hacia = espejada ? 1 : -1;

  for (const { x, y } of level.layout.chimangos) {
    const bird = level.physics.add.sprite(x, y, 'chimango-vuela-0').setDepth(5).setFlipX(hacia < 0).play('chimango-vuela');
    // Smaller than the drawing: a brush with a wingtip does not count.
    bird.body.setAllowGravity(false).setSize(36, 18).setOffset(6, 8);
    let beaten = false;
    // Until it may come in again.
    let espera = 0;
    const beat = () => {
      beaten = true;
      bird.body.enable = false;
      level.rules.defeat();
      tumble(level, bird);
    };
    const wait = () => {
      if (beaten) return;
      bird.disableBody(true, true);
      espera = 0;
    };
    wait();
    level.onRespawn(wait);
    rebotable(bird, () => true, beat);
    level.onUpdate((_time, delta) => {
      if (swipes(level, bird)) {
        beat();
        pum(level);
      }
      if (beaten) return;
      if (bird.body.enable) {
        // Out the other side, as far off screen as it came in.
        if (pantalla && hacia * (bird.x - x) >= WIDTH + 60) {
          bird.disableBody(true, true);
          espera = VUELVE_MS;
        }
        return;
      }
      if (pantalla) {
        if (level.rules.quieto) return;
        espera -= delta;
        if (!chimangoEntra(espera, { x, y }, panda)) return;
      } else {
        const ahead = x - panda.x;
        if (ahead <= 0 || ahead > CHIMANGO_SIGHT) return;
      }
      bird.enableBody(true, x, y, true, true).setVelocityX(hacia * SPEED * velocidad);
      grito(level);
    });
  }
}
