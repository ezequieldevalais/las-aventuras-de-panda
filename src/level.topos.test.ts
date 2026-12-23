// The rules of where a Topo goes, each broken on an invented level.
import { expect, test } from 'vitest';
import type { Level } from './level';
import { control, VACIO } from './level.fixture';

const puntos = (...x: number[]) => [...VACIO.puntosDeControl, ...x];

test('un Topo sale de la tierra firme del camino', () => {
  expect(control({ topos: [3000] })).not.toThrow();
});

test.each<[string, Partial<Level>, string]>([
  ['sobre un Pozo', { topos: [3050], pozos: [{ x: 3000, width: 130 }], puntosDeControl: puntos(2800) }, 'Topo at 3050 is over a Pozo'],
  ['partido por un Escalón', { suelo: [[0, 470], [3000, 400]], topos: [3000] }, 'Topo at 3000 is over a Pozo'],
  ['junto a un Punto de control', { topos: [3000], puntosDeControl: puntos(2890) }, 'respawn at 2890'],
  ['junto a una Fuga del piso', { topos: [3100], fugas: [{ x: 3000, y: 470, punta: 'arriba' }] }, 'no room to wait and jump at the Fuga at 3000'],
  ['en la Arena', { width: 32560, topos: [31700], cajas: [10000, 20000, 31300], puntosDeControl: puntos(31300), arena: { x: 31350, jefe: 'condor' } }, 'the Arena is not clear'],
])('el control rechaza un Topo %s', (_what, changes, error) => {
  expect(control(changes)).toThrow(error);
});
