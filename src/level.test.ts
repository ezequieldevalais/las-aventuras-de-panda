import { expect, test } from 'vitest';
import { alturaEn, defineLevel, GROUND_Y, LEVELS, START_X } from './level';

const tarde = LEVELS[1];
const [lago] = tarde.aguas;

test('la tarde tiene un trecho de Agua, que corta el camino', () => {
  expect(tarde.ground.some(({ toX }) => toX === lago.x)).toBe(true);
  expect(tarde.ground.some(({ fromX }) => fromX === lago.x + lago.width)).toBe(true);
});

test('cada trecho de Agua necesita un Punto de control justo antes', () => {
  const puntosDeControl = tarde.puntosDeControl.filter((x) => x < lago.x - 400 || x > lago.x);
  // The Caja that stood there moves back to the Punto de control before.
  const cajas = [Math.max(...puntosDeControl.filter((x) => x < lago.x)), tarde.cajas[1]];
  expect(() => defineLevel('tarde', { ...tarde, puntosDeControl, cajas })).toThrow(/Punto de control before the Agua/);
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

test('el río ocupa el Sector 3 de la noche, con orillas y sus Puntos de control en el camino', () => {
  const [, segunda] = noche.cajas;
  expect(noche.aguas.every((a) => a.x > segunda)).toBe(true);
  expect(noche.aguas.reduce((total, a) => total + a.width, 0)).toBeGreaterThan(8000);
  expect(noche.pozos.every(({ x }) => x < segunda)).toBe(true);
  for (const { x } of noche.aguas) expect(noche.puntosDeControl.some((c) => c < x && x - c <= 400)).toBe(true);
});

test('una Trucha que sale por debajo de un apoyo se rechaza', () => {
  const [{ x }] = noche.rocas;
  expect(() => defineLevel('noche', { ...noche, truchas: [{ x: x + 50, y: 330 }] })).toThrow('Trucha');
});

test('una Trucha fuera del Agua se rechaza', () => {
  expect(() => defineLevel('noche', { ...noche, truchas: [{ x: rio.x - 100, y: 330 }] })).toThrow('Trucha');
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
  // The x of each one.
  const amenazas = (l: typeof tarde) => [
    ...[...l.pozos, ...l.arbustos.filter((a) => a.walk), ...l.teros, ...l.chimangos].map(({ x }) => x),
    ...[...l.gatitos, ...l.bandurrias.flat(), ...l.ninos, ...l.cortadoras].map(({ fromX }) => fromX),
    ...l.thorns,
    ...l.fogones,
    ...l.liebres,
    ...l.truchas.map(({ x }) => x),
  ];
  const [dia, deTarde, deNoche] = LEVELS.map((l) => amenazas(l).length);
  expect(deTarde).toBeGreaterThanOrEqual(dia + 10);
  expect(deNoche).toBeGreaterThanOrEqual(deTarde + 10);
});

// The apoyos of the tramo that leads to the Derrumbe at x.
const tramoHasta = (l: typeof tarde, x: number) => l.platforms.filter((p) => p.x < x && x - p.x < 800);

const derrumbes = tarde.estorbos.filter((e) => e.kind === 'derrumbe');

test('el tramo de la tarde necesita cada uno de sus árboles', () => {
  expect(derrumbes).toHaveLength(1);
  const [{ x }] = derrumbes;
  const tramo = tramoHasta(tarde, x);
  expect(new Set(tramo.map((p) => p.x)).size).toBe(2);
  for (const rama of tramo) {
    const platforms = tarde.platforms.filter((p) => p !== rama);
    expect(() => defineLevel('tarde', { ...tarde, platforms, secreto: undefined })).toThrow('cannot be climbed');
  }
});

test('a la noche queda un tramo, con las tres alturas, la Rama del Secreto y espinas debajo', () => {
  const [tramo, ...otros] = noche.estorbos.filter((e) => e.kind === 'derrumbe').map(({ x }) => tramoHasta(noche, x));
  expect(otros).toEqual([]);
  expect(new Set(tramo.map((p) => p.y)).size).toBe(4);
  expect(noche.thorns.some((x) => tramo.some((p) => x > p.x && x < p.x + p.width))).toBe(true);
});

test.each(LEVELS)('las Cajas de $name están en los Puntos de control más cercanos a un tercio y a dos tercios', (level) => {
  // Only those on the path: a Caja cannot go in a Sector de Ramas or on the Agua.
  const huecos = [...level.sectoresDeRamas, ...level.aguas];
  const onPath = level.puntosDeControl.filter((x) => huecos.every((s) => x < s.x || x > s.x + s.width));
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

test('cada nivel esconde su Secreto en lo alto, fuera del alcance de un salto desde el camino', () => {
  expect(LEVELS.map(({ secreto }) => secreto?.kind)).toEqual(['lentes', 'mate', 'baculo']);
  for (const { secreto } of LEVELS) expect(secreto!.y).toBeLessThan(150);
});

test('una Rama a la que no se llega no sirve para alcanzar el Secreto', () => {
  const platforms = [...dia.platforms, { kind: 'rama' as const, x: 500, y: 200, width: 100 }];
  expect(control({ platforms, secreto: { x: 550, y: 100, kind: 'mate' } })).toThrow(/out of reach/);
});

const [ramasNoche] = noche.sectoresDeRamas;
const enLaNoche = (x: number) => x > ramasNoche.x && x < ramasNoche.x + ramasNoche.width;
const controlNoche = (changes: Partial<typeof noche>) => () => defineLevel('noche', { ...noche, ...changes });
const ramasDeNoche = noche.platforms.filter((p) => enLaNoche(p.x));
const sobreLaRama = (p: (typeof ramasDeNoche)[number]) => noche.thorns.filter((x) => x > p.x && x < p.x + p.width);

test('el Sector 2 de la noche es de Ramas, con espinas sobre algunas y más flojas que en el día', () => {
  const [primera, segunda] = noche.cajas;
  expect(ramasNoche.x).toBeGreaterThan(primera);
  expect(ramasNoche.x + ramasNoche.width).toBeLessThan(segunda);
  expect(ramasDeNoche.filter((p) => sobreLaRama(p).length).length).toBeGreaterThan(3);
  expect(ramasDeNoche.filter((p) => p.floja).length).toBeGreaterThan(flojas.length);
});

test('la noche tiene dos Churros en las Ramas, cada uno con su Chaqueta amarilla al lado', () => {
  const churros = noche.churros.filter(({ x }) => enLaNoche(x));
  expect(churros).toHaveLength(2);
  for (const c of churros) expect(noche.chaquetas.some((w) => Math.abs(w.x - c.x) <= 100 && Math.abs(w.y - c.y) <= 60)).toBe(true);
});

const ancha = ramasDeNoche.find((p) => sobreLaRama(p).length)!;
const floja = ramasDeNoche.find((p) => p.floja)!;

test.each([
  ['en el aire', ancha.x - 40],
  ['en la punta de una Rama, sin lugar para caer antes de saltarlas', ancha.x + 60],
  ['sobre una Rama floja', floja.x + floja.width / 2],
])('unas espinas %s se rechazan', (_where, x) => {
  expect(controlNoche({ thorns: [...noche.thorns, x] })).toThrow('plant');
});

test('un Punto de control sobre una Rama con espinas se rechaza, aunque esté lejos de la planta', () => {
  const larga = { ...ancha, width: 500 };
  const platforms = noche.platforms.map((p) => (p === ancha ? larga : p));
  const puntosDeControl = [...noche.puntosDeControl, ancha.x + 400];
  expect(controlNoche({ platforms, puntosDeControl })).toThrow('has espinas');
});

const enElLago = (x: number) => x > lago.x && x < lago.x + lago.width;
const lagoCon = (changes: Partial<typeof tarde>) => () => defineLevel('tarde', { ...tarde, ...changes });
const puntosDelLago = tarde.puntosDeControl.filter(enElLago);

test('el lago es el Sector 2 de la tarde, entre las dos Cajas y sin Teros', () => {
  const [primera, segunda] = tarde.cajas;
  expect(lago.x).toBeGreaterThan(primera);
  expect(lago.x - primera).toBeLessThan(600);
  expect(lago.x + lago.width).toBeLessThan(segunda);
  expect(segunda - (lago.x + lago.width)).toBeLessThan(600);
  expect(tarde.teros.filter(({ x }) => enElLago(x))).toEqual([]);
});

test('el lago tiene Puntos de control sobre rocas, sin trechos largos entre uno y otro', () => {
  const marcas = [lago.x, ...puntosDelLago, lago.x + lago.width];
  marcas.slice(1).forEach((x, i) => expect(x - marcas[i]).toBeLessThanOrEqual(1600));
  for (const x of puntosDelLago) expect(alturaEn(tarde, x)).toBeLessThan(GROUND_Y);
});

test('un Punto de control sobre el Agua, sin roca, se rechaza', () => {
  expect(lagoCon({ puntosDeControl: [...tarde.puntosDeControl, lago.x + 50] })).toThrow('in the air');
});

const [churroDelLago] = tarde.churros.filter(({ x }) => enElLago(x));

test('el lago tiene un Churro, con su Chaqueta amarilla al lado', () => {
  expect(tarde.churros.filter(({ x }) => enElLago(x))).toHaveLength(1);
  expect(tarde.chaquetas.some((w) => Math.abs(w.x - churroDelLago.x) <= 100 && Math.abs(w.y - churroDelLago.y) <= 60)).toBe(true);
});

test('un Churro del lago fuera del alcance de un salto desde una roca se rechaza', () => {
  expect(lagoCon({ churros: [{ x: churroDelLago.x, y: 80 }] })).toThrow('out of reach');
});

test('una Chaqueta amarilla del lago no baja hasta Panda parada en un apoyo', () => {
  expect(lagoCon({ chaquetas: [{ x: churroDelLago.x, y: 360 }] })).toThrow('the Chaqueta');
});

test('ningún Punto de control reaparece a Panda encima de una Liebre', () => {
  const [, punto] = tarde.puntosDeControl;
  const con = (dx: number) => () => defineLevel('tarde', { ...tarde, liebres: [punto + dx] });
  expect(con(0)).toThrow(/respawn/);
  // It would come out at once.
  expect(con(449)).toThrow(/respawn/);
});

test.each([
  ['un Pozo', tarde.pozos[0].x + 400],
  ['un Estorbo', estorbo('tronco') + 400],
  ['un Fogón donde Panda la encuentra', fogon + 300],
])('una Liebre no puede venir corriendo por %s', (_what, x) => {
  expect(() => defineLevel('tarde', { ...tarde, liebres: [x] })).toThrow(/Liebre/);
});

test('la tarde es bosque con Niños y Chimangos, y después camping con Fogones, Cortadoras y Liebres', () => {
  const [primera, segunda] = tarde.cajas;
  const bosque = (x: number) => x < primera;
  const camping = (x: number) => x > segunda;
  const camp = [...tarde.fogones, ...tarde.cortadoras.map((c) => c.fromX), ...tarde.liebres];
  expect(camp.every(camping)).toBe(true);
  expect(tarde.liebres.length).toBeGreaterThan(0);
  for (const sector of [bosque, camping]) {
    expect(tarde.ninos.some((n) => sector(n.fromX))).toBe(true);
    expect(tarde.chimangos.some((c) => sector(c.x))).toBe(true);
    expect(tarde.chaquetas.some((c) => sector(c.x))).toBe(true);
    expect(tarde.churros.filter((c) => sector(c.x))).toHaveLength(1);
  }
  expect(tarde.churros).toHaveLength(3);
});

const churrosDelRio = noche.churros.filter(({ x }) => noche.aguas.some((a) => x > a.x && x < a.x + a.width));

test('la noche tiene cinco Churros: uno en el Sector 1, dos en las Ramas y dos en el río con su Chaqueta amarilla', () => {
  expect(noche.churros).toHaveLength(5);
  expect(noche.churros.filter(({ x }) => x < noche.cajas[0])).toHaveLength(1);
  expect(churrosDelRio).toHaveLength(2);
  for (const c of churrosDelRio) expect(noche.chaquetas.some((w) => Math.abs(w.x - c.x) <= 100 && Math.abs(w.y - c.y) <= 60)).toBe(true);
});

test('un Churro del río fuera del alcance de un salto sin Alas de vampiro se rechaza', () => {
  const [{ x }] = churrosDelRio;
  expect(controlNoche({ churros: [{ x, y: 20 }] })).toThrow('out of reach');
});

test('una Chaqueta amarilla del río no baja hasta Panda parada en la roca', () => {
  const [{ x }] = churrosDelRio;
  expect(controlNoche({ chaquetas: [{ x, y: 200 }] })).toThrow('the Chaqueta');
});
