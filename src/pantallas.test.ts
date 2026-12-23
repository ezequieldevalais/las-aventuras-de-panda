import { expect, test } from 'vitest';
import { pantalla, revisar } from './pantallas';

test('la Pantalla 1 es El claro: cerrada, de una pantalla, con tres Gatitos y sin nada de los niveles', () => {
  const p = pantalla(1);
  expect([p.width, p.top, p.inicio]).toEqual([960, 0, 100]);
  expect(p.ground).toEqual([{ fromX: 0, toX: 960, y: 470 }]);
  expect(p.platforms.map(({ x, y, width }) => [x, y, width])).toEqual([[100, 350, 260], [600, 350, 260], [350, 230, 260]]);
  expect(p.gatitos).toHaveLength(3);
  expect([p.cajas, p.atunes, p.churros, p.pozos, p.arena, p.secreto]).toEqual([[], [], [], [], undefined, undefined]);
});

test('la Pantalla 2 es La escalera, con el primer Niño', () => {
  const p = pantalla(2);
  expect([p.gatitos.length, p.ninos.length]).toEqual([3, 1]);
  expect(p.platforms.map((a) => a.y)).toEqual([350, 230, 110]);
});

test('la Pantalla 3 es El puente: los primeros Topos y el Churro', () => {
  const p = pantalla(3);
  expect([p.gatitos.length, p.ninos.length, p.topos.length]).toEqual([2, 1, 2]);
  expect(p.churros).toHaveLength(1);
});

test('la Pantalla 4 es El nido, con los primeros Teros', () => {
  const p = pantalla(4);
  expect([p.gatitos.length, p.topos.length, p.teros.length]).toEqual([2, 1, 2]);
  expect(p.churros).toEqual([]);
});

test('la Pantalla 5 es Las dos torres, con las primeras Chaquetas amarillas', () => {
  const p = pantalla(5);
  expect([p.gatitos.length, p.ninos.length, p.chaquetas.length]).toEqual([2, 2, 2]);
});

test('después de la última Pantalla hecha se repite la 1', () => {
  expect(pantalla(6)).toEqual(pantalla(1));
});

test.each([1, 2, 3, 4, 5])('la Pantalla %i pasa la revisión', (n) => {
  expect(() => revisar(pantalla(n))).not.toThrow();
});

test('la revisión rechaza un apoyo inalcanzable', () => {
  const p = pantalla(1);
  const alto = { kind: 'rama' as const, x: 400, y: 60, width: 100 };
  expect(() => revisar({ ...p, platforms: [...p.platforms, alto] })).toThrow('el apoyo en 400');
});

test('la revisión rechaza un Enemigo sin apoyo', () => {
  const p = pantalla(1);
  expect(() => revisar({ ...p, gatitos: [{ fromX: 420, toX: 560, y: 350 }] })).toThrow('sin apoyo');
});

test('la revisión rechaza un Enemigo a menos de 200 px de Panda', () => {
  const p = pantalla(1);
  expect(() => revisar({ ...p, gatitos: [{ fromX: 200, toX: 280 }] })).toThrow('demasiado cerca');
});

test.each([
  ['un Tero', { teros: [{ x: 150, y: 400 }] }],
  ['una Chaqueta', { chaquetas: [{ x: 150, y: 400 }] }],
  ['un Topo', { topos: [250] }],
])('la revisión rechaza %s a menos de 200 px de Panda', (_, enemigos) => {
  expect(() => revisar({ ...pantalla(1), ...enemigos })).toThrow('demasiado cerca');
});
