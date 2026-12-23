import Phaser from 'phaser';
import { CLAWS, PALETTE, PANDA } from '../art/panda';
import { animate } from '../art/texture';
import { JUMP_SPEED, SPEED } from '../level';
import { salto } from '../sounds';

export function animationKey(name: string, wings: boolean, pompuda = false) {
  return `panda-${name}${wings ? '-alas' : ''}${pompuda ? '-pompuda' : ''}`;
}

export class Panda extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd: { A: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key };

  // Set by a feature: jump pressed while in the air.
  onAirJump?: () => void;
  // Set by a feature: she has the Alas de vampiro.
  wings = false;
  // Set by a feature: her fur stands on end.
  pompuda = false;
  // Set by a feature: time for the Lavado.
  lavado = false;
  private action = '';
  private actionUntil = 0;
  private wasOnGround = true;
  private jumpPressed = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    drawTextures(scene);
    super(scene, x, y, 'panda-idle-0');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(10).setCollideWorldBounds(true);
    this.body!.setSize(52, 52).setOffset(18, 12);
    this.cursors = scene.input.keyboard!.createCursorKeys();
    this.wasd = scene.input.keyboard!.addKeys('A,D') as Panda['wasd'];
    // The event, not JustDown: releasing before the next frame clears that flag.
    for (const key of ['SPACE', 'UP']) {
      scene.input.keyboard!.on(`keydown-${key}`, (event: KeyboardEvent) => {
        if (!event.repeat) this.jumpPressed = true;
      });
    }
  }

  control(enabled: boolean) {
    const { left, right } = this.cursors;
    // Cleared every frame, even without control, so no press waits for it to come back.
    const jump = this.jumpPressed;
    this.jumpPressed = false;
    if (!enabled) return;
    const dir = Number(right.isDown || this.wasd.D.isDown) - Number(left.isDown || this.wasd.A.isDown);
    this.setVelocityX(dir * SPEED);
    if (dir) this.setFlipX(dir < 0);
    this.animateMove(dir);

    if (!jump) return;
    if (this.body!.blocked.down) {
      this.setVelocityY(-JUMP_SPEED);
      salto(this.scene);
    } else this.onAirJump?.();
  }

  // On a support with nothing pressed. A Plataforma móvil carrying her does not count as moving.
  get still() {
    const { left, right } = this.cursors;
    return this.body!.blocked.down && !this.jumpHeld && ![left, right, this.wasd.A, this.wasd.D].some((key) => key.isDown);
  }

  get jumpHeld() {
    return this.cursors.space.isDown || this.cursors.up.isDown;
  }

  // A short animation that takes over from moving: land, swipe, hurt or flap.
  act(action: 'land' | 'swipe' | 'hurt' | 'flap', ms: number) {
    this.action = action;
    this.actionUntil = this.scene.time.now + ms;
  }

  private animateMove(dir: number) {
    const onGround = this.body!.blocked.down;
    if (onGround && !this.wasOnGround) this.act('land', 120);
    this.wasOnGround = onGround;

    const vy = this.body!.velocity.y;
    let name = onGround ? (dir ? 'walk' : 'idle') : vy < 0 ? 'jump' : this.wings && this.jumpHeld ? 'glide' : 'fall';
    if (name === 'idle' && this.lavado) name = 'wash';
    // Leaving the ground cuts a landing short.
    if (this.scene.time.now < this.actionUntil && (onGround || this.action !== 'land')) name = this.action;
    // Without the Alas de vampiro there is no flapping.
    if (name === 'flap' && !this.wings) name = 'jump';
    this.playKeepingPace(animationKey(name, this.wings, this.pompuda));
  }

  // Bristling or calming down carries on mid-stride: the warning flickers too fast to start over each time.
  private playKeepingPace(key: string) {
    const { currentAnim, currentFrame, accumulator } = this.anims;
    const other = currentAnim?.key.replace('-pompuda', '') === key.replace('-pompuda', '') && currentAnim.key !== key;
    if (!other) return void this.play(key, true);
    this.play({ key, startFrame: currentFrame!.index - 1 });
    this.anims.accumulator = accumulator;
  }

  sleepAt(x: number, y: number) {
    (this.body as Phaser.Physics.Arcade.Body).enable = false;
    this.setFlipX(false).setPosition(x, y).play(animationKey('settle', this.wings)).chain(animationKey('sleep', this.wings));
  }
}

export function drawTextures(scene: Phaser.Scene) {
  for (const [name, { frames, rate, repeat }] of Object.entries(PANDA)) animate(scene, name, frames, PALETTE, rate, repeat);
  animate(scene, 'panda-claws', [CLAWS], PALETTE, 1);
}
