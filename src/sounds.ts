// Every sound is synthesized here with WebAudio: no audio files. The music is in features/music.ts.
import Phaser from 'phaser';

// Phaser's own context: it is already unlocked by the first key press and suspended with the game.
const audio = (scene: Phaser.Scene) => (scene.sound as Phaser.Sound.WebAudioSoundManager).context;

// A gain that fades in and out over `seconds`, plugged into the speakers.
export function envelope(ctx: AudioContext, seconds: number, volume: number, attack = seconds * 0.1) {
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(volume, now + attack);
  gain.gain.linearRampToValueAtTime(0, now + seconds);
  gain.connect(ctx.destination);
  return gain;
}

// An oscillator gliding through `pitches`, evenly spaced over `seconds`.
export function tone(ctx: AudioContext, type: OscillatorType, pitches: number[], seconds: number) {
  const osc = ctx.createOscillator();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(pitches[0], now);
  pitches.slice(1).forEach((hz, i) => {
    osc.frequency.linearRampToValueAtTime(hz, now + (seconds * (i + 1)) / (pitches.length - 1));
  });
  osc.start(now);
  osc.stop(now + seconds);
  return osc;
}

export function salto(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'square', [260, 620], 0.15).connect(envelope(ctx, 0.15, 0.08));
}

export function golpe(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'sawtooth', [900, 120], 0.12).connect(envelope(ctx, 0.12, 0.15));
}

// Panda hurt. Variant A until the user picks one by ear in bufido.html; then the others and bufidoActual go.
export function bufido(scene: Phaser.Scene) {
  bufidoA(audio(scene));
}

// A: a clear "kh" and a bright, slightly rough "fffhh".
export function bufidoA(ctx: AudioContext) {
  hiss(ctx, 0.04, 1800, 0.8); // kh
  hiss(ctx, 0.55, 4500, 0.55, { to: 2200, attack: 0.04, rough: 0.4, rate: 90 });
  growl(ctx, 0.5, 95, 0.05);
}

// B: a short spit, a hard low "kh" and a dull breath that dies fast.
export function bufidoB(ctx: AudioContext) {
  hiss(ctx, 0.08, 900, 0.9, { q: 2 }); // kh
  hiss(ctx, 0.32, 2600, 0.8, { to: 1400, attack: 0.06, q: 1 });
  growl(ctx, 0.3, 120, 0.04);
}

// C: a long, raspy, menacing one: soft "kh", torn "fffhh" sinking in pitch, more growl.
export function bufidoC(ctx: AudioContext) {
  hiss(ctx, 0.06, 2500, 0.4, { q: 1 }); // kh
  hiss(ctx, 1, 6000, 0.7, { to: 1500, attack: 0.12, q: 0.8, rough: 0.9, rate: 35 });
  growl(ctx, 1, 70, 0.12);
}

// The bufido before these variants, only for comparison.
export function bufidoActual(ctx: AudioContext) {
  hiss(ctx, 0.45, 3500, 0.35, { to: 1800, attack: 0.045 });
}

// Filtered noise gliding from `hz` to `to`: highpass, or bandpass when `q` is given.
// `rough` (0 to 1) makes the volume tremble at random, about `rate` times a second.
function hiss(
  ctx: AudioContext,
  seconds: number,
  hz: number,
  volume: number,
  { to = hz, attack = 0.005, q = 0, rough = 0, rate = 0 } = {},
) {
  const filter = ctx.createBiquadFilter();
  filter.type = q ? 'bandpass' : 'highpass';
  if (q) filter.Q.value = q;
  filter.frequency.setValueAtTime(hz, ctx.currentTime);
  filter.frequency.linearRampToValueAtTime(to, ctx.currentTime + seconds);
  noise(ctx, seconds).connect(filter);
  const out = envelope(ctx, seconds, volume, attack);
  if (!rough) return filter.connect(out);
  const tremble = ctx.createGain();
  const slow = ctx.createBiquadFilter();
  slow.type = 'lowpass';
  slow.frequency.value = rate;
  // Slowed noise is very quiet: scale it back up to swing about `rough` around 1.
  const depth = ctx.createGain();
  depth.gain.value = rough / Math.sqrt((2 * rate) / ctx.sampleRate / 3);
  noise(ctx, seconds).connect(slow).connect(depth).connect(tremble.gain);
  filter.connect(tremble).connect(out);
}

// A very faint low growl under the hiss.
function growl(ctx: AudioContext, seconds: number, hz: number, volume: number) {
  const muffle = ctx.createBiquadFilter();
  muffle.type = 'lowpass';
  muffle.frequency.value = 400;
  muffle.connect(envelope(ctx, seconds, volume));
  tone(ctx, 'sawtooth', [hz, hz * 1.15, hz * 0.8], seconds).connect(muffle);
}

