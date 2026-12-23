import { expect, test } from 'vitest';
import { LEVELS, NINO_RUN, SPEED } from './level';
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

test('la Pantalla 6 es La pista: las Liebres corren hasta el final de su apoyo o del suelo', () => {
  const p = pantalla(6);
  expect([p.gatitos.length, p.ninos.length, p.chaquetas.length]).toEqual([2, 1, 1]);
  expect(p.liebresDePantalla).toEqual([{ x: 900, y: 470, hasta: 0 }, { x: 920, y: 230, hasta: 220 }]);
});

test('la Pantalla 7 es Los Murciélagos, con un Churro', () => {
  const p = pantalla(7);
  expect([p.murcielagos.length, p.topos.length, p.ninos.length, p.churros.length]).toEqual([3, 2, 1, 1]);
});

test('la Pantalla 8 tiene Ramas flojas', () => {
  const p = pantalla(8);
  expect(p.platforms.filter((a) => a.floja).map((a) => [a.x, a.y])).toEqual([[360, 350], [210, 230], [510, 230]]);
  expect([p.teros.length, p.chaquetas.length, p.gatitos.length, p.ninos.length, p.topos.length]).toEqual([2, 1, 2, 1, 1]);
});

test('la Pantalla 9 tiene el primer Pozo', () => {
  const p = pantalla(9);
  expect(p.pozos).toEqual([{ x: 340, width: 280 }]);
  expect(p.ground).toEqual([{ fromX: 0, toX: 340, y: 470 }, { fromX: 620, toX: 960, y: 470 }]);
});

test('la Pantalla 10 tiene la losa, y sin ella no se llega arriba', () => {
  const p = pantalla(10);
  expect(p.plataformasMoviles).toMatchObject([{ kind: 'losa', x: 240, y: 230, width: 140, dx: 340 }]);
  expect(() => revisar({ ...p, plataformasMoviles: [] })).toThrow('el apoyo en 300');
});

test('las Pantallas 11 y 12: el Churro de la 11 y un Pozo en cada punta de la 12', () => {
  expect(pantalla(11).platforms).toHaveLength(11);
  expect(pantalla(11).churros).toHaveLength(1);
  expect(pantalla(12).pozos).toEqual([{ x: 0, width: 180 }, { x: 780, width: 180 }]);
  expect(pantalla(12).liebresDePantalla).toEqual([{ x: 740, y: 470, hasta: 180 }]);
});

test('las 12 Pantallas tienen los Enemigos de los bocetos y Churro en la 3, la 7 y la 11', () => {
  const doce = Array.from({ length: 12 }, (_, i) => pantalla(i + 1));
  const enemigos = doce.map((p) => cuantos(p));
  expect(enemigos).toEqual([3, 4, 5, 5, 6, 6, 6, 7, 7, 7, 8, 9]);
  expect(doce.flatMap((p, i) => (p.churros.length ? [i + 1] : []))).toEqual([3, 7, 11]);
});

test.each([
  [1, 'día'], [4, 'día'], [5, 'tarde'], [9, 'noche'], [13, 'cueva'], [16, 'cueva'], [17, 'día'],
])('en la Pantalla %i el paisaje es el de %s', (n, paisaje) => {
  expect(pantalla(n).name).toBe(paisaje);
});

test('los apoyos son Ramas en los bosques y Salientes en la Cueva, salvo la Rama floja', () => {
  expect(pantalla(1).platforms.map((a) => a.kind)).toEqual(['rama', 'rama', 'rama']);
  // colgante: with no crag under them, which in a Pantalla would cover the apoyos below.
  expect(pantalla(13).platforms.every((a) => a.kind === 'saliente' && a.colgante)).toBe(true);
  // The 32 is Ramas flojas in the Cueva: those keep falling as they do.
  expect(pantalla(32).platforms.filter((a) => a.floja).map((a) => [a.kind, a.colgante])).toEqual(Array(3).fill(['rama', false]));
});

