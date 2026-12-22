import { expect, test } from 'vitest';
import { ALTO_Y, condorEn } from './condor';
import { LEVELS, WIDTH } from './level';
import { Rules } from './rules';

const { x: ARENA } = LEVELS[0].arena!;

// Panda out of the Caja and inside the Arena of the day: the fight is on.
function pelear() {
  const rules = new Rules(0);
  rules.leaveCaja();
  rules.enterArena(ARENA + 100);
  return { rules, pelea: rules.pelea! };
}

// Time goes by, a frame at a time, until the Jefe gets to that paso. Panda stays at `pandaX`.
function hasta(pelea: ReturnType<typeof pelear>['pelea'], paso: string, pandaX = ARENA + 200) {
  for (let i = 0; i < 1000 && pelea.paso !== paso; i++) pelea.tick(16, pandaX);
  expect(pelea.paso).toBe(paso);
}

test('la pelea empieza al entrar Panda a la Arena, una sola vez', () => {
  const rules = new Rules(0);
  expect(rules.enterArena(ARENA + 100)).toBe(false);
  rules.leaveCaja();
  expect(rules.enterArena(ARENA - 100)).toBe(false);
  expect(rules.enterArena(ARENA + 100)).toBe(true);
  expect(rules.enterArena(ARENA + 100)).toBe(false);
  expect([rules.pelea!.golpes, rules.pelea!.paso]).toEqual([3, 'entrada']);
});

test('un nivel sin Jefe no tiene pelea', () => {
  const rules = new Rules(1);
  rules.leaveCaja();
  expect(rules.enterArena(40000)).toBe(false);
});

test('cada picada se avisa, apunta adonde estaba Panda y queda clavado', () => {
  const { pelea } = pelear();
  hasta(pelea, 'aviso', ARENA + 200);
  expect(pelea.blanco).toBe(ARENA + 200);
  // Moving away does not drag the picada along.
  hasta(pelea, 'picada', ARENA + 600);
  hasta(pelea, 'clavado', ARENA + 600);
  expect(pelea.blanco).toBe(ARENA + 200);
  hasta(pelea, 'subida');
  hasta(pelea, 'aviso', ARENA + 600);
  expect(pelea.blanco).toBe(ARENA + 600);
});

test('la picada no apunta fuera de la Arena', () => {
  const { pelea } = pelear();
  hasta(pelea, 'aviso', ARENA);
  expect(pelea.blanco).toBeGreaterThan(ARENA + 50);
  hasta(pelea, 'subida');
  hasta(pelea, 'aviso', ARENA + WIDTH);
  expect(pelea.blanco).toBeLessThan(ARENA + WIDTH - 50);
});

test.each(['pisoton', 'zarpazo'] as const)('clavado, un golpe (%s) cuenta, uno por picada', (con) => {
  const { pelea } = pelear();
  hasta(pelea, 'clavado');
  expect(pelea.golpear(con)).toBe(true);
  expect(pelea.golpes).toBe(2);
  expect([pelea.golpear('pisoton'), pelea.golpear('zarpazo'), pelea.golpes]).toEqual([false, false, 2]);
  // Bouncing off it does not hurt.
  expect(pelea.contacto(false)).toBe('nada');
  hasta(pelea, 'clavado');
  expect(pelea.golpear(con)).toBe(true);
  expect(pelea.golpes).toBe(1);
});

test('fuera de ese momento no se le puede pegar, y tocarlo daña', () => {
  const { pelea } = pelear();
  expect(pelea.contacto(true)).toBe('nada');
  for (const paso of ['aviso', 'picada', 'subida']) {
    hasta(pelea, paso);
    expect([pelea.golpear('zarpazo'), pelea.contacto(true)]).toEqual([false, 'dano']);
  }
  expect(pelea.golpes).toBe(3);
});

test('clavado, caerle encima es un golpe y tocarlo de costado no hace nada', () => {
  const { pelea } = pelear();
  hasta(pelea, 'clavado');
  expect(pelea.contacto(false)).toBe('nada');
  expect(pelea.contacto(true)).toBe('golpe');
  expect(pelea.golpes).toBe(2);
});

test('si la picada le acierta a Panda, no queda clavado', () => {
  const { pelea } = pelear();
  hasta(pelea, 'picada');
  pelea.retirar();
  expect(pelea.paso).toBe('subida');
});

test('con tres golpes el Jefe está vencido', () => {
  const { pelea } = pelear();
  for (let i = 0; i < 3; i++) {
    hasta(pelea, 'clavado');
    pelea.golpear('zarpazo');
    if (i < 2) hasta(pelea, 'aviso');
  }
  expect([pelea.golpes, pelea.paso]).toEqual([0, 'vencido']);
  pelea.tick(20000, ARENA + 200);
  expect([pelea.paso, pelea.contacto(false)]).toEqual(['vencido', 'nada']);
});

test('sin Corazones, desde la Caja del Jefe la pelea empieza de nuevo', () => {
  const rules = new Rules(0);
  rules.leaveCaja();
  rules.reachCaja(LEVELS[0].cajas[2]);
  rules.leaveCaja();
  rules.enterArena(ARENA + 100);
  hasta(rules.pelea!, 'clavado');
  rules.pelea!.golpear('zarpazo');
  const { levelIndex, previousAtunes, caja, secretoUsed } = rules.retry();
  const otra = new Rules(levelIndex, previousAtunes, caja, secretoUsed);
  expect([otra.puntoDeControlX, otra.pelea]).toEqual([LEVELS[0].cajas[2], undefined]);
  otra.leaveCaja();
  otra.enterArena(ARENA + 100);
  expect(otra.pelea!.golpes).toBe(3);
});

test('la picada va desde lo alto hasta el suelo, y desde ahí vuelve a subir', () => {
  const de = { desde: 100, blanco: 500 };
  const en = (paso: string, t: number) => condorEn(paso, t, de, 470, { x: 900, y: 180 });
  expect(en('entrada', 0)).toEqual({ x: 900, y: 180 });
  expect(en('entrada', 1)).toEqual({ x: 500, y: ALTO_Y });
  expect(en('aviso', 0.5)).toEqual({ x: 100, y: ALTO_Y });
  expect(en('picada', 0)).toEqual({ x: 100, y: ALTO_Y });
  expect(en('picada', 1)).toEqual(en('clavado', 0));
  expect(en('clavado', 0).x).toBe(500);
  expect(en('clavado', 0).y).toBeGreaterThan(400);
  expect(en('subida', 1)).toEqual({ x: 500, y: ALTO_Y });
});

test('el susto: unos 2 segundos Pompuda, sin control y sin daño, antes de que el Jefe ataque', () => {
  const { rules, pelea } = pelear();
  pelea.tick(1900, ARENA + 200);
  expect([rules.controllable, rules.pompuda, rules.swipe(), rules.hit(), rules.hearts]).toEqual([false, true, false, 'ignored', 3]);
  expect(pelea.paso).toBe('entrada');
  pelea.tick(200, ARENA + 200);
  expect([rules.controllable, rules.pompuda, rules.swipe(), rules.hit()]).toEqual([true, false, true, 'hurt']);
  expect(pelea.paso).toBe('aviso');
});
