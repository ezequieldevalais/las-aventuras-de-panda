// The rules of the Cueva's techo and its Pinchos, each broken on an invented level.
import { expect, test } from 'vitest';
import { defineLevel, techoEn, type Level } from './level';
import { control, rama, VACIO } from './level.fixture';

const puntos = (...x: number[]) => [...VACIO.puntosDeControl, ...x];
// A roof at 200 that comes down to `y` between 2900 and 3300.
const bajo = (y: number): Level['techo'] => [[0, 200], [2900, y], [3300, 200]];

test('el techo es roca: cada pedazo tiene su altura', () => {
  const level = control({ techo: bajo(300) })();
  expect(level.roof).toEqual([
    { fromX: 0, toX: 2900, y: 200 },
    { fromX: 2900, toX: 3300, y: 300 },
    { fromX: 3300, toX: 31600, y: 200 },
  ]);
  expect([2899, 2900, 3300].map((x) => techoEn(level, x))).toEqual([200, 300, 200]);
});

test('un nivel sin techo no tiene roca arriba', () => {
  const level = control()();
  expect(level.roof).toEqual([]);
  expect(techoEn(level, 3000)).toBe(-Infinity);
});

const pozo = { pozos: [{ x: 3000, width: 130 }], puntosDeControl: puntos(2500) };
test.each<[string, Partial<Level>, number, number, string]>([
  ['para caminar', {}, 350, 360, 'too low to walk'],
  ['para saltar un Pozo', pozo, 270, 280, 'no room to jump at 3000'],
  ['para subir un Escalón', { suelo: [[0, 470], [3000, 400]] }, 200, 210, 'no room to jump at 3000'],
  ['para pararse y saltar en un apoyo', { platforms: [rama(3000, 400)] }, 205, 215, 'no room over the apoyo at 3000'],
  ['para bajar un Escalón caminando', { suelo: [[0, 400], [2900, 470]] }, 330, 345, 'no room to walk off at 2900'],
])('el techo deja lugar %s', (_what, changes, bien, mal, error) => {
  expect(control({ ...changes, techo: bajo(bien) })).not.toThrow();
  expect(control({ ...changes, techo: bajo(mal) })).toThrow(error);
});

test('el control rechaza un techo desordenado', () => {
  expect(control({ techo: [[100, 200]] })).toThrow('from 0 on, in path order');
  expect(control({ techo: [[0, 200], [3000, 100], [2000, 200]] })).toThrow('from 0 on, in path order');
});

test('un Atún o un Churro no pueden quedar dentro del techo', () => {
  expect(control({ techo: bajo(300), atunes: [{ x: 3000, y: 290 }] })).toThrow('Atún at 3000 is in the rock');
  expect(control({ techo: bajo(300), churros: [{ x: 3000, y: 290 }] })).toThrow('Churro at 3000 is in the rock');
});

const colgados = { x: 2950, y: 300, width: 300, height: 20, punta: 'abajo' as const };
// On the wall of two Escalones at 3000, with the Saliente that climbs it.
const pared: Partial<Level> = { suelo: [[0, 470], [3000, 330]], platforms: [{ ...rama(2760, 400), kind: 'saliente' }] };
const deLaPared = { x: 2980, y: 415, width: 20, height: 50, punta: 'izquierda' as const };
// The wall of a drop at 3000, facing right.
const bajada: Partial<Level> = { suelo: [[0, 330], [3000, 470]] };
const alaDerecha = { ...deLaPared, x: 3000, punta: 'derecha' as const };

test('los Pinchos salen del techo y de las paredes', () => {
  expect(control({ techo: bajo(300), pinchos: [colgados] })).not.toThrow();
  expect(control({ ...pared, pinchos: [deLaPared] })).not.toThrow();
  expect(control({ ...bajada, pinchos: [alaDerecha] })).not.toThrow();
});

test.each<[string, Partial<Level>, string]>([
  ['en el aire, debajo del techo', { techo: bajo(300), pinchos: [{ ...colgados, y: 310 }] }, 'out of no rock'],
  ['que pasan de largo el techo bajo', { techo: bajo(300), pinchos: [{ ...colgados, width: 400 }] }, 'out of no rock'],
  ['sin techo', { pinchos: [colgados] }, 'out of no rock'],
  ['lejos de la pared', { ...pared, pinchos: [{ ...deLaPared, x: 2970 }] }, 'out of no rock'],
  ['más altos que la pared', { ...pared, pinchos: [{ ...deLaPared, y: 320 }] }, 'out of no rock'],
  ['del lado de adentro de la pared', { ...bajada, pinchos: [{ ...alaDerecha, punta: 'izquierda' }] }, 'out of no rock'],
  ['que tapan el paso', { techo: bajo(300), pinchos: [{ ...colgados, height: 110 }] }, 'block the way'],
  ['junto a un Punto de control', { techo: bajo(300), pinchos: [colgados], puntosDeControl: puntos(3390) }, 'respawn at 3390'],
  ['junto a un Atún', { ...pared, pinchos: [deLaPared], atunes: [{ x: 2940, y: 440 }] }, 'Atún at 2940 is a trap'],
])('el control rechaza Pinchos %s', (_what, changes, error) => {
  expect(control(changes)).toThrow(error);
});

test('un Atún puede estar en el camino debajo de los Pinchos', () => {
  expect(control({ techo: bajo(300), pinchos: [colgados], atunes: [{ x: 3000, y: 440 }] })).not.toThrow();
});

// Escalones every 1450 px, but for one flat stretch from 1450 to 4350.
const suelo = Array.from({ length: 22 }, (_, i): [number, number] => [i * 1450, [470, 400, 330][i % 3]]).filter(([x]) => x !== 2900);
const nivel = (changes: Partial<Level>) => () =>
  defineLevel('cueva', { ...VACIO, puntosDeControl: [9900, 20000], cajas: [9900, 20000], suelo, ...changes });

test('un cambio de altura del techo corta un llano', () => {
  expect(nivel({ techo: [[0, 100]] })).toThrow('nothing but flat ground from 1450 to 4350');
  expect(nivel({ techo: [[0, 100], [2900, 50]] })).not.toThrow();
});

test('lo que todavía no está hecho puede ser llano, y el nivel corto; lo hecho se mide igual', () => {
  expect(control({ width: 31000, hechoHasta: 11000 })).not.toThrow();
  expect(nivel({ suelo: [[0, 470], [1400, 400]], hechoHasta: 2800 })).not.toThrow();
  expect(nivel({ suelo: [[0, 470], [1400, 400]], hechoHasta: 4350 })).toThrow('nothing but flat ground from 1400 to 4350');
});
