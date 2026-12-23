import { expect, test } from 'vitest';
import { VACUNA } from './art/veterinario';
import { LEVELS, WIDTH } from './level';
import { Rules } from './rules';
import type { Paso } from './pelea';
import { alCielo, aparecio, caidaEn, CONTRA_EL, lluvia, MEDIA_PANDA, relampago, truenos, Vacuna, VETERINARIO, veterinarioEn } from './veterinario';

const { x: ARENA } = LEVELS[2].arena!;

// Panda out of the Caja and inside the Arena of the night: the fight is on.
function pelear() {
  const rules = new Rules(2);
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
  for (const paso of ['aviso', 'embestida'] as const) {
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
  const en = (paso: Paso, t: number, turno = 0) => veterinarioEn(paso, t, turno, 0);
  expect([en('presentacion', 0), en('presentacion', 1)]).toEqual([en('aviso', 0), en('aviso', 0)]);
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

test('en la Fase 2 el primer tiro es recto, y después alterna con uno al cielo', () => {
  const pelea = fase2();
  const tiros = [];
  for (let i = 0; i < 4; i++) {
    hasta(pelea, 'tirada');
    tiros.push(alCielo(pelea.turno));
    hasta(pelea, 'apunta');
  }
  expect(tiros).toEqual([false, true, false, true]);
});

test('con tres vacunas devueltas, en los tiros rectos, está vencido', () => {
  const pelea = fase2();
  let tiros = 0;
  while (pelea.golpes) {
    hasta(pelea, 'tirada');
    if (!alCielo(pelea.turno)) pelea.golpear('vacuna');
    if (pelea.golpes) hasta(pelea, 'apunta');
    tiros++;
  }
  // Three straight and the two to the sky between them.
  expect(tiros).toBe(5);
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

// The presentación, 10 ms at a time.
const presentacion = Array.from({ length: VETERINARIO.presentacionMs / 10 + 1 }, (_, i) => (i * 10) / VETERINARIO.presentacionMs);

test('relampaguea suave: dos destellos separados por más de medio segundo, nunca blanco pleno', () => {
  const luz = presentacion.map(relampago);
  expect(Math.max(...luz)).toBeLessThanOrEqual(0.6);
  // Where it starts to light up.
  const empieza = luz.flatMap((a, i) => (a > 0 && !luz[i - 1] ? [i * 10] : []));
  expect(empieza).toHaveLength(2);
  expect(empieza[1] - empieza[0]).toBeGreaterThan(500);
  // Each with its trueno, and dark again before he attacks.
  expect([truenos(0), truenos(1), luz[0], luz.at(-1)]).toEqual([0, 2, 0, 0]);
});

test('el Veterinario aparece con el último destello, no antes, y queda más de un segundo a la vista', () => {
  const visto = presentacion.findIndex(aparecio);
  expect(truenos(presentacion[visto])).toBe(2);
  expect(relampago(presentacion[visto])).toBeGreaterThan(0.4);
  expect(VETERINARIO.presentacionMs - visto * 10).toBeGreaterThan(1000);
});

// Half of a vacuna coming down.
const ANCHO = VACUNA[0].length * 2 / 2;
// From the wall to the Veterinario's body, at his end: where the middle of Panda can stand.
const PARADA = [ARENA + MEDIA_PANDA, veterinarioEn('tirada', 0, 1, ARENA) - CONTRA_EL];

test('las tres del cielo: una cae donde estaba Panda, y siempre hay cerca un lugar con aire donde pararse', () => {
  for (let x = PARADA[0]; x <= PARADA[1]; x++) {
    const puntos = lluvia(x, ARENA);
    expect(puntos).toHaveLength(3);
    expect(puntos).toContain(x);
    for (const punto of puntos) expect(punto >= PARADA[0] && punto <= PARADA[1]).toBe(true);
    // Not touched by any, with 10 to spare, and a short step away: 60 is a quarter of a second.
    const salvo = (p: number) => p >= PARADA[0] && p <= PARADA[1] && puntos.every((punto) => Math.abs(p - punto) > MEDIA_PANDA + ANCHO + 10);
    expect([x - 60, x - 45, x + 45, x + 60].some(salvo), `Panda at ${x - ARENA}`).toBe(true);
  }
});

test('desde el aire encima de él tampoco apuntan afuera de donde se puede estar', () => {
  expect(Math.max(...lluvia(ARENA + WIDTH, ARENA))).toBeLessThanOrEqual(PARADA[1]);
});

test('cada punto se avisa casi un segundo antes de que caiga, y la última cae antes de que termine el tiro', () => {
  const [, dura] = VETERINARIO.fases[1].ataque.find(([paso]) => paso === 'tirada')!;
  for (const i of [0, 1, 2]) {
    const pasos = Array.from({ length: dura / 10 }, (_, k) => caidaEn(i, (k * 10) / dura).paso);
    expect([...new Set(pasos)]).toEqual(['sube', 'aviso', 'cae', 'clavada', 'fin']);
    expect(pasos.filter((paso) => paso === 'aviso').length * 10).toBeGreaterThanOrEqual(800);
  }
});
