import { BACK, FRONT, PALETTE } from '../art/caja';
import { animate } from '../art/texture';
import { swipeArea } from '../enemy';
import { animationKey } from '../entities/panda';
import { alturaEn, GROUND_Y, START_X } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { bufido } from '../sounds';
import { addZone } from '../zone';

// How far past the Caja she lands.
const OUT = 70;

// Cajas: Panda starts in one. She gets in the first time she reaches another and hops out; without Corazones
// she comes out of the last.
export default function cajas(level: LevelScene) {
  animate(level, 'caja', [BACK], PALETTE, 1);
  animate(level, 'caja-frente', [FRONT], PALETTE, 1);
  const { rules, panda } = level;
  const body = panda.body as Phaser.Physics.Arcade.Body;

  // Into the Caja at x (unless she is already inside), a moment there, and out.
  const hopThrough = (x: number, front: Phaser.GameObjects.Image, inside: boolean) => {
    body.enable = false;
    // Where her sprite stands on this Caja's ground.
    const standingY = alturaEn(level.layout, x)! - 32;
    // Over Panda while she is in it, under her the rest of the time.
    front.setDepth(11);
    panda.setFlipX(false).play(animationKey('idle', rules.wings));
    // A hop: across in x while going up and down.
    const jump = (toX: number, delay: number, height: number, done: () => void, onUpdate?: () => void) => {
      const halfMs = height * 3;
      level.tweens.add({ targets: panda, x: toX, delay, duration: halfMs * 2, onUpdate, onComplete: done });
      // Two steps, not a yoyo: she may come in from mid-air and has to end on the path.
      level.tweens.chain({
        targets: panda,
        delay,
        tweens: [
          { y: standingY - height, duration: halfMs, ease: 'Quad.easeOut' },
          { y: standingY, duration: halfMs, ease: 'Quad.easeIn' },
        ],
      });
    };
    // Out trying to scare: high, bristled, claws first and with a bufido. Only a gesture: the rules don't know.
    const out = () => {
      const claws = level.add.image(0, 0, 'panda-claws-0').setDepth(11).setVisible(false);
      const scare = () => {
        const area = swipeArea(panda);
        claws.setPosition(area.centerX, area.centerY).setVisible(true);
      };
      // The delayed tween's first update is the take-off.
      const takeOff = () => {
        if (claws.visible) return scare();
        panda.play(animationKey('jump', rules.wings, true));
        bufido(level);
        scare();
      };
      const land = () => {
        claws.destroy();
        panda.play(animationKey('idle', rules.wings));
        front.setDepth(3);
        body.enable = true;
        body.reset(x + OUT, standingY);
        // reset() clears it until the next physics step: a jump pressed before that would flap.
        body.blocked.down = true;
        rules.leaveCaja();
      };
      jump(x + OUT, 400, 110, land, takeOff);
    };
    if (inside) out();
    else jump(x, 0, 50, out);
  };

  for (const x of [START_X, ...level.layout.cajas]) {
    const ground = alturaEn(level.layout, x)!;
    level.add.image(x, ground, 'caja-0').setOrigin(0.5, 1).setDepth(2);
    const front = level.add.image(x, ground, 'caja-frente-0').setOrigin(0.5, 1).setDepth(3);
    // As tall as the level, so no jump or flap goes over it.
    // She never gets back into the one at the start.
    if (x !== START_X)
      addZone(level, x, GROUND_Y / 2, 40, GROUND_Y, () => {
        if (rules.reachCaja(x)) hopThrough(x, front, false);
      });
    if (rules.inCaja && x === rules.puntoDeControlX) {
      panda.setPosition(x, ground - 32);
      hopThrough(x, front, true);
    }
  }
}