const pajaros = (p: ReturnType<typeof pantalla>) => p.bandurrias.flat().length + p.chimangos.length;
const cuantos = (p: ReturnType<typeof pantalla>) =>
  [p.gatitos, p.ninos, p.topos, p.teros, p.chaquetas, p.liebresDePantalla!, p.murcielagos].reduce((n, l) => n + l.length, pajaros(p));

test.each([
  [1, 3, 1],
  [12, 9, 1],
  [13, 8, 1.15],
  [24, 9, 1.15],
  [25, 10, 1.3],
  [37, 12, 1.45],
  [49, 12, 1.6],
  [100, 12, 1.6],
])('la curva: la Pantalla %i tiene %i Enemigos a velocidad %f', (n, enemigos, velocidad) => {
  expect([cuantos(pantalla(n)), pantalla(n).velocidad]).toEqual([enemigos, velocidad]);
});

test('la segunda Vuelta suma a los del boceto los primeros agregados de cada diseño', () => {
  const [primera, segunda] = [pantalla(1), pantalla(25)];
  expect(segunda.gatitos.slice(0, primera.gatitos.length)).toEqual(primera.gatitos);
  expect(cuantos(segunda)).toBe(10);
});

test('las Vueltas impares no van espejadas', () => {
  expect(pantalla(1).espejada).toBe(false);
  expect(pantalla(25).platforms).toEqual(pantalla(1).platforms);
  expect(pantalla(49).inicio).toBe(100);
});

test('las Vueltas pares van espejadas: apoyos, inicio y recorridos', () => {
  const p = pantalla(13);
  expect([p.espejada, p.inicio]).toEqual([true, 860]);
  expect(p.platforms.map(({ x, width }) => [x, width])).toEqual([[600, 260], [100, 260], [350, 260]]);
  expect(p.gatitos[0]).toEqual({ x: 640, y: 350, fromX: 620, toX: 840 });
});

test('el espejado da vuelta los Pozos, el Churro y hacia dónde corre la Liebre', () => {
  expect(pantalla(21).pozos).toEqual([{ x: 340, width: 280 }]);
  expect(pantalla(21).ground).toEqual([{ fromX: 0, toX: 340, y: 470 }, { fromX: 620, toX: 960, y: 470 }]);
  expect(pantalla(21).inicio).toBe(880);
  expect(pantalla(15).churros).toEqual([{ x: 480, y: 200 }]);
  expect(pantalla(19).churros).toEqual([{ x: 625, y: 200 }]);
  expect(pantalla(18).liebresDePantalla!.slice(0, 2)).toEqual([{ x: 60, y: 470, hasta: 960 }, { x: 40, y: 230, hasta: 740 }]);
});

test('la losa espejada arranca en la otra punta', () => {
  expect(pantalla(22).plataformasMoviles).toMatchObject([{ x: 240, width: 140, dx: 340, desfase: 0.5 }]);
});

test.each(Array.from({ length: 12 }, (_, i) => i + 1))('el diseño %i pasa la revisión con 12 Enemigos, normal y espejado', (n) => {
  for (const p of [pantalla(36 + n), pantalla(48 + n)]) {
    expect(cuantos(p)).toBe(12);
    expect(() => revisar(p)).not.toThrow();
  }
});

test('con +60% Panda todavía le escapa corriendo al Niño', () => {
  expect(NINO_RUN * pantalla(49).velocidad!).toBeCloseTo(224);
  expect(NINO_RUN * pantalla(49).velocidad!).toBeLessThan(SPEED);
});

