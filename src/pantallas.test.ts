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

test('después de la última Pantalla hecha se repite la 1', () => {
  expect(pantalla(3)).toEqual(pantalla(1));
});

test.each([1, 2])('la Pantalla %i pasa la revisión', (n) => {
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
