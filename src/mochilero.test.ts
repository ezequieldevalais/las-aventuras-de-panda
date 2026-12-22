import { expect, test } from 'vitest';
import { LEVELS, WIDTH } from './level';
import { caeMochila, cosasEn, mochilaEn, VUELTA_MS } from './mochilero';
import { Rules } from './rules';

const { x: ARENA } = LEVELS[1].arena!;

// Panda out of the Caja and inside the Arena of the afternoon, after the susto: he walks.
function pelear() {
  const rules = new Rules(1);
  rules.leaveCaja();
  rules.enterArena(ARENA + 100);
  const pelea = rules.pelea!;
  hasta(pelea, 'camina', ARENA + 100);
  return { rules, pelea };
}

type Pelea = NonNullable<Rules['pelea']>;

// Time goes by, a frame at a time, until the Jefe gets to that paso. Panda stays at `pandaX`.
function hasta(pelea: Pelea, paso: string, pandaX = ARENA + 200) {
  for (let i = 0; i < 1000 && pelea.paso !== paso; i++) pelea.tick(16, pandaX);
  expect(pelea.paso).toBe(paso);
}

const pasar = (pelea: Pelea, ms: number, pandaX: number) => {
  for (let i = 0; i < ms; i += 16) pelea.tick(16, pandaX);
};

test('camina hacia Panda, mirándola, sin salirse de la Arena', () => {
  const { pelea } = pelear();
  const antes = pelea.x;
  pasar(pelea, 1000, ARENA + 100);
  expect(pelea.x).toBeLessThan(antes - 50);
  expect(pelea.mira).toBe(-1);
  pasar(pelea, 20000, ARENA);
  expect(pelea.x).toBeGreaterThan(ARENA + 50);
});

test('de frente no se le hace nada, y tocarlo daña', () => {
  const { pelea } = pelear();
  const frente = pelea.x - 40;
  expect(pelea.golpear('zarpazo', frente)).toBe(false);
  expect(pelea.golpear('pisoton', frente)).toBe(false);
  expect([pelea.contacto(true, frente), pelea.contacto(false, frente), pelea.golpes]).toEqual(['dano', 'dano', 3]);
});

test('saltado, tarda un momento en darse vuelta: por la espalda cuenta el Golpe de gatito', () => {
  const { pelea } = pelear();
  const x = pelea.x;
  const espalda = x + 60;
  pasar(pelea, VUELTA_MS - 100, espalda);
  // Still with his back to her, standing.
  expect([pelea.mira, pelea.x]).toEqual([-1, x]);
  expect(pelea.contacto(false, espalda)).toBe('nada');
  expect(pelea.golpear('zarpazo', espalda)).toBe(true);
  expect(pelea.golpes).toBe(2);
  // One golpe per turn.
  expect([pelea.golpear('zarpazo', espalda), pelea.contacto(true, espalda)]).toEqual([false, 'nada']);
  pasar(pelea, 300, espalda);
  expect(pelea.mira).toBe(1);
  // Facing her again: the front.
  expect(pelea.contacto(false, pelea.x + 40)).toBe('dano');
});

test('caerle encima por la espalda también cuenta', () => {
  const { pelea } = pelear();
  expect(pelea.contacto(true, pelea.x + 20)).toBe('golpe');
  expect(pelea.golpes).toBe(2);
});

// Three golpes from behind: he changes to the Fase 2.
function fase2() {
  const pelear_ = pelear();
  const { pelea } = pelear_;
  for (let i = 0; i < 3; i++) {
    const espalda = pelea.x - pelea.mira * 60;
    pelea.tick(16, espalda);
    expect(pelea.golpear('zarpazo', espalda)).toBe(true);
    if (i < 2) pasar(pelea, VUELTA_MS + 100, espalda);
  }
  return pelear_;
}

test('en la Fase 2 no camina: avisa, revolea la mochila, queda en el suelo y la recoge', () => {
  const { pelea } = fase2();
  expect([pelea.fase, pelea.golpes, pelea.paso]).toEqual([1, 3, 'cambio']);
  const x = pelea.x;
  const pasos = new Set<string>();
  hasta(pelea, 'aviso');
  for (let i = 0; i < 700; i++, pelea.tick(16, ARENA + 200)) pasos.add(pelea.paso);
  expect([...pasos]).toEqual(['aviso', 'revoleo', 'suelo', 'recoge']);
  expect(pelea.x).toBe(x);
});

test('en la Fase 2 solo cuenta mientras la mochila está en el suelo, uno por revoleo', () => {
  const { pelea } = fase2();
  for (const paso of ['aviso', 'revoleo']) {
    hasta(pelea, paso);
    expect([pelea.golpear('zarpazo'), pelea.contacto(true)]).toEqual([false, 'dano']);
  }
  hasta(pelea, 'suelo');
  expect(pelea.contacto(false)).toBe('nada');
  expect(pelea.golpear('zarpazo')).toBe(true);
  expect([pelea.paso, pelea.golpear('pisoton'), pelea.golpes]).toEqual(['recoge', false, 2]);
  hasta(pelea, 'suelo');
  expect(pelea.contacto(true)).toBe('golpe');
  hasta(pelea, 'suelo');
  hasta(pelea, 'aviso');
  hasta(pelea, 'suelo');
  expect(pelea.golpear('zarpazo')).toBe(true);
  expect([pelea.golpes, pelea.paso]).toEqual([0, 'vencido']);
});

test.each([100, 480, 860])('la mochila cae en la Arena y lejos de él, con Panda en %i', (dx) => {
  const { pelea } = fase2();
  hasta(pelea, 'aviso', ARENA + dx);
  const cae = caeMochila(pelea);
  expect(Math.abs(cae - pelea.x)).toBeGreaterThanOrEqual(170);
  expect(cae).toBeGreaterThan(ARENA + 30);
  expect(cae).toBeLessThan(ARENA + WIDTH - 30);
});

test('la mochila va de su espalda al suelo y vuelve', () => {
  const { pelea } = fase2();
  hasta(pelea, 'aviso', ARENA + 200);
  const en = (paso: string, t: number) => mochilaEn(paso, t, pelea, 470);
  expect(en('revoleo', 0).x).toBe(pelea.x);
  expect(en('revoleo', 1)).toEqual(en('suelo', 0.5));
  expect(en('suelo', 0).x).toBe(caeMochila(pelea));
  expect(en('recoge', 1)).toEqual(en('revoleo', 0));
});

test('salen volando un termo y dos zapatillas, que dejan lugar para esquivar al lado de la mochila', () => {
  const { pelea } = fase2();
  hasta(pelea, 'aviso', ARENA + 200);
  const cosas = cosasEn(1, pelea, 470);
  expect(cosas.map((c) => c.kind)).toEqual(['termo', 'zapatilla', 'zapatilla']);
  // Down where Panda stands (her body is 52 wide), none of them within 100 of where the mochila lands.
  for (const c of cosas) expect(Math.abs(c.x - caeMochila(pelea))).toBeGreaterThanOrEqual(100);
  for (const c of cosasEn(0, pelea, 470)) expect(c.x).toBe(pelea.x);
});

test('la Tarde termina en una Arena con su Caja, y las dos primeras no se mueven', () => {
  const tarde = LEVELS[1];
  expect(tarde.cajas).toEqual([9460, 21460, 31300]);
  expect(tarde.arena).toEqual({ x: 31350, jefe: 'mochilero' });
  expect(tarde.width).toBe(31600 + WIDTH);
});
