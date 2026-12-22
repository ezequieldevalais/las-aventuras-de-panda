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

const estorbo = (kind: string) => tarde.estorbos.find((e) => e.kind === kind)!.x;
const [cortadora] = tarde.cortadoras;
const [fogon] = tarde.fogones;

test.each([
  ['Cortadora sobre un Estorbo', { cortadoras: [{ fromX: estorbo('pino'), toX: estorbo('pino') + 150 }] }, /Cortadora/],
  ['Fogón sobre un Estorbo', { fogones: [estorbo('tronco')] }, /Fogón/],
  ['Cortadora junto a un Fogón', { fogones: [cortadora.toX + 200] }, /Cortadora|Fogón/],
  ['Fogón encima de un Arbusto', { arbustos: [{ x: fogon + 30 }] }, /Fogón/],
  ['Atún del camino en un Fogón', { atunes: [{ x: fogon, y: 440 }] }, /Atún/],
  ['Atún del camino en el paso de una Cortadora', { atunes: [{ x: cortadora.toX, y: 440 }] }, /Atún/],
])('el control del nivel rechaza: %s', (_what, changes, error) => {
  expect(() => defineLevel('prueba', { ...tarde, ...changes })).toThrow(error);
});

const noche = LEVELS[2];
const [rio] = noche.aguas;

test('el río de la noche es largo, con su Punto de control justo antes', () => {
  expect(rio.width).toBeGreaterThan(2 * lago.width);
  expect(noche.puntosDeControl.some((x) => x < rio.x && rio.x - x <= 400)).toBe(true);
});

test('una roca cuenta como apoyo para cruzar el Agua', () => {
  const sinRocas = () => defineLevel('prueba', { ...noche, rocas: [] });
  expect(sinRocas).toThrow(/cannot jump/);
});

// Un salto llega a unos 137 px; el control deja margen y cuenta lo que se hunde el tronco.
test.each([
  ['360, a un salto del tronco', 360, false],
  ['340, justo de más porque el tronco se hunde', 340, true],
  ['300, demasiado alta', 300, true],
])('subir a una roca en %s', (_what, y, falla) => {
  const rocas = noche.rocas.map((r, i) => (i === 0 ? { ...r, y } : r));
  const control = () => defineLevel('prueba', { ...noche, rocas });
  if (falla) expect(control).toThrow(/cannot jump/);
  else expect(control).not.toThrow();
});
