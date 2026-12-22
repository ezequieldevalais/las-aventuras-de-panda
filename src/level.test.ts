import { expect, test } from 'vitest';
import { defineLevel, LEVELS } from './level';

const tarde = LEVELS[1];
const [lago] = tarde.aguas;

test('la tarde tiene un tramo de Agua, que corta el camino', () => {
  expect(tarde.ground.some(({ toX }) => toX === lago.x)).toBe(true);
  expect(tarde.ground.some(({ fromX }) => fromX === lago.x + lago.width)).toBe(true);
});

test('cada tramo de Agua necesita un Punto de control justo antes', () => {
  const puntosDeControl = tarde.puntosDeControl.filter((x) => x < lago.x - 400 || x > lago.x);
  expect(() => defineLevel('prueba', { ...tarde, puntosDeControl })).toThrow(/Punto de control before the Agua/);
});

test('el Agua no se cruza si falta una Plataforma móvil', () => {
  const plataformasMoviles = tarde.plataformasMoviles.filter((_, i) => i !== 2);
  expect(() => defineLevel('prueba', { ...tarde, plataformasMoviles })).toThrow(/cannot jump/);
});

test('el Agua no se cruza si una Plataforma móvil queda demasiado alta', () => {
  const plataformasMoviles = tarde.plataformasMoviles.map((p, i) => (i === 1 ? { ...p, y: 300 } : p));
  expect(() => defineLevel('prueba', { ...tarde, plataformasMoviles })).toThrow(/cannot jump/);
});

test('entre apoyos siempre queda Agua: no se cruza caminando', () => {
  const plataformasMoviles = tarde.plataformasMoviles.map((p, i) => (i === 0 ? { ...p, width: p.width + 80 } : p));
  expect(() => defineLevel('prueba', { ...tarde, plataformasMoviles })).toThrow(/walk/);
});

test.each([
  ['Cortadora sobre un Estorbo', { cortadoras: [{ fromX: 13700, toX: 13850 }] }, /Cortadora/],
  ['Fogón sobre un Estorbo', { fogones: [1500] }, /Fogón/],
  ['Cortadora junto a un Fogón', { fogones: [19300], cortadoras: [{ fromX: 18930, toX: 19080 }] }, /Cortadora|Fogón/],
])('el control del nivel rechaza una %s', (_what, changes, error) => {
  expect(() => defineLevel('prueba', { ...tarde, ...changes })).toThrow(error);
});
