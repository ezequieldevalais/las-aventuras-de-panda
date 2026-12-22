// The rules of the level control, each broken on an invented level.
import { expect, test } from 'vitest';
import { alturaEn, GROUND_Y, type Level } from './level';
import { control, rama, VACIO } from './level.fixture';

// What a case adds keeps the Puntos de control of the empty level, for the Cajas.
const puntos = (...x: number[]) => [...VACIO.puntosDeControl, ...x];
const pozo = { x: 3000, width: 130 };
const conPozo = (changes: Partial<Level> = {}) => ({ pozos: [pozo], puntosDeControl: puntos(2800), ...changes });

test('el nivel inventado pasa el control', () => {
  expect(control()).not.toThrow();
  expect(control(conPozo())).not.toThrow();
});

test('un Pozo corta el camino', () => {
  expect(control(conPozo())().ground).toEqual([
    { fromX: 0, toX: 3000, y: 470 },
    { fromX: 3130, toX: 31600, y: 470 },
  ]);
});

// Up two Escalones, and a Pozo whose far bank is one higher.
const SUELO: Level['suelo'] = [[0, 470], [2000, 400], [2600, 330], [3130, 260]];

test('un Escalón corta el camino, y cada pedazo tiene su altura', () => {
  expect(control(conPozo({ suelo: SUELO }))().ground).toEqual([
    { fromX: 0, toX: 2000, y: 470 },
    { fromX: 2000, toX: 2600, y: 400 },
    { fromX: 2600, toX: 3000, y: 330 },
    { fromX: 3130, toX: 31600, y: 260 },
  ]);
});

test('la altura del camino cambia justo en el Escalón', () => {
  const level = control(conPozo({ suelo: SUELO }))();
  expect([0, 1999, 2000, 2700, 3130, 9000].map((x) => alturaEn(level, x))).toEqual([470, 470, 400, 330, 260, 260]);
});

test('el control acepta las alturas de las puntas', () => {
  expect(control({ suelo: [[0, 470], [2000, 400], [2300, 330], [2600, 260]], platforms: [rama(3000, 190)] })).not.toThrow();
});

test.each<[string, Partial<Level>, string]>([
  ['un suelo demasiado alto', { suelo: [[0, 470], [2000, 250]] }, 'ground at 2000 is out of range'],
  ['un suelo demasiado bajo', { suelo: [[0, 480]] }, 'ground at 0 is out of range'],
  ['un suelo que no empieza en el comienzo', { suelo: [[100, 470]] }, 'from 0 on, in path order'],
  ['un suelo desordenado', { suelo: [[0, 470], [3000, 400], [2000, 330]] }, 'from 0 on, in path order'],
  ['una Rama demasiado alta', { platforms: [rama(3000, 180)] }, 'apoyo at 3000 is too high'],
  ['una roca demasiado alta', { rocas: [{ x: 5360, y: 180, width: 100 }] }, 'apoyo at 5360 is too high'],
  ['una Plataforma móvil demasiado alta', { plataformasMoviles: [{ kind: 'tabla', x: 5100, y: 180, width: 100, seconds: 3 }] }, 'apoyo at 5100 is too high'],
])('el control de las alturas rechaza: %s', (_what, changes, error) => {
  expect(control(changes)).toThrow(error);
});

