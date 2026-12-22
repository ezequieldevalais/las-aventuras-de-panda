// The checks of the Arena, on the invented level.
import { expect, test } from 'vitest';
import { LEVELS, WIDTH, type Level } from './level';
import { control, rama } from './level.fixture';

// An Arena from 30000 with its Caja just before.
const arena = (changes: Partial<Level> = {}) => ({
  arena: { x: 30000, jefe: 'condor' as const },
  cajas: [10000, 20000, 29900],
  puntosDeControl: [10000, 20000, 29900],
  ...changes,
});

test('el control acepta una Arena despejada con su tercera Caja, y una Rama firme dentro', () => {
  expect(control(arena())).not.toThrow();
  expect(control(arena({ platforms: [rama(30300)] }))).not.toThrow();
});

test.each<[string, Partial<Level>, string]>([
  ['sin tercera Caja', { cajas: [10000, 20000] }, 'needs three Cajas'],
  ['con la tercera Caja lejos', { cajas: [10000, 20000, 29000], puntosDeControl: [10000, 20000, 29000] }, 'just before the Arena'],
  ['con la Camita a la vista', { arena: { x: 30500, jefe: 'condor' }, cajas: [10000, 20000, 30400], puntosDeControl: [10000, 20000, 30400] }, 'Camita in sight'],
  ['con un Pozo', { pozos: [{ x: 30400, width: 130 }] }, 'Arena is not flat'],
  ['con un Escalón', { suelo: [[0, 470], [30500, 400]] }, 'Arena is not flat'],
  ['con un Agua', { aguas: [{ x: 30400, width: 100 }], rocas: [] }, 'Agua'],
  ['con un Gatito bebé', { gatitos: [{ fromX: 30400, toX: 30600 }] }, 'not clear'],
  ['con una Planta con espinas', { thorns: [30400] }, 'not clear'],
  ['con un Fogón', { fogones: [30400] }, 'not clear'],
  ['con un Estorbo', { estorbos: [{ kind: 'piedra', x: 30400 }] }, 'not clear'],
  ['con un Atún', { atunes: [{ x: 30400, y: 440 }] }, 'not clear'],
  ['con un Churro', { churros: [{ x: 30400, y: 400 }] }, 'not clear'],
  ['con una Liebre que entra corriendo', { liebres: [31300] }, 'not clear'],
  ['con un Chimango que la cruza', { chimangos: [{ x: 31200, y: 340 }] }, 'not clear'],
  ['con una Rama floja', { platforms: [{ ...rama(30300), floja: true }] }, 'not clear'],
])('el control rechaza una Arena %s', (_what, changes, error) => {
  expect(control(arena(changes))).toThrow(error);
});

test('el día termina en una Arena con su Caja, y las dos primeras no se mueven', () => {
  const [dia, , ...resto] = LEVELS;
  expect(dia.cajas).toEqual([10750, 21650, 31300]);
  expect(dia.arena).toEqual({ x: 31350, jefe: 'condor' });
  expect(dia.width).toBe(31600 + WIDTH);
  for (const level of resto) expect([level.cajas.length, level.arena]).toEqual([2, undefined]);
});

test('la Arena del día tiene Ramas firmes, a las que se llega sin Alas de vampiro', () => {
  const [{ arena, platforms }] = LEVELS;
  const ramas = platforms.filter((p) => p.x >= arena!.x && p.x + p.width <= arena!.x + WIDTH);
  expect(ramas.map((r) => [r.kind, !!('floja' in r && r.floja)])).toEqual(Array(3).fill(['rama', false]));
  // Two low ones from the ground, and a higher one from them: a jump climbs about 137.
  expect(ramas.map((r) => r.y)).toEqual([360, 250, 360]);
});
