import type Phaser from 'phaser';
import type { Level } from '../level';
import type { LevelScene } from '../scenes/LevelScene';
import { envelope, tone } from '../sounds';

// One original loop per level and one for the Jefes, one step per entry: MIDI notes, 0 is a rest.
export type Melody = { type: OscillatorType; stepMs: number; notes: number[] };
const MELODIES: Record<Level['name'], Melody> = {
  día: {
    type: 'triangle',
    stepMs: 190,
    notes: [72, 76, 79, 76, 81, 79, 76, 0, 77, 81, 84, 81, 79, 0, 76, 0, 74, 77, 81, 77, 79, 76, 72, 0, 74, 76, 77, 74, 72, 0, 67, 0],
  },
  tarde: {
    type: 'triangle',
    stepMs: 340,
    notes: [65, 69, 72, 0, 74, 72, 69, 0, 70, 74, 77, 0, 76, 72, 0, 0, 69, 72, 76, 0, 74, 70, 67, 0, 69, 67, 64, 0, 65, 0, 0, 0],
  },
  noche: {
    type: 'sine',
    stepMs: 480,
    notes: [69, 0, 76, 0, 72, 0, 0, 0, 67, 0, 74, 0, 71, 0, 0, 0, 65, 0, 72, 0, 69, 0, 67, 0, 64, 0, 71, 0, 69, 0, 0, 0],
  },
  cueva: {
    type: 'triangle',
    stepMs: 420,
    notes: [50, 0, 0, 57, 0, 53, 0, 0, 51, 0, 0, 58, 0, 55, 0, 0, 50, 0, 62, 0, 60, 0, 57, 0, 55, 0, 53, 0, 51, 0, 0, 0],
  },
};
// The same for every Jefe: a low, restless line.
const JEFE: Melody = {
  type: 'square',
  stepMs: 150,
  notes: [45, 45, 57, 45, 46, 45, 55, 0, 45, 45, 57, 45, 60, 58, 57, 0, 50, 50, 62, 50, 51, 50, 60, 0, 52, 0, 56, 0, 59, 62, 64, 0],
};
// Below the quietest effect.
const VOLUME = 0.04;

// The notes still sounding, to cut them short.
const ringing = new Set<OscillatorNode>();
export const hush = () => ringing.forEach((osc) => osc.stop());

// Kept outside the scene: the choice survives restarts and level changes.
let off = false;
// On the window, so that M also works on the pause screen.
window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'm' || event.repeat) return;
  off = !off;
  if (off) hush();
});

function pluck(ctx: AudioContext, type: OscillatorType, note: number, seconds: number) {
  const hz = 440 * 2 ** ((note - 69) / 12);
  const osc = tone(ctx, type, [hz, hz], seconds);
  osc.connect(envelope(ctx, seconds, VOLUME, 0.02));
  ringing.add(osc);
  osc.onended = () => ringing.delete(osc);
}

// Loops `melody` while the scene runs, silent with the music off.
export function play(level: LevelScene, { type, stepMs, notes }: Melody, muted = () => false) {
  const { context } = level.sound as Phaser.Sound.WebAudioSoundManager;
  let step = 0;
  // shortcut: notes land on frame ticks (~16 ms jitter); schedule ahead on the audio clock if it is heard.
  // The scene's clock: it stops with the pause and is cleared on restart.
  return level.time.addEvent({
    delay: stepMs,
    loop: true,
    callback: () => {
      const note = notes[step++ % notes.length];
      if (note && !off && !muted()) pluck(context, type, note, (stepMs / 1000) * 1.5);
    },
  });
}

export default function music(level: LevelScene) {
  // The scene's emitter outlives restarts: off first, so it is added once.
  level.events.off('pause', hush).on('pause', hush);
  const fighting = () => !!level.rules.pelea?.golpes;
  let jefe = false;
  level.onUpdate(() => {
    // Panda is asleep.
    if (level.rules.won) hush();
    // Started with the fight, so that it starts from its first note.
    if (jefe || !fighting()) return;
    jefe = true;
    play(level, JEFE, () => !fighting());
  });
  // Not over the Show's nor the Jefe's.
  play(level, MELODIES[level.layout.name], () => level.rules.won || level.rules.inShow || fighting());
}