test.each<[string, Partial<Level>, string]>([
  ['un nivel que se camina en menos de 2 minutos', { width: 31000 }, 'under 2 minutes'],
  ['un nivel con una sola Caja', { cajas: [10000] }, 'needs two Cajas'],
  ['las dos Cajas en el mismo lugar', { cajas: [10000, 10000] }, 'different and in path order'],
  ['las Cajas en orden inverso', { cajas: [20000, 10000] }, 'different and in path order'],
  ['una Caja fuera de un Punto de control', { cajas: [10000, 20010] }, 'not on a Punto de control'],
  ['un Pozo demasiado ancho', conPozo({ pozos: [{ x: 3000, width: 180 }] }), 'too wide'],
  ['un Pozo sin Punto de control antes', { pozos: [pozo] }, 'no Punto de control before the Pozo'],
  ['una Planta con espinas sobre un Pozo', conPozo({ thorns: [3000] }), 'over a Pozo'],
  ['un Arbusto sobre un Pozo', conPozo({ arbustos: [{ x: 3000 }] }), 'Arbusto'],
  ['un Gatito bebé que camina sobre un Pozo', conPozo({ gatitos: [{ fromX: 2900, toX: 3200 }] }), 'walks over a Pozo'],
  ['un Niño que camina sobre un Pozo', conPozo({ ninos: [{ fromX: 2900, toX: 3200 }] }), 'walks over a Pozo'],
  ['el Gatito bebé de un Arbusto que camina sobre un Pozo', conPozo({ arbustos: [{ x: 3300, walk: 200 }] }), 'walks over a Pozo'],
  ['una Bandurria sobre un Pozo', conPozo({ bandurrias: [[{ fromX: 2900, toX: 3200 }]] }), 'Bandurria .* over a Pozo'],
  ['una Bandurria sobre una planta', { bandurrias: [[{ fromX: 3000, toX: 3100 }]], thorns: [3150] }, 'on a plant'],
  ['un Tero sobre un Pozo', conPozo({ teros: [{ x: 3065, y: 160 }] }), 'over a Pozo'],
  ['un Churro sobre un Pozo', conPozo({ churros: [{ x: 3065, y: 440 }] }), 'out of reach'],
  ['un Atún del camino sobre un Pozo', conPozo({ atunes: [{ x: 3065, y: 440 }] }), 'trap'],
  ['un Atún del camino en una planta', { thorns: [3000], atunes: [{ x: 3000, y: 440 }] }, 'trap'],
  ['un Atún del camino en un Fogón', { fogones: [3000], atunes: [{ x: 3000, y: 440 }] }, 'trap'],
  ['un Atún del camino en el paso de una Cortadora', { cortadoras: [{ fromX: 3000, toX: 3150 }], atunes: [{ x: 3150, y: 440 }] }, 'trap'],
  ['un saliente que estorba el salto de un Pozo', conPozo({ platforms: [{ ...rama(3150), kind: 'saliente' }] }), 'blocks a jump'],
])('el control del nivel rechaza: %s', (_what, changes, error) => {
  expect(control(changes)).toThrow(new RegExp(error));
});

// A Punto de control at 4000, and next to it what would hurt Panda as she reappears.
test.each<[string, Partial<Level>]>([
  ['un Pozo', { pozos: [{ x: 4020, width: 100 }], puntosDeControl: puntos(3800, 4000) }],
  ['una planta', { thorns: [4100] }],
  ['un Gatito bebé', { gatitos: [{ fromX: 4100, toX: 4300 }] }],
  ['un Tero', { teros: [{ x: 4200, y: 160 }] }],
  ['una Chaqueta amarilla delante', { chaquetas: [{ x: 4100, y: 420 }] }],
  ['una Chaqueta amarilla detrás', { chaquetas: [{ x: 3900, y: 420 }] }],
  ['una Bandurria', { bandurrias: [[{ fromX: 4100, toX: 4200 }]] }],
  ['una Liebre encima', { liebres: [4000] }],
  ['una Liebre que saldría enseguida', { liebres: [4449] }],
])('ningún Punto de control reaparece a Panda junto a %s', (_what, changes) => {
  expect(control({ puntosDeControl: puntos(4000), ...changes })).toThrow('respawn');
});

test('lo que queda lejos de un Punto de control no molesta', () => {
  const lejos = { puntosDeControl: puntos(4000), chaquetas: [{ x: 4150, y: 420 }], liebres: [4450] };
  expect(control(lejos)).not.toThrow();
});

test('un Chimango no despega sobre una reaparición', () => {
  expect(control({ chimangos: [{ x: 10300, y: 445 }] })).toThrow('takes off');
  expect(control({ chimangos: [{ x: 10600, y: 445 }] })).not.toThrow();
});

// Agua from 5000 to 5600: a kayak that drifts 40, then a roca.
const kayak = { kind: 'kayak' as const, x: 5100, y: 420, width: 100, dx: 40, seconds: 3 };
const roca = { x: 5360, y: 420, width: 100 };
const agua = (changes: Partial<Level> = {}) => ({
  aguas: [{ x: 5000, width: 600 }],
  plataformasMoviles: [kayak],
  rocas: [roca],
  puntosDeControl: puntos(4800),
  ...changes,
});
// Still and close enough to the roca for a jump as high as they get.
const tronco = { ...kayak, kind: 'tronco' as const, width: 180, dx: 0 };

