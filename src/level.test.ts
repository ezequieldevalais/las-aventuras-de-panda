import { expect, test } from 'vitest';
import { defineLevel, LEVELS, START_X } from './level';

const tarde = LEVELS[1];
const [lago] = tarde.aguas;

test('la tarde tiene un tramo de Agua, que corta el camino', () => {
  expect(tarde.ground.some(({ toX }) => toX === lago.x)).toBe(true);
  expect(tarde.ground.some(({ fromX }) => fromX === lago.x + lago.width)).toBe(true);
});

test('cada tramo de Agua necesita un Punto de control justo antes', () => {
  const puntosDeControl = tarde.puntosDeControl.filter((x) => x < lago.x - 400 || x > lago.x);
  expect(() => defineLevel('tarde', { ...tarde, puntosDeControl })).toThrow(/Punto de control before the Agua/);
});

test('el Agua no se cruza si falta una Plataforma móvil', () => {
  const plataformasMoviles = tarde.plataformasMoviles.filter((_, i) => i !== 2);
  expect(() => defineLevel('tarde', { ...tarde, plataformasMoviles })).toThrow(/cannot jump/);
});

test('el Agua no se cruza si una Plataforma móvil queda demasiado alta', () => {
  const plataformasMoviles = tarde.plataformasMoviles.map((p, i) => (i === 1 ? { ...p, y: 300 } : p));
  expect(() => defineLevel('tarde', { ...tarde, plataformasMoviles })).toThrow(/cannot jump/);
});

test('entre apoyos siempre queda Agua: no se cruza caminando', () => {
  const plataformasMoviles = tarde.plataformasMoviles.map((p, i) => (i === 0 ? { ...p, width: p.width + 80 } : p));
  expect(() => defineLevel('tarde', { ...tarde, plataformasMoviles })).toThrow(/walk/);
});

const estorbo = (kind: string) => tarde.estorbos.find((e) => e.kind === kind)!.x;
const [cortadora] = tarde.cortadoras;
const [fogon] = tarde.fogones;

test.each([
  ['Cortadora sobre un Estorbo', { cortadoras: [{ fromX: estorbo('derrumbe'), toX: estorbo('derrumbe') + 150 }] }, /Cortadora/],
  ['Fogón sobre un Estorbo', { fogones: [estorbo('tronco')] }, /Fogón/],
  ['Cortadora junto a un Fogón', { fogones: [cortadora.toX + 200] }, /Cortadora|Fogón/],
  ['Fogón encima de un Arbusto', { arbustos: [{ x: fogon + 30 }] }, /Fogón/],
  ['Atún del camino en un Fogón', { atunes: [{ x: fogon, y: 440 }] }, /Atún/],
  ['Atún del camino en el paso de una Cortadora', { atunes: [{ x: cortadora.toX, y: 440 }] }, /Atún/],
])('el control del nivel rechaza: %s', (_what, changes, error) => {
  expect(() => defineLevel('tarde', { ...tarde, ...changes })).toThrow(error);
});

test('ningún Punto de control reaparece a Panda encima de una Chaqueta amarilla', () => {
  const con = (dx: number) => () =>
    defineLevel('tarde', { ...tarde, chaquetas: [{ x: tarde.puntosDeControl[1] + dx, y: 420 }] });
  expect(con(100)).toThrow(/respawn/);
  expect(con(-100)).toThrow(/respawn/);
  expect(con(150)).not.toThrow();
});

const noche = LEVELS[2];
const [rio] = noche.aguas;

test('el río de la noche es largo, con su Punto de control justo antes', () => {
  expect(rio.width).toBeGreaterThan(2 * lago.width);
  expect(noche.puntosDeControl.some((x) => x < rio.x && rio.x - x <= 400)).toBe(true);
});

test('una roca cuenta como apoyo para cruzar el Agua', () => {
  const sinRocas = () => defineLevel('noche', { ...noche, rocas: [] });
  expect(sinRocas).toThrow(/cannot jump/);
});

