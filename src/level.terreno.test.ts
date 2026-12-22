// The rules of the ground's heights, each broken on an invented level.
import { expect, test } from 'vitest';
import { alturaEn, defineLevel, type Level } from './level';
import { control, rama, VACIO } from './level.fixture';

const puntos = (...x: number[]) => [...VACIO.puntosDeControl, ...x];
const saliente = (x: number) => ({ ...rama(x, 400), kind: 'saliente' as const });

// A Pozo at 3000 between banks at these heights.
const pozo = (width: number, izquierda: number, derecha: number) => ({
  suelo: [[0, izquierda], [3000 + width, derecha]] as Level['suelo'],
  pozos: [{ x: 3000, width }],
  puntosDeControl: puntos(2800),
});

test.each([
  ['parejo', 170, 400, 400],
  ['que sube un Escalón', 140, 400, 330],
  ['que baja un Escalón', 190, 330, 400],
  ['que baja dos', 200, 330, 470],
])('un Pozo %s se salta', (_what, width, izquierda, derecha) => {
  expect(control(pozo(width, izquierda, derecha))).not.toThrow();
});

test.each([
  ['parejo, demasiado ancho', 180, 400, 400, 'too wide'],
  ['que sube un Escalón, demasiado ancho', 160, 400, 330, 'too wide'],
  ['que sube dos', 100, 400, 260, 'too wide'],
  ['que baja dos, demasiado ancho', 220, 330, 470, 'too wide'],
  ['parejo, que se cruza caminando', 60, 400, 400, 'walk'],
  ['que baja un Escalón, que se cruza caminando', 145, 330, 400, 'walk'],
  ['que baja dos, que se cruza caminando', 180, 330, 470, 'walk'],
])('el control rechaza un Pozo %s', (_what, width, izquierda, derecha, error) => {
  expect(control(pozo(width, izquierda, derecha))).toThrow(error);
});

// A wall of two Escalones at 3000.
const pared: Level['suelo'] = [[0, 470], [3000, 330]];

test('un Escalón se sube de un salto, y dos con un apoyo en el medio', () => {
  expect(control({ suelo: [[0, 470], [3000, 400]] })).not.toThrow();
  expect(control({ suelo: pared, platforms: [saliente(2760)] })).not.toThrow();
  expect(control({ suelo: pared, platforms: [rama(2500, 370), rama(2780, 270)] })).not.toThrow();
});

test.each<[string, Partial<Level>]>([
  ['una pared sin apoyo', { suelo: pared }],
  ['una pared con el apoyo demasiado lejos', { suelo: pared, platforms: [saliente(2600)] }],
  ['una pared con el apoyo del otro lado', { suelo: pared, platforms: [saliente(3010)] }],
  // From the Rama, the top of the wall in between is out of reach.
  ['una pared más alta que lo que hay a sus dos lados', { suelo: [[0, 400], [3000, 260], [3060, 400]] }],
])('el control rechaza un camino cortado por %s', (_what, changes) => {
  expect(control(changes)).toThrow(/the path is cut after 3000/);
});

// Two Ramas cross over a hollow, from 3000 to 3800; only the Saliente climbs out of it.
const hondonada: Level['suelo'] = [[0, 330], [3000, 470], [3800, 330]];
const puente = [rama(3120, 330, 220), rama(3460, 330, 220)];

test('una hondonada con un Saliente deja salir', () => {
  expect(control({ suelo: hondonada, platforms: [...puente, saliente(3560)] })).not.toThrow();
});

test('el control rechaza una hondonada sin Saliente, aunque haya un puente por arriba', () => {
  expect(control({ suelo: hondonada, platforms: puente })).toThrow('no way out of 3000');
});

test('el control rechaza una hondonada cuya salida queda detrás de un Derrumbe', () => {
  const derrumbe = { kind: 'derrumbe' as const, x: 3400 };
  // Up the Saliente to the bridge, over the Derrumbe and on by the last Rama; for who falls before it, nothing leads back.
  const platforms = [rama(3120, 330, 160), saliente(3130), rama(3590, 330, 100)];
  expect(control({ suelo: hondonada, platforms, estorbos: [derrumbe] })).toThrow('no way out of 3450');
});

// Past the Camita, a hollow behind a wall she can only just get over: too much to ask of the path, but it may happen.
test.each<[string, Partial<Level>]>([
  ['alto', { suelo: [[0, 390], [31500, 260], [31540, 470]] }],
  ['largo', { suelo: [[0, 470], [31500, 260], [31540, 470]], platforms: [rama(31100, 350)] }],
])('el control rechaza un lugar sin salida al que solo se llega con un salto muy %s', (_what, changes) => {
  expect(control(changes)).toThrow('no way out of 31540');
});

test('un lugar sin salida al que ningún salto llega no molesta', () => {
  expect(control({ suelo: [[0, 400], [31500, 260], [31540, 470]] })).not.toThrow();
  expect(control({ suelo: [[0, 470], [31500, 260], [31540, 470]], platforms: [rama(31040, 350)] })).not.toThrow();
});