test('el Agua se cruza de apoyo en apoyo, y corta el camino', () => {
  expect(control(agua())().ground.map(({ toX }) => toX)).toEqual([5000, 31600]);
});

test.each<[string, Partial<Level>, string]>([
  ['sin Punto de control antes', { puntosDeControl: puntos() }, 'before the Agua'],
  ['un Punto de control sobre el Agua, sin roca', { puntosDeControl: puntos(4800, 5050) }, 'in the air'],
  ['un Punto de control sobre una Plataforma móvil', { puntosDeControl: puntos(4800, 5150) }, 'in the air'],
  ['si falta un apoyo', { rocas: [] }, 'cannot jump'],
  ['una roca demasiado alta', { rocas: [{ ...roca, y: 270 }] }, 'cannot jump up'],
  ['apoyos tan juntos que se cruza caminando', { plataformasMoviles: [{ ...kayak, width: 150 }] }, 'walk'],
  ['una Caja sobre una roca', { puntosDeControl: puntos(4800, 5410), cajas: [5410, 10000] }, 'not on firm ground'],
  ['un Churro fuera del alcance de un salto desde la roca', { churros: [{ x: 5410, y: 80 }] }, 'out of reach'],
  ['una Chaqueta amarilla que baja hasta un apoyo', { chaquetas: [{ x: 5410, y: 360 }] }, 'the Chaqueta'],
  ['una Trucha fuera del Agua', { truchas: [{ x: 4900, y: 330 }] }, 'Trucha'],
  ['una Trucha que sale por debajo de un apoyo', { truchas: [{ x: 5410, y: 330 }] }, 'Trucha'],
])('en el Agua, el control rechaza: %s', (_what, changes, error) => {
  expect(control(agua(changes))).toThrow(error);
});

test('en el Agua, el control acepta una Caja, un Churro, una Chaqueta amarilla y una Trucha bien puestos', () => {
  const bien = { churros: [{ x: 5410, y: 330 }], chaquetas: [{ x: 5150, y: 200 }], truchas: [{ x: 5300, y: 330 }] };
  expect(control(agua({ ...bien, puntosDeControl: puntos(4800, 5410) }))).not.toThrow();
});

// Un salto llega a unos 137 px; el control deja margen y cuenta lo que se hunde el tronco.
test.each([
  ['a un salto del tronco', 310, false],
  ['justo de más porque el tronco se hunde', 298, true],
])('subir a una roca %s', (_what, y, falla) => {
  const check = control(agua({ plataformasMoviles: [tronco], rocas: [{ ...roca, y }] }));
  if (falla) expect(check).toThrow('cannot jump up');
  else expect(check).not.toThrow();
});

test('un hueco de 70 px entre apoyos todavía se cruza caminando', () => {
  // At its nearest, only 70 px separate the kayak from the roca.
  expect(control(agua({ plataformasMoviles: [{ ...kayak, width: roca.x - kayak.x - kayak.dx - 70 }] }))).toThrow('walk');
});

test('la altura del camino sobre el Agua es la de la roca, y sin roca no hay', () => {
  const level = control(agua())();
  expect(alturaEn(level, 4000)).toBe(GROUND_Y);
  expect(alturaEn(level, 5410)).toBe(roca.y);
  expect(alturaEn(level, 5050)).toBeUndefined();
});

// A Sector de Ramas from 7000 to 8900: seven Ramas, the second one wide, with a Punto de control on the fourth.
const RAMAS = Array.from({ length: 7 }, (_, i) => rama(7080 + i * 270, 390, i === 1 ? 260 : 180));
const sector = (changes: Partial<Level> = {}) => ({
  sectoresDeRamas: [{ x: 7000, width: 1900 }],
  platforms: RAMAS,
  puntosDeControl: puntos(6800, 7950),
  ...changes,
});
const floja = (i: number) => RAMAS.map((r, j) => (i === j ? { ...r, floja: true } : r));

test('un Sector de Ramas se cruza de Rama en Rama', () => {
  expect(control(sector())).not.toThrow();
});

