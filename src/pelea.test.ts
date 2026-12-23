import { expect, test } from 'vitest';
import { ALTO_Y, CONDOR, condorEn, PICADA, VUELO, VUELO_Y } from './condor';
import { GRAVITY, HEIGHT, JUMP_SPEED, LEVELS, SPEED, WIDTH } from './level';
import { Pelea, type Paso } from './pelea';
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
function hasta(pelea: ReturnType<typeof pelear>['pelea'], paso: Paso, pandaX = ARENA + 200) {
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
  expect([rules.pelea!.golpes, rules.pelea!.paso]).toEqual([3, 'presentacion']);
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
  for (const paso of ['aviso', 'picada', 'subida'] as const) {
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

// Three golpes in the Fase 1: the Cóndor changes to the Fase 2.
function fase2() {
  const pelear_ = pelear();
  const { pelea } = pelear_;
  for (let i = 0; i < 3; i++) {
    hasta(pelea, 'clavado');
    pelea.golpear('zarpazo');
    if (i < 2) hasta(pelea, 'aviso');
  }
  return pelear_;
}

test('con tres golpes no se va: cambia a la Fase 2, con tres golpes por delante', () => {
  const { pelea } = fase2();
  expect([pelea.fase, pelea.golpes, pelea.paso]).toEqual([1, 3, 'cambio']);
  // While it changes nothing hurts and nothing counts.
  expect([pelea.contacto(true), pelea.golpear('pisoton'), pelea.golpes]).toEqual(['nada', false, 3]);
  // The first attack is warned.
  hasta(pelea, 'acecho');
  expect([pelea.tocado, pelea.turno]).toEqual([false, 0]);
});

test('en la Fase 2 no toca el suelo: avisa, pasa volando y vuelve a avisar, hacia el otro lado', () => {
  const { pelea } = fase2();
  const pasos = new Set<string>();
  hasta(pelea, 'acecho');
  for (let i = 0; i < 1000; i++, pelea.tick(16, ARENA + 200)) pasos.add(pelea.paso);
  expect([...pasos]).toEqual(['acecho', 'pasada']);
  expect(pelea.turno).toBeGreaterThan(1);
});

test('en la Fase 2 solo cuenta el Pisotón, uno por pasada, y de costado daña', () => {
  const { pelea } = fase2();
  hasta(pelea, 'acecho');
  expect([pelea.contacto(true), pelea.golpear('pisoton')]).toEqual(['dano', false]);
  hasta(pelea, 'pasada');
  expect([pelea.golpear('zarpazo'), pelea.contacto(false)]).toEqual([false, 'dano']);
  expect(pelea.contacto(true)).toBe('golpe');
  // It goes on with its flight.
  expect([pelea.golpes, pelea.paso]).toEqual([2, 'pasada']);
  expect([pelea.contacto(true), pelea.contacto(false)]).toEqual(['nada', 'nada']);
});

test('después de acertarle a Panda, la pasada sigue', () => {
  const { pelea } = fase2();
  hasta(pelea, 'pasada');
  pelea.retirar();
  expect([pelea.paso, pelea.t]).toEqual(['pasada', 0]);
});

test('con otros tres golpes empieza el cierre, y al terminar el Jefe está vencido', () => {
  const { pelea } = fase2();
  for (let i = 0; i < 3; i++) {
    hasta(pelea, 'pasada');
    expect(pelea.contacto(true)).toBe('golpe');
    if (i < 2) hasta(pelea, 'acecho');
  }
  expect([pelea.golpes, pelea.paso, pelea.t]).toEqual([0, 'cierre', 0]);
  pelea.tick(20000, ARENA + 200);
  expect([pelea.paso, pelea.contacto(false)]).toEqual(['vencido', 'nada']);
});

test('perder en la Fase 2 vuelve a la Fase 1', () => {
  const { rules } = fase2();
  const { levelIndex, previousAtunes, caja, secretoUsed } = rules.retry();
  const otra = new Rules(levelIndex, previousAtunes, caja, secretoUsed);
  otra.leaveCaja();
  otra.enterArena(ARENA + 100);
  expect([otra.pelea!.fase, otra.pelea!.golpes]).toEqual([0, 3]);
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
  const de = { desde: 100, blanco: 500, arenaX: 0, turno: 0 };
  const en = (paso: Paso, t: number) => condorEn(paso, t, de, 470, { x: 900, y: 180 });
  expect(en('aviso', 0.5)).toEqual({ x: 100, y: ALTO_Y });
  expect(en('picada', 0)).toEqual({ x: 100, y: ALTO_Y });
  expect(en('picada', 1)).toEqual(en('clavado', 0));
  expect(en('clavado', 0).x).toBe(500);
  expect(en('clavado', 0).y).toBeGreaterThan(400);
  expect(en('subida', 1)).toEqual({ x: 500, y: ALTO_Y });
});

test('en la Fase 2 sube del suelo y cruza la Arena de lado a lado, por encima de Panda', () => {
  const de = { desde: 0, blanco: 500, arenaX: 0, turno: 0 };
  const en = (paso: Paso, t: number, turno = 0) => condorEn(paso, t, { ...de, turno }, 470, { x: 0, y: 0 });
  expect(en('cambio', 0)).toEqual(en('clavado', 0));
  expect(en('cambio', 1)).toEqual(en('acecho', 0));
  // Off the screen while it warns.
  expect(en('acecho', 0.5).x).toBeGreaterThan(WIDTH);
  expect(en('pasada', 0)).toEqual(en('acecho', 0));
  expect(en('pasada', 0.5)).toEqual({ x: WIDTH / 2, y: VUELO_Y });
  expect(en('pasada', 1).x).toBeLessThan(0);
  // The next one comes back from where this one left.
  expect(en('acecho', 0, 1)).toEqual(en('pasada', 1, 0));
  // Its body, down to 44 under its middle, passes over Panda standing on the path (52 tall).
  expect(VUELO_Y + 44).toBeLessThan(470 - 52);
});

// Wholly on screen: the sprite is 160x88, smaller while far.
const entero = ({ x, y }: { x: number; y: number }, escala = 1) =>
  x >= 80 * escala && x <= WIDTH - 80 * escala && y >= 44 * escala && y <= HEIGHT - 44 * escala;

test.each([50, 300, 480, 528, 910])('la presentación: desde el cielo (x %i) da dos vueltas a la vista, sin saltos, hasta donde ataca', (x) => {
  const cielo = { x, y: 196 };
  const en = (paso: Paso, t: number) => condorEn(paso, t, { desde: 700, blanco: 700, arenaX: 0, turno: 0 }, 470, cielo);
  expect(en('presentacion', 0).x).toBeCloseTo(cielo.x);
  expect(en('presentacion', 0).y).toBeCloseTo(cielo.y);
  expect(en('presentacion', 1).x).toBeCloseTo(en('aviso', 0).x);
  expect(en('presentacion', 1).y).toBeCloseTo(en('aviso', 0).y);
  const cuadros = CONDOR.presentacionMs / 16;
  let vueltas = 0;
  let tapado = 0;
  for (let i = 1; i <= cuadros; i++) {
    const [a, b] = [en('presentacion', (i - 1) / cuadros), en('presentacion', i / cuadros)];
    expect(entero(b, 0.6)).toBe(true);
    if (i > cuadros * 0.2) expect(entero(b)).toBe(true);
    // No faster than 900 px a second.
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThan(900 * 0.016);
    const giro = Math.atan2(b.y - 200, b.x - WIDTH / 2) - Math.atan2(a.y - 200, a.x - WIDTH / 2);
    vueltas += Math.atan2(Math.sin(giro), Math.cos(giro)) / (2 * Math.PI);
    // The marker on touch, which is the lowest: 140 wide, down to 106.
    if (Math.abs(b.x - WIDTH / 2) < 150 && b.y - 44 < 106) tapado++;
  }
  expect(Math.abs(vueltas)).toBeGreaterThan(1.95);
  expect(tapado / cuadros).toBeLessThan(0.25);
});

test.each([-40, 100, 480, 700, 1000])('el cierre: vencido en x %i, cruza la pantalla entera y sale', (x) => {
  const vencido = { x, y: VUELO_Y };
  const en = (t: number) => condorEn('cierre', t, { desde: 0, blanco: 500, arenaX: 0, turno: 0 }, 470, vencido);
  expect(en(0)).toEqual(vencido);
  const camino = Array.from({ length: 101 }, (_, i) => en(i / 100));
  const aLaVista = camino.filter((p) => entero(p));
  expect(aLaVista.length).toBeGreaterThan(75);
  const xs = aLaVista.map((p) => p.x);
  expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(700);
  expect(Math.abs(en(1).x - WIDTH / 2)).toBeGreaterThan(WIDTH / 2 + 80);
});

test('la pasada de la Fase 2 dura unos 2 segundos, y sin Alas se le cae encima desde la Rama alta', () => {
  const rama = LEVELS[0].platforms.find((p) => p.x > ARENA && p.y === 250)!;
  const paso = 1 / 60;
  // Panda waits on the end of the Rama the Cóndor flies towards, and walks or jumps off `espera` seconds into the pasada.
  const cae = (turno: number, espera: number, salto: boolean) => {
    const { pelea } = fase2();
    for (let i = 0; i <= turno; i++) {
      if (i) hasta(pelea, 'pasada');
      hasta(pelea, 'acecho');
    }
    hasta(pelea, 'pasada');
    expect(pelea.turno).toBe(turno);
    const hacia = turno % 2 ? 1 : -1;
    // Her body is 52x52: the Rama holds her until all of it is off.
    let x = hacia < 0 ? rama.x : rama.x + rama.width;
    let pies = rama.y;
    let vy = salto ? -JUMP_SPEED : 0;
    for (let s = 0; pelea.paso === 'pasada' && pies < 470; s += paso) {
      const antes = pies;
      if (s >= espera) {
        x += hacia * SPEED * paso;
        if (salto || x + 26 < rama.x || x - 26 > rama.x + rama.width) {
          vy += GRAVITY * paso;
          pies += vy * paso;
        }
      }
      const condor = condorEn(pelea.paso, pelea.t, pelea, 470, { x: 0, y: 0 });
      // Its body: 80 wide, from 12 above its middle to 44 under it.
      const top = condor.y - 12;
      if (Math.abs(x - condor.x) < 66 && pies > top && pies - 52 < top + 56) return pelea.contacto(vy > 0 && antes <= top + 8);
      pelea.tick(paso * 1000, x);
    }
    return 'nada';
  };
  const { pelea } = fase2();
  hasta(pelea, 'pasada');
  pelea.tick(2300, ARENA);
  expect(pelea.paso).toBe('acecho');
  for (const turno of [0, 1])
    for (const salto of [false, true]) {
      const aciertos = Array.from({ length: 120 }, (_, i) => cae(turno, i / 60, salto)).filter((r) => r === 'golpe');
      // At least a quarter of a second to get it right.
      expect(aciertos.length).toBeGreaterThanOrEqual(15);
    }
});

test('el susto: toda la presentación Pompuda, sin control y sin daño, antes de que el Jefe ataque', () => {
  const { rules, pelea } = pelear();
  pelea.tick(CONDOR.presentacionMs - 100, ARENA + 200);
  expect([rules.controllable, rules.pompuda, rules.swipe(), rules.hit(), rules.hearts]).toEqual([false, true, false, 'ignored', 3]);
  expect(pelea.paso).toBe('presentacion');
  pelea.tick(200, ARENA + 200);
  expect([rules.controllable, rules.pompuda, rules.swipe(), rules.hit()]).toEqual([true, false, true, 'hurt']);
  expect(pelea.paso).toBe('aviso');
});

// A Jefe with its own times.
const lento = () => new Pelea({ fases: [PICADA, VUELO], presentacionMs: 5000, cierreMs: 3000 }, ARENA);

test('cada Jefe define cuánto dura su presentación: el susto dura lo mismo y recién después ataca', () => {
  const { rules } = pelear();
  const pelea = (rules.pelea = lento());
  pelea.tick(2500, ARENA + 200);
  expect([pelea.paso, pelea.t]).toEqual(['presentacion', 0.5]);
  pelea.tick(2400, ARENA + 200);
  expect([pelea.paso, rules.controllable, rules.hit(), pelea.contacto(false)]).toEqual(['presentacion', false, 'ignored', 'nada']);
  pelea.tick(100, ARENA + 200);
  expect([pelea.paso, rules.controllable]).toEqual(['aviso', true]);
});

test('en el cierre Panda tiene control, y nada daña ni cuenta hasta que el Jefe está vencido', () => {
  const { rules } = pelear();
  const pelea = (rules.pelea = lento());
  pelea.vencer();
  pelea.tick(1500, ARENA + 200);
  expect([pelea.paso, pelea.t, rules.controllable]).toEqual(['cierre', 0.5, true]);
  expect([pelea.contacto(true), pelea.contacto(false), pelea.golpear('pisoton'), pelea.golpes]).toEqual(['nada', 'nada', false, 0]);
  pelea.tick(1400, ARENA + 200);
  expect(pelea.paso).toBe('cierre');
  pelea.tick(100, ARENA + 200);
  expect(pelea.paso).toBe('vencido');
});
