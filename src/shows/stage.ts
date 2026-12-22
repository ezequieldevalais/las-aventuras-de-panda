import type Phaser from 'phaser';
import { PAISAJES } from '../art/paisaje';
import type { LevelScene } from '../scenes/LevelScene';

type Puppet = Phaser.GameObjects.Sprite;
type Prop = Phaser.GameObjects.GameObject;

// The top of what is under her feet, so she does not perform in mid air. Over nothing solid, where she is.
export function floorUnder(level: LevelScene, x: number, feet: number) {
  const tops = (level.solids.getChildren() as Phaser.GameObjects.Rectangle[])
    .filter((s) => Math.abs(s.x - x) <= s.width / 2 && s.y - s.height / 2 >= feet - 4)
    .map((s) => s.y - s.height / 2);
  return tops.length ? Math.min(...tops) : feet;
}

type Spark = {
  key?: string;
  tint?: number;
  // How far it travels.
  dx?: number;
  dy?: number;
  ms?: number;
  scale?: number;
  depth?: number;
};

// What a Show puts on screen besides the puppet. `clear` takes it all away, also halfway through.
export function stage(level: LevelScene, puppet: Puppet) {
  const props = new Set<Prop>();
  const tweens = new Set<Phaser.Tweens.BaseTween>();
  const timers: Phaser.Time.TimerEvent[] = [];
  let over = false;
  let lastGhost = 0;

  const keep = <T extends Prop>(prop: T) => (props.add(prop), prop);
  // Phaser cannot remove one that is already over.
  const track = (added: Phaser.Tweens.BaseTween) => {
    tweens.add(added);
    added.once('complete', () => tweens.delete(added));
  };
  const tween = (config: Phaser.Types.Tweens.TweenBuilderConfig) => track(level.tweens.add(config));
  // For a prop that is gone once it fades.
  const fade = (prop: Prop, config: object) => {
    keep(prop);
    tween({ targets: prop, ...config, onComplete: () => (props.delete(prop), prop.destroy()) });
  };

  const spark = (x: number, y: number, { key = 'estrella', tint = 0xffffff, dx = 0, dy = 0, ms = 600, scale = 1, depth = 11 }: Spark = {}) =>
    fade(level.add.image(x, y, `${key}-0`).setTint(tint).setDepth(depth).setScale(scale), {
      x: x + dx,
      y: y + dy,
      angle: key === 'nota' ? 20 : 180,
      alpha: { value: 0, ease: 'Quad.easeIn' },
      duration: ms,
    });

  return {
    keep,
    tween,
    fade,
    spark,
    chain: (config: object) => track(level.tweens.chain(config)),
    at: (ms: number, fn: () => void) => void timers.push(level.time.delayedCall(ms, fn)),
    every: (ms: number, fn: () => void) => void timers.push(level.time.addEvent({ delay: ms, loop: true, callback: fn })),
    // Every frame; the Pausa stops it too.
    frame: (fn: (delta: number) => void) => level.onUpdate((_time, delta) => void (over || fn(delta))),

    // Sparks flying out all around, from a bit off so that they do not hide what is there.
    burst(x: number, y: number, count: number, reach: number, tints: number[], more: Spark = {}) {
      for (let i = 0; i < count; i++) {
        const turn = (i / count) * Math.PI * 2;
        const far = reach * (0.6 + Math.random() * 0.4);
        const [dx, dy] = [Math.cos(turn) * far, Math.sin(turn) * far];
        spark(x + dx * 0.4, y + dy * 0.4, { ...more, tint: tints[i % tints.length], dx: dx * 0.6, dy: dy * 0.6 });
      }
    },

    // A circle that opens and vanishes.
    ring(x: number, y: number, radius: number, color: number, ms = 400) {
      fade(level.add.circle(x, y, radius).setStrokeStyle(4, color).setDepth(9).setScale(0.1), { scale: 1, alpha: 0, duration: ms });
    },

    dust(x: number, y: number, count = 1, color = 0xe4d3b4) {
      for (let i = 0; i < count; i++) {
        const puff = level.add.circle(x + (Math.random() - 0.5) * 16, y + (Math.random() - 0.5) * 6, 4 + Math.random() * 5, color, 0.8).setDepth(9);
        fade(puff, { x: puff.x + (Math.random() - 0.5) * 50, y: puff.y - Math.random() * 18, scale: 1.8, alpha: 0, duration: 450 });
      }
    },

    // What she leaves behind when moving fast, for every frame: it says whether it was time for another one.
    ghost(tint: number) {
      if (level.time.now - lastGhost < 25) return false;
      lastGhost = level.time.now;
      const { x, y, texture, flipX, angle, scaleX } = puppet;
      fade(level.add.image(x, y, texture.key).setFlipX(flipX).setAngle(angle).setScale(scaleX, 1).setTintFill(tint).setAlpha(0.45).setDepth(9), {
        alpha: 0,
        duration: 320,
      });
      return true;
    },

    shake(ms: number, force: number) {
      const camera = level.cameras.main;
      const { x, y, width, height } = camera.worldView;
      // The sky stops at the edges of the screen: this shows past them instead of the page's colour.
      const [sky] = PAISAJES[level.layout.name].sky;
      if (sky !== undefined) keep(level.add.rectangle(x - 20, y - 20, width + 40, height + 40, sky).setOrigin(0).setDepth(-51));
      camera.shake(ms, force);
    },

    // Everything behind her goes darker.
    dim(alpha: number, ms = 400) {
      const { x, y, width, height } = level.cameras.main.worldView;
      const dark = keep(level.add.rectangle(x, y, width, height, 0x0c0820).setOrigin(0).setDepth(8).setAlpha(0));
      tween({ targets: dark, alpha, duration: ms });
      return dark;
    },

    clear() {
      over = true;
      for (const each of [...tweens, ...timers]) each.remove();
      for (const prop of props) prop.destroy();
    },
  };
}