test.each<[string, Partial<Level>, string]>([
  ['incruzable sin Alas de vampiro', { platforms: RAMAS.filter((_, i) => i !== 5) }, 'cannot be crossed'],
  ['sin Punto de control antes', { puntosDeControl: puntos(7950) }, 'before the Sector de Ramas'],
  ['un Punto de control en el aire', { puntosDeControl: puntos(6800, 7950, 8350) }, 'in the air'],
  ['un Punto de control sobre una Rama floja', { platforms: floja(3) }, 'in the air'],
  ['demasiada distancia sin Punto de control', { puntosDeControl: puntos(6800) }, 'too long without'],
  ['un Punto de control en una Rama con espinas', { puntosDeControl: puntos(6800, 7400, 7950), thorns: [7480] }, 'has espinas'],
  ['espinas en el aire', { thorns: [7300] }, 'plant'],
  ['espinas en la punta de una Rama, sin lugar para caer antes de saltarlas', { thorns: [7410] }, 'plant'],
  ['espinas sobre una Rama floja', { thorns: [7480], platforms: floja(1) }, 'plant'],
  ['un Churro fuera del alcance de un salto sin Alas de vampiro', { churros: [{ x: 7480, y: 80 }] }, 'out of reach'],
  ['una Chaqueta amarilla que baja hasta Panda parada en la Rama', { chaquetas: [{ x: 7480, y: 300 }] }, 'the Chaqueta'],
])('en un Sector de Ramas, el control rechaza: %s', (_what, changes, error) => {
  expect(control(sector(changes))).toThrow(error);
});

test('en un Sector de Ramas, el control acepta espinas, un Churro y su Chaqueta amarilla bien puestos', () => {
  const bien = { thorns: [7480], churros: [{ x: 7480, y: 300 }], chaquetas: [{ x: 7480, y: 250 }] };
  expect(control(sector(bien))).not.toThrow();
});

test.each<[string, Partial<Level>, boolean]>([
  ['a un salto del camino', { secreto: { x: 500, y: 340, kind: 'lentes' } }, false],
  ['demasiado alto sobre el camino', { secreto: { x: 500, y: 200, kind: 'lentes' } }, true],
  ['sobre una Rama a la que se llega', { secreto: { x: 500, y: 180, kind: 'mate' }, platforms: [rama(300), rama(450, 290)] }, false],
  ['sobre una Rama a la que no se llega', { secreto: { x: 500, y: 180, kind: 'mate' }, platforms: [rama(450, 290)] }, true],
  ['sobre el vacío de un Pozo', conPozo({ secreto: { x: 3065, y: 300, kind: 'lentes' } }), true],
  ['alto sobre una roca del Agua', agua({ secreto: { x: 5410, y: 300, kind: 'mate' } }), false],
])('el Secreto se tiene que alcanzar sin Alas de vampiro: %s', (_what, changes, falla) => {
  const check = control(changes);
  if (falla) expect(check).toThrow(/Secreto .* out of reach/);
  else expect(check).not.toThrow();
});

test.each<[string, Partial<Level>]>([
  ['un Pozo', conPozo({ liebres: [3400] })],
  ['un Estorbo', { estorbos: [{ kind: 'tronco', x: 3000 }], liebres: [3400] }],
])('una Liebre no puede venir corriendo por %s', (_what, changes) => {
  expect(control(changes)).toThrow('no path to run');
});

test.each<[string, Partial<Level>]>([
  ['un Fogón', { fogones: [3000] }],
  ['una Cortadora', { cortadoras: [{ fromX: 2900, toX: 3050 }] }],
])('una Liebre no sale de %s donde Panda la encuentra', (_what, changes) => {
  expect(control({ ...changes, liebres: [3300] })).toThrow('comes out of');
});

const cortadora = { fromX: 3000, toX: 3150 };
test.each<[string, Partial<Level>]>([
  ['un Pozo', conPozo({ pozos: [{ x: 3200, width: 100 }] })],
  ['un apoyo', { platforms: [rama(3200)] }],
  ['una planta', { thorns: [3250] }],
  ['un Gatito bebé', { gatitos: [{ fromX: 3250, toX: 3400 }] }],
  ['un Punto de control', { puntosDeControl: puntos(3300) }],
  ['un Estorbo', { estorbos: [{ kind: 'derrumbe', x: 3100 }], platforms: [rama(2700), rama(2850, 290)] }],
  ['un Fogón', { fogones: [3400] }],
])('una Cortadora no tiene lugar para saltarla junto a %s', (_what, changes) => {
  expect(control({ cortadoras: [cortadora] })).not.toThrow();
  expect(control({ cortadoras: [cortadora], ...changes })).toThrow('room to jump the Cortadora');
});