// The Golpe de gatito reaching an Enemigo or a Bandurria.
export function pum(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'sine', [180, 45], 0.18).connect(envelope(ctx, 0.18, 0.6));
}

// Panda bouncing off an Enemigo, a Bandurria or a Chimango.
export function boing(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'triangle', [160, 620, 320, 520, 400], 0.3).connect(envelope(ctx, 0.3, 0.3));
}

// A defeated Gatito bebé: a tiny "miu".
export function mewito(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'triangle', [800, 1300, 900], 0.3).connect(envelope(ctx, 0.3, 0.25));
}

// A defeated Tero: a shrill two-peak screech.
export function chillido(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'square', [1700, 2600, 1800, 2700, 1400], 0.35).connect(envelope(ctx, 0.35, 0.1));
}

// A Chimango taking off: a long, rough cry that falls away.
export function grito(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'sawtooth', [1100, 1400, 1300, 1000, 600], 0.8).connect(envelope(ctx, 0.8, 0.15));
}

// A defeated Niño: "¡uaah!".
export function uaah(scene: Phaser.Scene) {
  const ctx = audio(scene);
  // The filter opens like a mouth: "u" to "a".
  const mouth = ctx.createBiquadFilter();
  mouth.type = 'bandpass';
  mouth.Q.value = 3;
  mouth.frequency.setValueAtTime(400, ctx.currentTime);
  mouth.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 0.25);
  mouth.connect(envelope(ctx, 0.7, 0.6));
  tone(ctx, 'sawtooth', [320, 480, 430, 260], 0.7).connect(mouth);
}

export function ronroneo(scene: Phaser.Scene) {
  const ctx = audio(scene);
  const seconds = 4;
  // A low buzz whose volume flutters 25 times a second.
  const flutter = ctx.createGain();
  flutter.gain.value = 0.5;
  flutter.connect(envelope(ctx, seconds, 0.6));
  // The square wave swings the gain between 0 and 1.
  const depth = ctx.createGain();
  depth.gain.value = 0.5;
  depth.connect(flutter.gain);
  tone(ctx, 'square', [25, 25], seconds).connect(depth);
  const muffle = ctx.createBiquadFilter();
  muffle.type = 'lowpass';
  muffle.frequency.value = 400;
  muffle.connect(flutter);
  tone(ctx, 'sawtooth', [55, 48], seconds).connect(muffle);
}

// Picking up an Atún: "tin", a small bell.
export function tin(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'sine', [1900, 1900], 0.15).connect(envelope(ctx, 0.15, 0.2, 0.005));
}

// Eating a Churro: "ñam", then a shimmer going up.
export function nam(scene: Phaser.Scene) {
  const ctx = audio(scene);
  // The filter opens and shuts like a mouth.
  const mouth = ctx.createBiquadFilter();
  mouth.type = 'bandpass';
  mouth.Q.value = 3;
  mouth.frequency.setValueAtTime(300, ctx.currentTime);
  mouth.frequency.linearRampToValueAtTime(1300, ctx.currentTime + 0.08);
  mouth.frequency.linearRampToValueAtTime(300, ctx.currentTime + 0.22);
  mouth.connect(envelope(ctx, 0.22, 0.6));
  tone(ctx, 'sawtooth', [240, 330, 180], 0.22).connect(mouth);
  setTimeout(() => tone(ctx, 'triangle', [700, 1400, 1100, 2000, 1700, 2800], 0.45).connect(envelope(ctx, 0.45, 0.15)), 180);
}

// White noise, already playing.
function noise(ctx: AudioContext, seconds: number) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  buffer.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1));
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.start();
  return source;
}

// An angry Bandurria: two metallic honks.
export function graznido(scene: Phaser.Scene) {
  const ctx = audio(scene);
  const honk = () => {
    const nose = ctx.createBiquadFilter();
    nose.type = 'bandpass';
    nose.frequency.value = 1100;
    nose.Q.value = 2;
    nose.connect(envelope(ctx, 0.16, 0.4));
    tone(ctx, 'square', [420, 520, 330], 0.16).connect(nose);
  };
  honk();
  setTimeout(honk, 200);
}

// Falling into the Agua: a burst of noise that gets muffled as it sinks.
export function chapuzon(scene: Phaser.Scene) {
  const ctx = audio(scene);
  const seconds = 0.5;
  const muffle = ctx.createBiquadFilter();
  muffle.type = 'lowpass';
  muffle.frequency.setValueAtTime(3000, ctx.currentTime);
  muffle.frequency.linearRampToValueAtTime(300, ctx.currentTime + seconds);
  muffle.connect(envelope(ctx, seconds, 0.4));
  noise(ctx, seconds).connect(muffle);
}