// Un salto llega a unos 137 px; el control deja margen y cuenta lo que se hunde el tronco.
test.each([
  ['360, a un salto del tronco', 360, false],
  ['340, justo de más porque el tronco se hunde', 340, true],
  ['300, demasiado alta', 300, true],
])('subir a una roca en %s', (_what, y, falla) => {
  const rocas = noche.rocas.map((r, i) => (i === 0 ? { ...r, y } : r));
  const control = () => defineLevel('noche', { ...noche, rocas });
  if (falla) expect(control).toThrow(/cannot jump/);
  else expect(control).not.toThrow();
});

test('un hueco de 70 px entre apoyos todavía se cruza caminando', () => {
  const [kayak, tabla] = tarde.plataformasMoviles;
  // Widens the first kayak until, at its nearest, only 70 px separate it from the tabla.
  const width = tabla.x - kayak.x - kayak.dx! - 70;
  const plataformasMoviles = tarde.plataformasMoviles.map((p) => (p === kayak ? { ...p, width } : p));
  expect(() => defineLevel('tarde', { ...tarde, plataformasMoviles })).toThrow(/walk/);
});

test('cada nivel tiene claramente más amenazas que el anterior', () => {
  const amenazas = (l: typeof tarde) =>
    [l.pozos, l.thorns, l.gatitos, l.teros, l.arbustos.filter((a) => a.walk), l.bandurrias.flat(), l.ninos, l.chimangos, l.cortadoras, l.fogones]
      .reduce((total, lista) => total + lista.length, 0);
  const [dia, deTarde, deNoche] = LEVELS.map(amenazas);
  expect(deTarde).toBeGreaterThanOrEqual(dia + 10);
  expect(deNoche).toBeGreaterThanOrEqual(deTarde + 10);
});

// The apoyos of the tramo that leads to the Derrumbe at x.
const tramoHasta = (l: typeof tarde, x: number) => l.platforms.filter((p) => p.x < x && x - p.x < 800);

const derrumbes = tarde.estorbos.filter((e) => e.kind === 'derrumbe');

test('la tarde tiene dos Derrumbes', () => {
  expect(derrumbes).toHaveLength(2);
});

test.each([
  ['primer', 0, 2],
  ['segundo', 1, 3],
])('el %s tramo de la tarde necesita cada uno de sus árboles', (_cual, i, arboles) => {
  const { x } = derrumbes[i];
  const tramo = tramoHasta(tarde, x);
  expect(new Set(tramo.map((p) => p.x)).size).toBe(arboles);
  for (const rama of tramo) {
    const platforms = tarde.platforms.filter((p) => p !== rama);
    expect(() => defineLevel('tarde', { ...tarde, platforms })).toThrow('cannot be climbed');
  }
});

test('a la noche hay tres tramos, con las tres alturas y peligro debajo de alguno', () => {
  const tramos = noche.estorbos
    .filter((e) => e.kind === 'derrumbe')
    .map(({ x }) => tramoHasta(noche, x));
  expect(tramos.map((t) => t.length)).toEqual([3, 4, 3]);
  expect(new Set(tramos.flat().map((p) => p.y)).size).toBe(3);
  expect(noche.pozos.some((z) => tramos.flat().some((p) => p.x < z.x + z.width && p.x + p.width > z.x))).toBe(true);
});

test.each(LEVELS)('las Cajas de $name están en los Puntos de control más cercanos a un tercio y a dos tercios', (level) => {
  const nearest = (third: number) => {
    const at = START_X + ((level.bedX - START_X) * third) / 3;
    return [...level.puntosDeControl].sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0];
  };
  expect(level.cajas).toEqual([nearest(1), nearest(2)]);
});

test.each([
  ['un nivel con una sola Caja', [tarde.cajas[0]], /two Cajas/],
  ['una Caja fuera de un Punto de control', [tarde.cajas[0], tarde.cajas[1] + 10], /Caja at .* Punto de control/],
  ['las dos Cajas en el mismo lugar', [tarde.cajas[0], tarde.cajas[0]], /different and in path order/],
  ['las Cajas en orden inverso', [tarde.cajas[1], tarde.cajas[0]], /different and in path order/],
])('el control del nivel rechaza: %s', (_what, cajas, error) => {
  expect(() => defineLevel('tarde', { ...tarde, cajas })).toThrow(error);
});
