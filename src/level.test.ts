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
  // Only those on the path: a Caja cannot go in a Sector de Ramas.
  const onPath = level.puntosDeControl.filter((x) => level.sectoresDeRamas.every((s) => x < s.x || x > s.x + s.width));
  const nearest = (third: number) => {
    const at = START_X + ((level.bedX - START_X) * third) / 3;
    return [...onPath].sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0];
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

const dia = LEVELS[0];
const [ramas] = dia.sectoresDeRamas;
const enElSector = (x: number) => x > ramas.x && x < ramas.x + ramas.width;
const control = (changes: Partial<typeof dia>) => () => defineLevel('día', { ...dia, ...changes });

test('el Sector 2 del día es de Ramas, entre las dos Cajas y sin suelo', () => {
  const [primera, segunda] = dia.cajas;
  expect(ramas.x).toBeGreaterThan(primera);
  expect(ramas.x + ramas.width).toBeLessThan(segunda);
  expect(dia.ground.every(({ fromX, toX }) => toX <= ramas.x || fromX >= ramas.x + ramas.width)).toBe(true);
});

test('un Sector de Ramas incruzable sin Alas de vampiro se rechaza', () => {
  const sinDos = dia.platforms.filter((p) => enElSector(p.x)).slice(1, 3);
  expect(control({ platforms: dia.platforms.filter((p) => !sinDos.includes(p)) })).toThrow('cannot be crossed');
});

test('un Punto de control en el aire se rechaza', () => {
  const [primera] = dia.platforms.filter((p) => enElSector(p.x));
  const enElAire = primera.x + primera.width + 40;
  expect(control({ puntosDeControl: [...dia.puntosDeControl, enElAire] })).toThrow('in the air');
});

test('demasiada distancia sin Punto de control en las Ramas se rechaza', () => {
  const [, segundo] = dia.puntosDeControl.filter(enElSector);
  const puntosDeControl = dia.puntosDeControl.filter((x) => x !== segundo);
  expect(control({ puntosDeControl })).toThrow('too long without a Punto de control');
});

test('un Sector de Ramas necesita un Punto de control justo antes', () => {
  const [antes, segunda] = dia.cajas;
  const puntosDeControl = dia.puntosDeControl.filter((x) => x !== antes);
  // The Caja that stood there moves back to the Punto de control before.
  const cajas = [Math.max(...puntosDeControl.filter((x) => x < antes)), segunda];
  expect(control({ puntosDeControl, cajas })).toThrow('before the Sector de Ramas');
});

const flojas = dia.platforms.filter((p) => p.floja);

test('el Sector de Ramas del día tiene Ramas flojas, y para cruzarlo hay que usarlas', () => {
  expect(flojas.length).toBeGreaterThan(0);
  expect(flojas.every((p) => p.kind === 'rama' && enElSector(p.x))).toBe(true);
  expect(control({ platforms: dia.platforms.filter((p) => !p.floja) })).toThrow('cannot be crossed');
});

test('un Punto de control sobre una Rama floja se rechaza', () => {
  const [{ x, width }] = flojas;
  expect(control({ puntosDeControl: [...dia.puntosDeControl, x + width / 2] })).toThrow('in the air');
});

const churrosDeRamas = dia.churros.filter(({ x }) => enElSector(x));

test('el día tiene un Churro en cada Sector de bosque y dos en el de Ramas, cada uno con su Chaqueta amarilla al lado', () => {
  const [primera, segunda] = dia.cajas;
  expect(dia.churros).toHaveLength(4);
  expect(dia.churros.filter(({ x }) => x < primera)).toHaveLength(1);
  expect(dia.churros.filter(({ x }) => x > segunda)).toHaveLength(1);
  expect(churrosDeRamas).toHaveLength(2);
  for (const c of churrosDeRamas) expect(dia.chaquetas.some((w) => Math.abs(w.x - c.x) <= 100 && Math.abs(w.y - c.y) <= 60)).toBe(true);
});

test('un Churro de las Ramas fuera del alcance de un salto sin Alas de vampiro se rechaza', () => {
  const [{ x }] = churrosDeRamas;
  expect(control({ churros: [{ x, y: 80 }] })).toThrow('out of reach');
});

test('una Chaqueta amarilla de las Ramas no baja hasta Panda parada en la Rama', () => {
  const [{ x }] = churrosDeRamas;
  expect(control({ chaquetas: [{ x, y: 260 }] })).toThrow('the Chaqueta');
});

test.each([
  ['a un salto del camino', { x: 500, y: 340 }, false],
  ['demasiado alto sobre el camino', { x: 500, y: 200 }, true],
  ['sobre una Rama a la que se llega', { x: 4650, y: 180 }, false],
  ['sobre el vacío de un Pozo', { x: 2465, y: 300 }, true],
  ['alto sobre una Rama de las Ramas', { x: 12200, y: 260 }, false],
])('el Secreto se tiene que alcanzar sin Alas de vampiro: %s', (_what, at, falla) => {
  const check = control({ secreto: { ...at, kind: 'lentes' } });
  if (falla) expect(check).toThrow(/Secreto .* out of reach/);
  else expect(check).not.toThrow();
});

test('una Rama a la que no se llega no sirve para alcanzar el Secreto', () => {
  const platforms = [...dia.platforms, { kind: 'rama' as const, x: 500, y: 200, width: 100 }];
  expect(control({ platforms, secreto: { x: 550, y: 100, kind: 'mate' } })).toThrow(/out of reach/);
});