test('los niveles usan la velocidad normal', () => {
  expect(LEVELS.map((l) => l.velocidad)).toEqual([undefined, undefined, undefined, undefined]);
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
  ['un Murciélago que no cuelga de nada', { murcielagos: [{ x: 500, y: 100 }] }, 'no cuelga'],
  ['una Liebre sin apoyo', { liebresDePantalla: [{ x: 500, y: 350, hasta: 0 }] }, 'sin apoyo'],
  ['una Liebre pegada a Panda', { liebresDePantalla: [{ x: 200, y: 470, hasta: 0 }] }, 'demasiado cerca'],
  ['un Murciélago pegado a Panda', { murcielagos: [{ x: 150, y: 374 }] }, 'demasiado cerca'],
])('la revisión rechaza %s', (_, enemigos, error) => {
  expect(() => revisar({ ...pantalla(1), ...enemigos })).toThrow(error);
});

test('la revisión rechaza un Topo en un Pozo', () => {
  expect(() => revisar({ ...pantalla(9), topos: [480] })).toThrow('sin apoyo');
});

test.each([
  ['un Tero', { teros: [{ x: 150, y: 400 }] }],
  ['una Chaqueta', { chaquetas: [{ x: 150, y: 400 }] }],
  ['un Topo', { topos: [250] }],
])('la revisión rechaza %s a menos de 200 px de Panda', (_, enemigos) => {
  expect(() => revisar({ ...pantalla(1), ...enemigos })).toThrow('demasiado cerca');
});

// The Corazones and the Tiempo, and the number of the Pantalla, at their widest.
const DATOS = [[16, 300], [336, 624]];
const tapa = (x: number, medio: number, arriba: number) => arriba < 56 && DATOS.some(([desde, hasta]) => x + medio > desde && x - medio < hasta);

test.each(Array.from({ length: 24 }, (_, i) => 37 + i))('en la Pantalla %i ningún Murciélago ni Chaqueta tapa los datos de arriba', (n) => {
  const p = pantalla(n);
  // A Murciélago is 24 wide where it hangs; a Chaqueta goes 60 to each side and 30 up and down from its place.
  expect(p.murcielagos.filter(({ x, y }) => tapa(x, 12, y))).toEqual([]);
  expect(p.chaquetas.filter(({ x, y }) => tapa(x, 74, y - 40))).toEqual([]);
});

const desde = (n: number, cantidad: number) => Array.from({ length: cantidad }, (_, i) => pantalla(n + i));

test('los pájaros son difíciles: ninguno en las Pantallas 1 a 8 y uno en cada una de la 9 a la 12', () => {
  expect(desde(1, 12).map(pajaros)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1]);
});

test('en las Vueltas siguientes hay pájaros, nunca más de dos por Pantalla', () => {
  for (const p of desde(13, 48)) expect(pajaros(p)).toBeLessThanOrEqual(2);
  expect(desde(13, 12).every((p) => pajaros(p) >= 1)).toBe(true);
  expect(desde(37, 12).map(pajaros)).toEqual(Array(12).fill(2));
});

test('la Bandurria camina por el suelo y el Chimango entra desde un costado, desde el otro si está espejada', () => {
  expect(pantalla(10).bandurrias).toEqual([[{ fromX: 560, toX: 700 }]]);
  expect(pantalla(9).chimangos).toEqual([{ x: 990, y: 170 }]);
  expect(pantalla(21).chimangos[0]).toEqual({ x: -30, y: 170 });
  expect(pantalla(22).bandurrias[0]).toEqual([{ fromX: 260, toX: 400 }]);
});

test.each([
  ['una Bandurria que camina sobre un Pozo', { bandurrias: [[{ fromX: 320, toX: 400 }]] }, 'sin apoyo'],
  ['una Bandurria pegada a Panda', { bandurrias: [[{ fromX: 200, toX: 270 }]] }, 'demasiado cerca'],
  ['un Chimango que aparece en la Pantalla', { chimangos: [{ x: 700, y: 170 }] }, 'no entra'],
])('la revisión rechaza %s', (_, pajaro, error) => {
  expect(() => revisar({ ...pantalla(9), ...pajaro })).toThrow(error);
});
