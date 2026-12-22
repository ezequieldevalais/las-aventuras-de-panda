import { expect, test } from 'vitest';
import { defineLevel, LEVELS, type Level } from './level';

// The día without its Sector de Ramas nor its Secreto, which needs its Ramas: these cases are about the path.
const [ramas] = LEVELS[0].sectoresDeRamas;
const fuera = (x: number) => x < ramas.x || x > ramas.x + ramas.width;
const dia = {
  ...LEVELS[0],
  secreto: undefined,
  sectoresDeRamas: [],
  platforms: LEVELS[0].platforms.filter((p) => fuera(p.x)),
  puntosDeControl: LEVELS[0].puntosDeControl.filter(fuera),
  chaquetas: LEVELS[0].chaquetas.filter((c) => fuera(c.x)),
};

const withEstorbos = (estorbos: Level['estorbos'], changes: Partial<Level> = {}) => () =>
  defineLevel('día', { ...dia, ...changes, estorbos });
const piedra = (x: number) => ({ kind: 'piedra' as const, x });

test.each([
  ['un Pozo', 2350],
  ['un Punto de control', 2150],
  ['una Planta con espinas', 1350],
  ['el paseo de un Gatito bebé', 1700],
  ['un Atún del camino', 350],
])('un Estorbo no puede estar sobre %s', (_what, x) => {
  expect(withEstorbos([piedra(x)])).toThrow('Estorbo');
});

const derrumbe = (x: number) => ({ kind: 'derrumbe' as const, x });
const ramaBaja = { kind: 'rama' as const, x: 18100, y: 370, width: 180 };
const ramaAlta = { kind: 'rama' as const, x: 18100, y: 290, width: 150 };

test.each([
  ['sin Ramas', [], false],
  ['solo con la Rama baja', [ramaBaja], false],
  ['solo con la Rama alta, fuera de alcance desde el suelo', [ramaAlta], false],
  ['con la Rama alta lejos de la baja', [{ ...ramaBaja, x: 17900, width: 30 }, ramaAlta], false],
  ['subiendo de Rama en Rama', [ramaBaja, ramaAlta], true],
])('un Derrumbe se pasa sin Alas de vampiro %s', (_how, platforms, passable) => {
  const control = withEstorbos([derrumbe(18350)], { platforms });
  if (passable) expect(control).not.toThrow();
  else expect(control).toThrow('cannot be climbed');
});

// The día with nothing around 17900..18500 but what each case puts there.
// 17480 is near enough for the Pozo of the cases, too far to be just before their tramo.
const lejos = [...dia.puntosDeControl, 17480];
const sobre = (platforms: Level['platforms'], changes: Partial<Level> = {}) => () =>
  defineLevel('día', { ...dia, platforms, puntosDeControl: lejos, estorbos: [], gatitos: [], teros: [], atunes: [], ...changes });
const rama = (x: number, width = 180) => ({ kind: 'rama' as const, x, y: 370, width });
const conPuntoDeControl = (x: number) => [...lejos, x];
const pozo = [...dia.pozos, { x: 18200, width: 130 }];
const espinas = [...dia.thorns, 18250];

test.each([
  ['un Pozo', { pozos: pozo }],
  ['una Planta con espinas', { thorns: espinas }],
])('una Rama puede estar sobre %s, con un Punto de control justo antes del tramo', (_what, peligro) => {
  // The tree before the one over the hazard starts the tramo.
  const tramo = [rama(17900, 120), rama(18100)];
  expect(sobre(tramo, peligro)).toThrow('Punto de control before the tramo');
  expect(sobre(tramo, { ...peligro, puntosDeControl: conPuntoDeControl(17850) })).not.toThrow();
  // One just before the second tree is in the middle of the tramo.
  expect(sobre(tramo, { ...peligro, puntosDeControl: conPuntoDeControl(18050) })).toThrow('Punto de control before the tramo');
});

test.each([
  ['un Pozo', { pozos: [...dia.pozos, { x: 18030, width: 60 }] }],
  ['una Planta con espinas', { thorns: [...dia.thorns, 18060] }],
])('%s en el hueco entre dos Ramas también pide un Punto de control antes del tramo', (_what, peligro) => {
  const tramo = [rama(17900, 120), rama(18100)];
  expect(sobre(tramo, peligro)).toThrow('Punto de control before the tramo');
  expect(sobre(tramo, { ...peligro, puntosDeControl: conPuntoDeControl(17850) })).not.toThrow();
});

test('el tronco de una Rama no puede estar sobre un Pozo', () => {
  const control = sobre([rama(18220)], { pozos: pozo, puntosDeControl: conPuntoDeControl(18000) });
  expect(control).toThrow('trunk');
});

test('un saliente sigue sin poder estar sobre un Pozo', () => {
  expect(sobre([{ ...rama(18100), kind: 'saliente' }], { pozos: pozo })).toThrow('blocks a jump');
});