test.each<[string, Partial<Level>]>([
  ['un Pozo', conPozo({ pozos: [{ x: 3100, width: 100 }] })],
  ['una planta', { thorns: [3180] }],
  ['un apoyo', { platforms: [rama(3100)] }],
  ['un Arbusto', { arbustos: [{ x: 3030 }] }],
  ['un Gatito bebé', { gatitos: [{ fromX: 3100, toX: 3300 }] }],
  ['un Punto de control', { puntosDeControl: puntos(3100) }],
  ['un Estorbo', { estorbos: [{ kind: 'piedra', x: 3100 }] }],
])('un Fogón no tiene lugar para esperar y saltar junto a %s', (_what, changes) => {
  expect(control({ fogones: [3000] })).not.toThrow();
  expect(control({ fogones: [3000], ...changes })).toThrow('at the Fogón');
});

// An Escalón at 3000: what walks or rests on the ground has to fit whole on one side of it.
const escalon: Level['suelo'] = [[0, 470], [3000, 400]];
const enEscalon = (changes: Partial<Level>) => ({ suelo: escalon, ...changes });

test.each<[string, Partial<Level>, string]>([
  ['un Gatito bebé', { gatitos: [{ fromX: 2900, toX: 3100 }] }, 'Enemigo at 2900'],
  ['un Niño', { ninos: [{ fromX: 2900, toX: 3100 }] }, 'Enemigo at 2900'],
  ['una Bandurria', { bandurrias: [[{ fromX: 2900, toX: 3100 }]] }, 'Bandurria at 2900'],
  ['un Arbusto', { arbustos: [{ x: 3000 }] }, 'Arbusto at 3000'],
  ['un Estorbo', { estorbos: [{ kind: 'piedra', x: 3100 }] }, 'Estorbo at 3075'],
  ['una Cortadora', { cortadoras: [{ fromX: 3100, toX: 3250 }] }, 'Cortadora at 3100'],
  ['un Fogón', { fogones: [3100] }, 'Fogón at 3100'],
  ['una Liebre', { liebres: [3500] }, 'Liebre at 3500'],
  ['una Planta con espinas', { thorns: [3010] }, 'plant at 3010'],
  ['una Caja, con el lugar donde cae Panda', { suelo: [[0, 470], [10070, 400]] }, 'Caja at 10000'],
  ['la Caja del comienzo', { suelo: [[0, 470], [200, 400]] }, 'Caja at 120'],
  ['la Camita', { suelo: [[0, 470], [31400, 400]] }, 'Camita'],
  ['el tronco de una Rama', { platforms: [rama(2980)] }, 'trunk of the Rama at 2980'],
  ['un Saliente', { platforms: [{ ...rama(2900, 330), kind: 'saliente' }] }, 'Saliente at 2900'],
])('en un Escalón no entra: %s', (_what, changes, error) => {
  expect(control(enEscalon(changes))).toThrow(error);
});

test.each<[string, Partial<Level>, string]>([
  ['una Rama', { platforms: [rama(3500, 400)] }, 'trunk of the Rama at 3500'],
  ['un Saliente', { platforms: [{ ...rama(3500, 430), kind: 'saliente' }] }, 'Saliente at 3500'],
])('no puede quedar enterrado: %s', (_what, changes, error) => {
  expect(control(enEscalon(changes))).toThrow(error);
});

test('un Chimango no atraviesa el suelo donde cruza a Panda', () => {
  const chimango = (y: number) => control(enEscalon({ chimangos: [{ x: 3500, y }] }));
  expect(chimango(445)).toThrow('Chimango at 3500 flies through the ground');
  expect(chimango(375)).not.toThrow();
  // Past the Escalón before Panda is near enough to see it take off.
  expect(control(enEscalon({ chimangos: [{ x: 2900, y: 445 }] }))).not.toThrow();
  expect(control(enEscalon({ chimangos: [{ x: 3700, y: 445 }] }))).toThrow('flies through the ground');
});
