// The rules of a level taller than the screen and of its trepadas, each broken on an invented level.
import { expect, test } from 'vitest';
import { fondoEn, HEIGHT, miraEn, type Level } from './level';
import { control, VACIO } from './level.fixture';

const puntos = (...x: number[]) => [...VACIO.puntosDeControl, ...x];
const saliente = (x: number, y: number, width: number) => ({ kind: 'saliente' as const, x, y, width });
const repisa = (x: number, y: number, width: number) => ({ ...saliente(x, y, width), colgante: true });

// Up from 470 to a path at 50 that starts at 3000.
const APOYOS = [repisa(2650, 365, 180), repisa(2370, 260, 200), repisa(2680, 155, 200)];
const trepada = (changes: Partial<Level> = {}): Partial<Level> => ({
  suelo: [[0, 470], [3000, 50]],
  techo: [[0, 100], [2200, -400]],
  platforms: APOYOS,
  ...changes,
});

test('un nivel con techo llega hasta donde llega su roca, y sin techo mide una pantalla', () => {
  expect(control(trepada())().top).toBe(-400);
  expect(control()().top).toBe(0);
  expect(control({ techo: [[0, 100]] })().top).toBe(0);
});

test('sin techo no se puede trepar por encima de la pantalla', () => {
  expect(control(trepada({ techo: [] }))).toThrow('out of range');
});

test.each([0, 1, 2])('una trepada necesita cada uno de sus apoyos: %i', (i) => {
  expect(control(trepada({ platforms: APOYOS.filter((_, j) => j !== i) }))).toThrow('the path is cut after 3000');
});

test.each<[string, Partial<Level>, string]>([
  ['un apoyo al que no se llega', { platforms: [...APOYOS, repisa(3500, -200, 150)] }, 'apoyo at 3500 is out of reach'],
  ['un apoyo sin lugar para pararse y saltar', { techo: [[0, 100], [2200, -30], [2900, -400]] }, 'no room over the apoyo at 2680'],
  ['Pinchos donde Panda se para', { pinchos: [{ x: 2980, y: 110, width: 20, height: 50, punta: 'izquierda' }], platforms: [...APOYOS.slice(0, 2), repisa(2780, 155, 220)] }, 'Pinchos at 2980 are on the apoyo at 2780'],
  ['un Punto de control entre dos alturas', { puntosDeControl: puntos(3000) }, 'respawn at 3000'],
  ['un Saliente apoyado sobre un Escalón', { platforms: [...APOYOS, saliente(2900, -40, 200)] }, 'Saliente at 2900 does not stand'],
])('en una trepada, el control rechaza %s', (_what, changes, error) => {
  expect(control(trepada())).not.toThrow();
  expect(control(trepada(changes))).toThrow(error);
});

test('caerse de una trepada no puede dejar a Panda sin salida', () => {
  // In along a path at 330: the floor below is out of reach of the first apoyo.
  const suelo: Level['suelo'] = [[0, 330], [2300, 470], [3000, 50]];
  const platforms = [repisa(2370, 230, 200), repisa(2700, 140, 200)];
  expect(control(trepada({ suelo, platforms }))).toThrow('no way out of 2300');
  expect(control(trepada({ suelo, platforms: [...platforms, repisa(2650, 365, 180), repisa(2370, 320, 150)] }))).not.toThrow();
});

// A gap far wider than a jump, with two apoyos over it.
const negro = (platforms: Level['platforms']) => control({ techo: [[0, 0]], pozos: [{ x: 3000, width: 500 }], puntosDeControl: puntos(2800), platforms });

test('un Pozo ancho se pasa trepando', () => {
  expect(negro([repisa(3100, 390, 120), repisa(3300, 390, 120)])).not.toThrow();
  expect(negro([])).toThrow('Pozo at 3000 is too wide');
  expect(negro([repisa(3100, 390, 120)])).toThrow('the path is cut after 3220');
});

test('unos Pinchos de la pared solo molestan a un Punto de control si están a su altura', () => {
  const pincho = (y: number) => ({ x: 2980, y, width: 20, height: 50, punta: 'izquierda' as const });
  const conPunto = (y: number, x: number) => control(trepada({ pinchos: [pincho(y)], puntosDeControl: puntos(x) }));
  expect(conPunto(410, 2900)).toThrow('respawn at 2900');
  expect(conPunto(200, 2900)).not.toThrow();
  // Under the edge of the path above.
  expect(conPunto(60, 3100)).not.toThrow();
});

test('la duración mínima cuenta el zigzag de una trepada', () => {
  expect(control({ width: 31400 })).toThrow('under 2 minutes');
  expect(control(trepada({ width: 31400 }))).not.toThrow();
});

test('caer en un Pozo cuenta debajo de la pantalla; en uno de altura, 400 px debajo de su borde más bajo', () => {
  const alto = control(trepada({ pozos: [{ x: 3500, width: 130 }], puntosDeControl: puntos(3300) }))();
  expect(fondoEn(alto, 3565)).toBe(450);
  expect(fondoEn(alto, 3300)).toBe(HEIGHT + 40);
  const desparejo = control({ suelo: [[0, 470], [2000, 400], [3130, 330]], pozos: [{ x: 3000, width: 130 }], puntosDeControl: puntos(2800) })();
  expect(fondoEn(desparejo, 3065)).toBe(HEIGHT + 40);
});

test('la cámara mira el último apoyo mientras Panda salta, y la sigue si cae o si vuela', () => {
  expect(miraEn(50, 50)).toBe(50);
  expect(miraEn(50, -80)).toBe(50);
  // Fallen 100 below it.
  expect(miraEn(50, 150)).toBe(150);
  // With the Alas, 300 up: a jump is 137.
  expect(miraEn(50, -250)).toBeCloseTo(-113, 0);
});
