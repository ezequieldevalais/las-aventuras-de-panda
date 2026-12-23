import { expect, test } from 'vitest';
import { LEVELS, WIDTH } from './level';
import { Rules } from './rules';
import { Vacuna, veterinarioEn } from './veterinario';

const { x: ARENA } = LEVELS[2].arena!;

// Panda out of the Caja and inside the Arena of the night: the fight is on.
function pelear() {
  const rules = new Rules(2);
  rules.leaveCaja();
  rules.enterArena(ARENA + 100);
  return rules.pelea!;
}

// Time goes by, a frame at a time, until the Jefe gets to that paso.
function hasta(pelea: ReturnType<typeof pelear>, paso: string) {
  for (let i = 0; i < 1000 && pelea.paso !== paso; i++) pelea.tick(16, ARENA + 200);
  expect(pelea.paso).toBe(paso);
}

function fase2() {
  const pelea = pelear();
  for (let i = 0; i < 3; i++) {
    hasta(pelea, 'trabado');
    pelea.golpear('zarpazo');
    if (i < 2) hasta(pelea, 'aviso');
  }
  return pelea;
}

test('la Noche termina en una Arena con su tercera Caja, y las dos primeras no se mueven', () => {
  const noche = LEVELS[2];
  expect(noche.cajas).toEqual([11180, 21150, 31300]);
  expect(noche.arena).toEqual({ x: 31350, jefe: 'veterinario' });
  expect(noche.width).toBe(31600 + WIDTH);
});

test('Fase 1: avisa, embiste, y con la red trabada se le puede pegar una vez', () => {
  const pelea = pelear();
  for (const paso of ['aviso', 'embestida']) {
    hasta(pelea, paso);
    expect([pelea.golpear('zarpazo'), pelea.contacto(true)]).toEqual([false, 'dano']);
  }
  hasta(pelea, 'trabado');
  expect(pelea.contacto(false)).toBe('nada');
  expect(pelea.contacto(true)).toBe('golpe');
  expect([pelea.golpear('zarpazo'), pelea.golpes]).toEqual([false, 2]);
  // He frees the net.
  expect(pelea.paso).toBe('sale');
});

test('si la red le acierta a Panda, no se traba', () => {
  const pelea = pelear();
  hasta(pelea, 'embestida');
  pelea.retirar();
  expect(pelea.paso).toBe('sale');
});

test('cada embestida cruza la Arena hacia el otro lado, desde donde quedó', () => {
  const en = (paso: string, t: number, turno = 0) => veterinarioEn(paso, t, turno, 0);
  expect(en('entrada', 0)).toBeGreaterThan(WIDTH);
  expect(en('entrada', 1)).toBe(en('aviso', 0));
  expect(en('aviso', 0)).toBeGreaterThan(WIDTH - 100);
  expect(en('embestida', 0)).toBe(en('aviso', 0));
  expect(en('embestida', 1)).toBeLessThan(100);
  expect([en('trabado', 0.5), en('sale', 1)]).toEqual([en('embestida', 1), en('embestida', 1)]);
  expect(en('aviso', 0, 1)).toBe(en('sale', 1, 0));
  expect(en('embestida', 1, 1)).toBe(en('aviso', 0, 0));
});

test('Fase 2: tira vacunas; una que solo pasa no le hace nada, y tocarlo daña', () => {
  const pelea = fase2();
  expect([pelea.fase, pelea.golpes, pelea.paso]).toEqual([1, 3, 'cambio']);
  hasta(pelea, 'apunta');
  hasta(pelea, 'tirada');
  expect([pelea.golpear('zarpazo'), pelea.contacto(true), pelea.contacto(false), pelea.golpes]).toEqual([false, 'dano', 'dano', 3]);
});

// The vacuna flies until that happens, with the fight going on.
function volar(pelea: ReturnType<typeof pelear>, vacuna: Vacuna, fin: () => boolean) {
  for (let i = 0; i < 1000 && !fin(); i++) {
    pelea.tick(16, ARENA + 30);
    vacuna.tick(16);
  }
}

test('una vacuna devuelta, aun desde la otra punta, le llega a tiempo y cuenta como golpe', () => {
  const pelea = fase2();
  hasta(pelea, 'tirada');
  const vacuna = new Vacuna(ARENA);
  const salio = vacuna.x;
  volar(pelea, vacuna, () => vacuna.x <= ARENA + 60);
  expect([vacuna.x < salio, vacuna.llego]).toEqual([true, false]);
  vacuna.devolver();
  volar(pelea, vacuna, () => vacuna.llego);
  expect(pelea.golpear('vacuna')).toBe(true);
  expect([pelea.golpes, pelea.paso]).toEqual([2, 'guarda']);
});

test('con tres vacunas devueltas está vencido', () => {
  const pelea = fase2();
  for (let i = 0; i < 3; i++) {
    hasta(pelea, 'tirada');
    pelea.golpear('vacuna');
    if (i < 2) hasta(pelea, 'apunta');
  }
  expect(pelea.paso).toBe('cierre');
  hasta(pelea, 'vencido');
});

test('recién tirada no se puede devolver: primero tiene que volar lejos de él', () => {
  const pelea = fase2();
  hasta(pelea, 'tirada');
  const vacuna = new Vacuna(ARENA);
  const salio = vacuna.x;
  expect([vacuna.devolver(), vacuna.devuelta]).toEqual([false, false]);
  volar(pelea, vacuna, () => vacuna.x <= salio - 200);
  expect(vacuna.devolver()).toBe(false);
  // Well before it gets to where Panda normally waits.
  volar(pelea, vacuna, () => vacuna.x <= ARENA + 400);
  expect([vacuna.devolver(), vacuna.devuelta]).toEqual([true, true]);
});
