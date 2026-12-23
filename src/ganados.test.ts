import { expect, test } from 'vitest';
import { crearGanados } from './ganados';

function memoria() {
  const datos = new Map<string, string>();
  return { getItem: (key: string) => datos.get(key) ?? null, setItem: (key: string, value: string) => void datos.set(key, value) };
}

test('un Nivel ganado sigue ganado al volver a abrir el juego', () => {
  const almacen = memoria();
  const ganados = crearGanados(almacen);
  expect(ganados.tiene(1)).toBe(false);
  ganados.ganar(1);
  expect([0, 1, 2, 3].map(crearGanados(almacen).tiene)).toEqual([false, true, false, false]);
});

test('ganar no borra lo que se ganó en otra pestaña', () => {
  const almacen = memoria();
  const [una, otra] = [crearGanados(almacen), crearGanados(almacen)];
  una.ganar(0);
  otra.ganar(2);
  expect([0, 2].map(crearGanados(almacen).tiene)).toEqual([true, true]);
});

const falla = () => {
  throw new Error('SecurityError');
};

test.each([
  ['que falla', { getItem: falla, setItem: falla }],
  ['que no está', undefined],
  ['con basura', { getItem: () => '{', setItem: falla }],
])('con un almacenamiento %s se recuerda mientras la página esté abierta', (_, almacen) => {
  const ganados = crearGanados(almacen);
  expect(ganados.tiene(3)).toBe(false);
  ganados.ganar(3);
  expect(ganados.tiene(3)).toBe(true);
});
