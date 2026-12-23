import { expect, test } from 'vitest';
import { LEVELS, WIDTH } from './level';
import { Onda, perroEn } from './perro';
import type { Paso } from './pelea';
import { Rules } from './rules';

const [, , , cueva] = LEVELS;
const ARENA = 28550;

// Panda out of the Caja and inside the Arena of the Cueva: the fight is on.
function pelear(rules = new Rules(3)) {
  rules.leaveCaja();
  rules.enterArena(ARENA + 100);
  return rules.pelea!;
}

// Time goes by, a frame at a time, until the Jefe gets to that paso.
function hasta(pelea: ReturnType<typeof pelear>, paso: Paso) {
  for (let i = 0; i < 1000 && pelea.paso !== paso; i++) pelea.tick(16, ARENA + 200);
  expect(pelea.paso).toBe(paso);
}

function fase2() {
  const pelea = pelear();
  for (let i = 0; i < 3; i++) {
    hasta(pelea, 'mareado');
    pelea.golpear('zarpazo');
    if (i < 2) hasta(pelea, 'aviso');
  }
  return pelea;
}

test('la Cueva termina en una Arena con su tercera Caja', () => {
  expect(cueva.cajas).toEqual([10700, 18000, 28500]);
  expect(cueva.arena).toEqual({ x: ARENA, jefe: 'perro' });
});

test('Fase 1: avisa, embiste, y mareado contra la pared se le puede pegar una vez', () => {
  const pelea = pelear();
  for (const paso of ['aviso', 'embestida'] as const) {
    hasta(pelea, paso);
    expect([pelea.golpear('zarpazo'), pelea.contacto(true)]).toEqual([false, 'dano']);
  }
  hasta(pelea, 'mareado');
  expect(pelea.contacto(false)).toBe('nada');
  expect(pelea.contacto(true)).toBe('golpe');
  expect([pelea.golpear('zarpazo'), pelea.golpes, pelea.paso]).toEqual([false, 2, 'sale']);
});

test('cada embestida cruza la Arena hasta la pared del otro lado', () => {
  const en = (paso: Paso, t: number, turno = 0) => perroEn(paso, t, turno, 0);
  expect(en('presentacion', 0)).toBeGreaterThan(WIDTH);
  expect(en('presentacion', 1)).toBe(en('aviso', 0));
  expect(en('embestida', 0)).toBe(en('aviso', 0));
  expect(en('embestida', 0)).toBeGreaterThan(WIDTH - 100);
  expect(en('embestida', 1)).toBeLessThan(100);
  expect([en('mareado', 0.5), en('sale', 1)]).toEqual([en('embestida', 1), en('embestida', 1)]);
  expect(en('aviso', 0, 1)).toBe(en('sale', 1, 0));
  expect(en('embestida', 1, 1)).toBe(en('aviso', 0, 0));
});

test('Fase 2: tres ladridos, cada uno con su aviso, y después jadea', () => {
  const pelea = fase2();
  expect([pelea.fase, pelea.golpes, pelea.paso]).toEqual([1, 3, 'cambio']);
  const pasos: string[] = [];
  for (let i = 0; i < 1000 && pelea.paso !== 'repone'; i++) {
    if (pelea.paso !== pasos.at(-1)) pasos.push(pelea.paso);
    if (pelea.paso !== 'jadea') expect([pelea.golpear('zarpazo'), pelea.golpear('pisoton')]).toEqual([false, false]);
    pelea.tick(16, ARENA + 200);
  }
  expect(pasos).toEqual(['cambio', 'toma', 'ladrido', 'toma', 'ladrido', 'toma', 'ladrido', 'jadea']);
});

test('jadeando se le puede pegar, y con tres golpes se va corriendo y queda vencido', () => {
  const pelea = fase2();
  for (let i = 0; i < 3; i++) {
    hasta(pelea, 'jadea');
    expect(pelea.contacto(true)).toBe('golpe');
    if (i < 2) hasta(pelea, 'toma');
  }
  expect([pelea.paso, pelea.contacto(false)]).toEqual(['cierre', 'nada']);
  // From where he was panting to wholly off the screen: he is 96 wide.
  expect(perroEn('cierre', 0, 0, 0)).toBe(perroEn('jadea', 1, 0, 0));
  expect(perroEn('cierre', 1, 0, 0)).toBeGreaterThan(WIDTH + 48);
  hasta(pelea, 'vencido');
});

test('la onda del ladrido cruza toda la Arena hacia la izquierda', () => {
  const onda = new Onda(ARENA);
  const salio = onda.x;
  onda.tick(100);
  expect([onda.x < salio, onda.fuera]).toEqual([true, false]);
  onda.tick(3000);
  expect(onda.fuera).toBe(true);
});

test('el jadeo alcanza para llegar desde la otra punta saltando la última onda', () => {
  const pelea = fase2();
  hasta(pelea, 'jadea');
  let ms = 0;
  for (; pelea.paso === 'jadea'; ms += 16) pelea.tick(16, ARENA + 30);
  // From one end to a Golpe de gatito of him, at Panda's speed.
  expect(ms * 0.26).toBeGreaterThan(perroEn('jadea', 0, 0, 0) - 30 - 90);
});

test('sin Corazones, la pelea vuelve desde la Fase 1', () => {
  const rules = new Rules(3);
  rules.leaveCaja();
  rules.reachCaja(cueva.cajas[2]);
  const pelea = pelear(rules);
  for (let i = 0; i < 3; i++) {
    hasta(pelea, 'mareado');
    pelea.golpear('zarpazo');
  }
  const { levelIndex, previousAtunes, caja } = rules.retry();
  const otra = new Rules(levelIndex, previousAtunes, caja);
  expect([otra.puntoDeControlX, otra.pelea]).toEqual([28500, undefined]);
  expect([pelear(otra).fase, otra.pelea!.golpes]).toEqual([0, 3]);
});
