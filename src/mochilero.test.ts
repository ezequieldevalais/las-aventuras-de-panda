import { expect, test } from 'vitest';
import { LEVELS, WIDTH } from './level';
import { aSalvo, caeMochila, cierreEn, cosasEn, dialogo, mochilaEn, tocarSenor, trozosEn, VUELTA_MS } from './mochilero';
import type { Paso } from './pelea';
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
function hasta(pelea: Pelea, paso: Paso, pandaX = ARENA + 200) {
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
  expect([tocarSenor(pelea, false, frente), pelea.golpes]).toEqual(['dano', 3]);
});

test('saltado, tarda un momento en darse vuelta: por la espalda cuenta el Golpe de gatito', () => {
  const { pelea } = pelear();
  const x = pelea.x;
  const espalda = x + 60;
  pasar(pelea, VUELTA_MS - 100, espalda);
  // Still with his back to her, standing.
  expect([pelea.mira, pelea.x]).toEqual([-1, x]);
  expect(tocarSenor(pelea, false, espalda)).toBe('nada');
  expect(pelea.golpear('zarpazo', espalda)).toBe(true);
  expect(pelea.golpes).toBe(2);
  // One golpe per turn.
  expect([pelea.golpear('zarpazo', espalda), tocarSenor(pelea, false, espalda)]).toEqual([false, 'nada']);
  pasar(pelea, 300, espalda);
  expect(pelea.mira).toBe(1);
  // Facing her again: the front.
  expect(tocarSenor(pelea, false, pelea.x + 40)).toBe('dano');
});

test('caerle encima rebota en el bastón, de frente o por la espalda, sin golpe', () => {
  const { pelea } = pelear();
  for (const dx of [-20, 0, 20]) {
    expect(tocarSenor(pelea, true, pelea.x + dx)).toBe('rebote');
    expect(pelea.golpear('pisoton', pelea.x + dx)).toBe(false);
  }
  expect(pelea.golpes).toBe(3);
  // Also while he has yet to turn around after a golpe.
  expect(pelea.golpear('zarpazo', pelea.x + 20)).toBe(true);
  expect(tocarSenor(pelea, true, pelea.x + 20)).toBe('rebote');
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
  for (const paso of ['aviso', 'revoleo'] as const) {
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
  expect([pelea.golpes, pelea.paso]).toEqual([0, 'cierre']);
});

test('en la Fase 2 caerle encima también rebota, y de costado daña siempre', () => {
  const { pelea } = fase2();
  // Already while he changes, when touching him does nothing.
  expect([pelea.paso, tocarSenor(pelea, true, pelea.x), tocarSenor(pelea, false, pelea.x)]).toEqual(['cambio', 'rebote', 'nada']);
  for (const paso of ['aviso', 'revoleo', 'suelo', 'recoge'] as const) {
    hasta(pelea, paso);
    expect([tocarSenor(pelea, true, pelea.x), tocarSenor(pelea, false, pelea.x + 20)]).toEqual(['rebote', 'dano']);
  }
  expect(pelea.golpes).toBe(3);
});

test('en la presentación y en el cierre no hay bastón que valga', () => {
  const rules = new Rules(1);
  rules.leaveCaja();
  rules.enterArena(ARENA + 100);
  const pelea = rules.pelea!;
  expect([pelea.paso, tocarSenor(pelea, true, pelea.x)]).toEqual(['presentacion', 'nada']);
  pelea.vencer();
  expect([pelea.paso, tocarSenor(pelea, true, pelea.x)]).toEqual(['cierre', 'nada']);
});

test('desde el rebote nada suyo la daña, hasta que está en el suelo y fuera de él', () => {
  // On the way up, out of him in the air, back inside him, standing inside him.
  for (const [dentro, enElSuelo] of [[true, false], [false, false], [true, true]]) expect(aSalvo(true, 'revoleo', dentro, enElSuelo)).toBe(true);
  expect(aSalvo(true, 'revoleo', false, true)).toBe(false);
  // Without a rebote, being in the air or inside him is no excuse.
  for (const dentro of [true, false]) expect(aSalvo(false, 'revoleo', dentro, false)).toBe(false);
});

test('si el cambio la agarra adentro de él, no la daña hasta que sale', () => {
  let salvo = aSalvo(false, 'cambio', true, true);
  for (const paso of ['cambio', 'aviso', 'revoleo'] as const) expect((salvo = aSalvo(salvo, paso, true, true))).toBe(true);
  salvo = aSalvo(salvo, 'revoleo', false, true);
  expect(aSalvo(salvo, 'revoleo', true, true)).toBe(false);
  // Out before it ends: as always.
  expect(aSalvo(aSalvo(true, 'cambio', false, true), 'aviso', true, true)).toBe(false);
});

test('el diálogo de la presentación dura para leerlo, y ya no está cuando ataca', () => {
  const rules = new Rules(1);
  rules.leaveCaja();
  rules.enterArena(ARENA + 100);
  const pelea = rules.pelea!;
  let ms = 0;
  for (; pelea.paso === 'presentacion'; pelea.tick(16, ARENA + 100)) if (dialogo(pelea)) ms += 16;
  expect(ms).toBeGreaterThan(3000);
  expect(dialogo(pelea)).toBe(false);
});

test.each([90, 400, 700, 870])('vencido en %i, primero explota la mochila y después se va, entero fuera de la pantalla', (dx) => {
  const x = ARENA + dx;
  expect(cierreEn(0, x, ARENA)).toMatchObject({ x, seVa: false });
  expect(cierreEn(0, x, ARENA).explosionMs).toBeLessThan(0);
  const alIrse = Array.from({ length: 101 }, (_, i) => cierreEn(i / 100, x, ARENA)).find((c) => c.seVa)!;
  expect(alIrse.explosionMs).toBeGreaterThan(600);
  // He is 80 wide.
  const fin = cierreEn(1, x, ARENA).x;
  expect(fin < ARENA - 40 || fin > ARENA + WIDTH + 40).toBe(true);
});

test('los pedazos de la mochila salen de ella y terminan quietos en el suelo', () => {
  for (const { x, y } of trozosEn(0, { x: 500, y: 440 }, 470)) expect([x, y]).toEqual([500, 440]);
  const fin = trozosEn(3000, { x: 500, y: 440 }, 470);
  expect(new Set(fin.map((t) => t.x)).size).toBe(fin.length);
  for (const { y } of fin) expect(y).toBeCloseTo(464);
  expect(trozosEn(4000, { x: 500, y: 440 }, 470)).toEqual(fin);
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
  const en = (paso: Paso, t: number) => mochilaEn(paso, t, pelea, 470);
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
