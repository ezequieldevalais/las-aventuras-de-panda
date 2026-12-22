// The rules of where a Fuga de gas goes, each broken on an invented level.
import { expect, test } from 'vitest';
import { fuegoDe, type Level } from './level';
import { control, rama, VACIO } from './level.fixture';

const puntos = (...x: number[]) => [...VACIO.puntosDeControl, ...x];
const techo: Level['techo'] = [[0, 200]];
const delPiso = { x: 3000, y: 470, punta: 'arriba' as const };
const delTecho = { x: 3000, y: 300, punta: 'abajo' as const };
const pared: Partial<Level> = { suelo: [[0, 470], [3000, 400]] };
const deLaPared = { x: 3000, y: 435, punta: 'izquierda' as const };

test('el fuego mide 140 de largo y 36 de ancho, y sale de la boca hacia donde apunta', () => {
  expect(fuegoDe(delPiso)).toEqual({ x: 2982, y: 330, width: 36, height: 140 });
  expect(fuegoDe(delTecho)).toEqual({ x: 2982, y: 300, width: 36, height: 140 });
  expect(fuegoDe(deLaPared)).toEqual({ x: 2860, y: 417, width: 140, height: 36 });
  expect(fuegoDe({ ...deLaPared, punta: 'derecha' })).toEqual({ x: 3000, y: 417, width: 140, height: 36 });
});

test('una Fuga de gas sale del piso, de la pared o de un caño que baja del techo', () => {
  expect(control({ fugas: [delPiso] })).not.toThrow();
  expect(control({ techo, fugas: [delTecho] })).not.toThrow();
  expect(control({ ...pared, fugas: [deLaPared] })).not.toThrow();
  // Over a Pozo.
  expect(control({ techo, fugas: [{ ...delTecho, x: 3065 }], pozos: [{ x: 3000, width: 130 }], puntosDeControl: puntos(2800) })).not.toThrow();
});

test.each<[string, Partial<Level>, string]>([
  ['del piso, en el aire', { fugas: [{ ...delPiso, y: 400 }] }, 'Fuga at 3000 comes out of nothing'],
  ['del techo, sin techo', { fugas: [delTecho] }, 'Fuga at 3000 comes out of nothing'],
  ['de la pared, lejos de ella', { ...pared, fugas: [{ ...deLaPared, x: 2950 }] }, 'Fuga at 2950 comes out of nothing'],
  ['de la pared, más alta que ella', { ...pared, fugas: [{ ...deLaPared, y: 410 }] }, 'Fuga at 3000 comes out of nothing'],
  ['junto a un Punto de control', { fugas: [delPiso], puntosDeControl: puntos(2890) }, 'respawn at 2890'],
  ['sobre un Atún del camino', { fugas: [delPiso], atunes: [{ x: 3040, y: 440 }] }, 'Atún at 3040 is a trap'],
  ['del piso, sin lugar para esperar antes de un Pozo', { fugas: [delPiso], pozos: [{ x: 3100, width: 130 }], puntosDeControl: puntos(2700) }, 'no room to wait and jump at the Fuga at 3000'],
  ['del piso, debajo de un apoyo', { fugas: [delPiso], platforms: [rama(3100)] }, 'no room to wait and jump at the Fuga at 3000'],
  ['donde Panda se cruza con una Liebre', { fugas: [delPiso], liebres: [3300] }, 'Liebre at 3300 comes out of'],
  ['en la Arena', { width: 32560, fugas: [{ ...delPiso, x: 31700 }], cajas: [10000, 20000, 31300], puntosDeControl: puntos(31300), arena: { x: 31350, jefe: 'condor' } }, 'the Arena is not clear'],
])('el control rechaza una Fuga de gas %s', (_what, changes, error) => {
  expect(control(changes)).toThrow(error);
});

test('una Fuga de gas a otra altura no molesta a un Punto de control', () => {
  expect(control({ suelo: [[0, 470], [2000, 330]], platforms: [{ ...rama(1760, 400), kind: 'saliente' }], techo: [[0, -300]], fugas: [{ x: 2100, y: -200, punta: 'abajo' }], puntosDeControl: puntos(2100) })).not.toThrow();
});
