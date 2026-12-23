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

// Panda hurt: "fffh!", a sharp hiss.
export function bufido(scene: Phaser.Scene) {
  const ctx = audio(scene);
  const seconds = 0.45;
  const sharp = ctx.createBiquadFilter();
  sharp.type = 'highpass';
  sharp.frequency.setValueAtTime(3500, ctx.currentTime);
  sharp.frequency.linearRampToValueAtTime(1800, ctx.currentTime + seconds);
  sharp.connect(envelope(ctx, seconds, 0.35));
  noise(ctx, seconds).connect(sharp);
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

// Panda landing on a bastón of the Mochilero: "clac", light metal.
export function clac(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'square', [1500, 1350], 0.05).connect(envelope(ctx, 0.05, 0.12, 0.002));
  tone(ctx, 'triangle', [2700, 2600], 0.2).connect(envelope(ctx, 0.2, 0.2, 0.002));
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

// A defeated Chaqueta amarilla: a buzz that dies out.
export function zumbido(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'sawtooth', [240, 190, 260, 60], 0.35).connect(envelope(ctx, 0.35, 0.15));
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

// One lick of the Lavado: "slp", barely there.
export function slp(scene: Phaser.Scene) {
  const ctx = audio(scene);
  const seconds = 0.09;
  const wet = ctx.createBiquadFilter();
  wet.type = 'bandpass';
  wet.Q.value = 4;
  wet.frequency.setValueAtTime(900, ctx.currentTime);
  wet.frequency.linearRampToValueAtTime(2400, ctx.currentTime + seconds);
  wet.connect(envelope(ctx, seconds, 0.07));
  noise(ctx, seconds).connect(wet);
}

// Picking up an Atún: "tin", a small bell.
export function tin(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'sine', [1900, 1900], 0.15).connect(envelope(ctx, 0.15, 0.2, 0.005));
}

// A bubble popping: "plop".
export function plop(scene: Phaser.Scene, volume = 0.25) {
  const ctx = audio(scene);
  tone(ctx, 'sine', [320, 1100], 0.09).connect(envelope(ctx, 0.09, volume, 0.008));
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

// A Fuga de gas about to burn: a soft hiss that swells for as long as the warning lasts. `near`, from 0 to 1.
export function silbido(scene: Phaser.Scene, near: number) {
  const ctx = audio(scene);
  const seconds = 1;
  const leak = ctx.createBiquadFilter();
  leak.type = 'bandpass';
  leak.Q.value = 0.8;
  leak.frequency.setValueAtTime(1800, ctx.currentTime);
  leak.frequency.linearRampToValueAtTime(3000, ctx.currentTime + seconds);
  leak.connect(envelope(ctx, seconds, 0.12 * near, seconds * 0.7));
  noise(ctx, seconds).connect(leak);
}

// Its gas catching fire: a low whoosh.
export function fogonazo(scene: Phaser.Scene, near: number) {
  const ctx = audio(scene);
  const seconds = 1.2;
  const muffle = ctx.createBiquadFilter();
  muffle.type = 'lowpass';
  muffle.frequency.setValueAtTime(900, ctx.currentTime);
  muffle.frequency.linearRampToValueAtTime(250, ctx.currentTime + seconds);
  muffle.connect(envelope(ctx, seconds, 0.25 * near, 0.08));
  noise(ctx, seconds).connect(muffle);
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

// The Perro about to charge: a low growl that trembles.
export function grunido(scene: Phaser.Scene) {
  const ctx = audio(scene);
  tone(ctx, 'sawtooth', [90, 130, 85, 140, 80, 150, 110], 0.7).connect(envelope(ctx, 0.7, 0.25));
}

// One bark: "¡guau!".
export function ladrido(scene: Phaser.Scene) {
  const ctx = audio(scene);
  const mouth = ctx.createBiquadFilter();
  mouth.type = 'bandpass';
  mouth.Q.value = 2;
  mouth.frequency.setValueAtTime(500, ctx.currentTime);
  mouth.frequency.linearRampToValueAtTime(1100, ctx.currentTime + 0.08);
  mouth.frequency.linearRampToValueAtTime(400, ctx.currentTime + 0.22);
  mouth.connect(envelope(ctx, 0.22, 0.7));
  tone(ctx, 'sawtooth', [220, 420, 160], 0.22).connect(mouth);
}

// The Veterinario showing up: a thunderclap that rolls away.
export function trueno(scene: Phaser.Scene) {
  const ctx = audio(scene);
  const seconds = 1.6;
  const muffle = ctx.createBiquadFilter();
  muffle.type = 'lowpass';
  muffle.frequency.setValueAtTime(1000, ctx.currentTime);
  muffle.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + seconds);
  muffle.connect(envelope(ctx, seconds, 0.7, 0.03));
  noise(ctx, seconds).connect(muffle);
}
