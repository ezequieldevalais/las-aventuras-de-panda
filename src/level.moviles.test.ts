// The rules of a trepada on Plataformas móviles, out of the Agua, each broken on an invented level.
import { expect, test } from 'vitest';
import { plataformaEn, type Level, type PlataformaMovil } from './level';
import { control } from './level.fixture';

const losa = (x: number, y: number, changes: Partial<PlataformaMovil> = {}) => ({ kind: 'losa' as const, x, y, width: 120, seconds: 5, ...changes });
const repisa = (x: number, y: number, width: number) => ({ kind: 'saliente' as const, x, y, width, colgante: true });

// Up from 470 to a path at 50 that starts at 3000: one that goes sideways, a still one and an ascensor.
const LATERAL = losa(2300, 365, { dx: 160 });
const QUIETO = repisa(2640, 260, 120);
const ASCENSOR = losa(2850, 130, { dy: 110 });
const caldera = (changes: Partial<Level> = {}): Partial<Level> => ({
  suelo: [[0, 470], [3000, 50]],
  techo: [[0, 100], [2200, -400]],
  platforms: [QUIETO],
  plataformasMoviles: [LATERAL, ASCENSOR],
  ...changes,
});

test('una Plataforma móvil va y vuelve en una vuelta, y su desfase dice dónde empieza', () => {
  const p = losa(100, 200, { dx: 160, dy: 40 });
  expect(plataformaEn(p, 0)).toEqual({ x: 100, y: 200 });
  expect(plataformaEn(p, 2.5)).toEqual({ x: 260, y: 240 });
  expect(plataformaEn(p, 1.25).x).toBeCloseTo(180);
  expect(plataformaEn(p, 5).x).toBeCloseTo(100);
  expect(plataformaEn({ ...p, desfase: 0.5 }, 0)).toEqual({ x: 260, y: 240 });
});

test('una trepada sobre Plataformas móviles necesita cada uno de sus apoyos', () => {
  expect(control(caldera())).not.toThrow();
  expect(control(caldera({ platforms: [] }))).toThrow('the path is cut after 3000');
  expect(control(caldera({ plataformasMoviles: [ASCENSOR] }))).toThrow('the path is cut after 3000');
  expect(control(caldera({ plataformasMoviles: [LATERAL] }))).toThrow('the path is cut after 3000');
});

test.each<[string, Partial<Level>, string]>([
  // Near enough only at the very tip of its way, for about half a second: with 10 px less it does.
  ['un momento para saltar demasiado corto', { platforms: [repisa(2705, 260, 115)] }, 'the path is cut'],
  ['un ascensor que no baja lo suficiente', { plataformasMoviles: [LATERAL, { ...ASCENSOR, y: 100, dy: 30 }] }, 'the path is cut'],
  ['un ascensor que no sube lo suficiente', { plataformasMoviles: [LATERAL, { ...ASCENSOR, y: 190, dy: 50 }] }, 'the path is cut'],
  ['una a la que no se llega', { plataformasMoviles: [LATERAL, ASCENSOR, losa(3500, -200)] }, 'Plataforma móvil at 3500 is out of reach'],
  ['una sin lugar arriba en una punta de su recorrido', { techo: [[0, 100], [2200, -400], [2560, 180], [2590, -400]] }, 'no room over the Plataforma móvil at 2300'],
  ['una que se mete en la roca', { plataformasMoviles: [LATERAL, { ...ASCENSOR, dx: 60 }] }, 'Plataforma móvil at 2850 goes into the ground'],
  ['Pinchos en su recorrido', { pinchos: [{ x: 2980, y: 150, width: 20, height: 50, punta: 'izquierda' }], plataformasMoviles: [LATERAL, { ...ASCENSOR, width: 145 }] }, 'Pinchos at 2980 are on the apoyo at 2850'],
  ['dos con vueltas de distinta duración', { plataformasMoviles: [LATERAL, { ...ASCENSOR, seconds: 4 }] }, 'must share their turn'],
])('el control rechaza %s', (_what, changes, error) => {
  expect(control(caldera(changes))).toThrow(error);
});

// Two that go to and fro over a still one, the second one starting at `desfase`.
const cruce = (x: number, desfase: number) =>
  control(caldera({ platforms: [repisa(2780, 155, 200)], plataformasMoviles: [losa(2250, 365, { dx: 160, desfase: 0.5 }), losa(x, 260, { dx: 160, desfase })] }));

test('entre dos que se mueven de costado, se salta cuando se acercan', () => {
  expect(cruce(2600, 0)).not.toThrow();
  expect(cruce(2600, 0.5)).toThrow('the path is cut');
});

test('el momento para saltar cuenta lo que se mueve la otra mientras Panda está en el aire', () => {
  // Near enough for 0.8 s if she landed the moment she jumps; by the time she comes down, it is leaving.
  expect(cruce(2625, 0)).not.toThrow();
  expect(cruce(2635, 0)).toThrow('the path is cut');
});
