import { expect, test } from 'vitest';
import type { Level } from './level';
import { control, rama, VACIO } from './level.fixture';

const piedra = (x: number) => ({ kind: 'piedra' as const, x });
const derrumbe = (x: number) => ({ kind: 'derrumbe' as const, x });
const puntos = (...x: number[]) => [...VACIO.puntosDeControl, ...x];

test.each<[string, Partial<Level>]>([
  ['un Punto de control', { puntosDeControl: puntos(3000) }],
  ['una Planta con espinas', { thorns: [3100] }],
  ['el paseo de un Gatito bebé', { gatitos: [{ fromX: 2900, toX: 3100 }] }],
  ['un Arbusto', { arbustos: [{ x: 3030 }] }],
  ['una Bandurria', { bandurrias: [[{ fromX: 3050, toX: 3100 }]] }],
  ['un Atún del camino', { atunes: [{ x: 3000, y: 440 }] }],
])('un Estorbo no puede estar sobre %s', (_what, changes) => {
  expect(control({ estorbos: [piedra(3000)] })).not.toThrow();
  expect(control({ estorbos: [piedra(3000)], ...changes })).toThrow('is on top of something');
});

test('un Estorbo no puede estar pegado a un Pozo', () => {
  const pozo = { pozos: [{ x: 3100, width: 100 }], puntosDeControl: puntos(2850) };
  expect(control({ ...pozo, estorbos: [piedra(3000)] })).toThrow('too close to a Pozo');
});

test('un Estorbo no puede estar bajo un apoyo', () => {
  expect(control({ estorbos: [piedra(3000)], platforms: [rama(2900)] })).toThrow('under a platform');
});

const ramaBaja = rama(2750);
const ramaAlta = rama(2750, 290, 150);

test.each([
  ['sin Ramas', [], false],
  ['solo con la Rama baja', [ramaBaja], false],
  ['solo con la Rama alta, fuera de alcance desde el suelo', [ramaAlta], false],
  ['con la Rama alta lejos de la baja', [rama(2550, 370, 30), ramaAlta], false],
  ['subiendo de Rama en Rama', [ramaBaja, ramaAlta], true],
])('un Derrumbe se pasa sin Alas de vampiro %s', (_how, platforms, passable) => {
  const check = control({ estorbos: [derrumbe(3000)], platforms });
  if (passable) expect(check).not.toThrow();
  else expect(check).toThrow('cannot be climbed');
});

// A tramo of two Ramas; the second one hangs over the hazard at 3200.
const tramo = [rama(2900, 370, 120), rama(3100)];
const pozo = { x: 3200, width: 130 };

test.each<[string, Partial<Level>]>([
  ['un Pozo', { pozos: [pozo] }],
  ['una Planta con espinas', { thorns: [3250] }],
  ['un Pozo en el hueco entre las dos', { pozos: [{ x: 3030, width: 60 }] }],
  ['unas espinas en el hueco entre las dos', { thorns: [3060] }],
])('una Rama puede estar sobre %s, con un Punto de control justo antes del tramo', (_what, peligro) => {
  // 2300 covers the Pozo, but is too far to be just before the tramo.
  const con = (...x: number[]) => control({ ...peligro, platforms: tramo, puntosDeControl: puntos(2300, ...x) });
  expect(con()).toThrow('Punto de control before the tramo');
  expect(con(2700)).not.toThrow();
});

test('un Punto de control en medio del tramo no sirve', () => {
  const check = control({ thorns: [3250], platforms: tramo, puntosDeControl: puntos(3060) });
  expect(check).toThrow('Punto de control before the tramo');
});

test('el tronco de una Rama no puede estar sobre un Pozo', () => {
  expect(control({ pozos: [pozo], platforms: [rama(3220)], puntosDeControl: puntos(3000) })).toThrow('trunk');
});