// Each case passes on the first ground and not on the second: it is measured from the ground it has.
const plano = (y: number): Level['suelo'] => [[0, y]];
const orilla = (x: number, izquierda: number, derecha: number): Level['suelo'] => [[0, izquierda], [x, derecha]];
const agua: Partial<Level> = {
  aguas: [{ x: 5000, width: 600 }],
  plataformasMoviles: [{ kind: 'kayak', x: 5100, y: 340, width: 100, dx: 40, seconds: 3 }],
  rocas: [{ x: 5360, y: 400, width: 100 }],
  puntosDeControl: puntos(4800),
};
const sector: Partial<Level> = {
  sectoresDeRamas: [{ x: 7000, width: 1000 }],
  platforms: [rama(7110, 390), rama(7410, 390), rama(7710, 390)],
  puntosDeControl: puntos(6800),
};

test.each<[string, Partial<Level>, Level['suelo'], Level['suelo'], string]>([
  ['la orilla de donde sale el Agua', agua, orilla(5600, 400, 400), orilla(5600, 470, 400), 'cannot jump up from 5000'],
  ['la orilla a la que llega el Agua', agua, orilla(5600, 400, 400), orilla(5600, 400, 260), 'cannot jump up from 5360'],
  ['la orilla de donde salen las Ramas', { ...sector, platforms: [rama(7110, 330), ...sector.platforms!.slice(1)] }, orilla(8000, 400, 400), orilla(8000, 470, 400), 'cannot be crossed'],
  ['la orilla a la que llegan las Ramas', sector, orilla(8000, 400, 330), orilla(8000, 400, 260), 'cannot be crossed'],
  ['un Derrumbe', { estorbos: [{ kind: 'derrumbe', x: 3000 }], platforms: [rama(2750, 370), rama(2750, 290, 150)] }, plano(470), plano(400), 'cannot be climbed'],
  ['un Atún sobre un Estorbo', { estorbos: [{ kind: 'tronco', x: 3000 }], atunes: [{ x: 3000, y: 380 }] }, plano(470), plano(400), 'is on top of something'],
  ['un Churro', { churros: [{ x: 3000, y: 160 }] }, plano(330), plano(470), 'Churro at 3000 is out of reach'],
  ['un Churro bajo tierra', { churros: [{ x: 3000, y: 440 }] }, plano(470), plano(400), 'Churro at 3000 is out of reach'],
  ['un Secreto', { secreto: { x: 500, y: 160, kind: 'lentes' } }, plano(330), plano(470), 'Secreto at 500 is out of reach'],
  ['un Atún sobre una planta', { thorns: [3000], atunes: [{ x: 3000, y: 300 }] }, plano(470), plano(330), 'trap'],
  ['un Atún bajo tierra', { atunes: [{ x: 3000, y: 440 }] }, plano(470), plano(400), 'under the ground'],
])('se mide desde el suelo que tiene: %s', (_what, changes, bien, mal, error) => {
  expect(control({ ...changes, suelo: bien })).not.toThrow();
  expect(control({ ...changes, suelo: mal })).toThrow(error);
});

test('sobre el Agua, un Atún se mide desde el Agua y no desde la orilla', () => {
  expect(control({ ...agua, suelo: plano(400), atunes: [{ x: 5170, y: 350 }] })).not.toThrow();
});

test('un Churro que solo se alcanza desde una Rama floja no vale', () => {
  const churros = [{ x: 3090, y: 200 }];
  expect(control({ churros, platforms: [rama(3000)] })).not.toThrow();
  expect(control({ churros, platforms: [{ ...rama(3000), floja: true }] })).toThrow('out of reach');
});

test.each(['día', 'tarde', 'noche'] as const)('el control rechaza en %s un llano de más de 1.500 px sin Escalón, apoyo ni Agua', (name) => {
  // An Escalón up or down every 1450 px.
  const suelo = Array.from({ length: 22 }, (_, i): [number, number] => [i * 1450, [470, 400, 330][i % 3]]);
  const puntosDeControl = [9900, 20000];
  const nivel = (changes: Partial<Level>) => () =>
    defineLevel(name, { ...VACIO, puntosDeControl, cajas: puntosDeControl, suelo, ...changes });
  expect(nivel({})).not.toThrow();
  const llano = suelo.filter(([x]) => x !== 2900);
  expect(nivel({ suelo: llano })).toThrow('nothing but flat ground from 1450 to 4350');
  // A Pozo does not break it, an apoyo does.
  expect(nivel({ suelo: llano, pozos: [{ x: 3000, width: 130 }], puntosDeControl: [2800, ...puntosDeControl] })).toThrow('nothing but flat ground');
  expect(nivel({ suelo: llano, platforms: [rama(2900, 300)] })).not.toThrow();
});

test('la altura del suelo también se responde a la izquierda del nivel', () => {
  expect(alturaEn(control({})(), -50)).toBe(470);
});
