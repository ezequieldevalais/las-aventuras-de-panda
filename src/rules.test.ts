import { expect, test } from 'vitest';
import { LEVELS, START_X } from './level';
import { Bandurria, Rules, INICIO, PASO_MS, ESPERA_MS, chaquetaFlight, liebreRun, fogonPhase, fugaPhase, teroAttack, RamaFloja, truchaJump, formatTiempo, topoPhase, liebreVuelta, murcielagoPhase, chimangoEntra,
} from './rules';

// A level with Panda already out of the Caja it starts in.
function outside(...args: ConstructorParameters<typeof Rules>) {
  const rules = new Rules(...args);
  rules.leaveCaja();
  return rules;
}

test('cada nivel empieza dentro de una Caja, y nada daña a Panda hasta que sale', () => {
  for (const levelIndex of LEVELS.keys()) {
    const rules = new Rules(levelIndex);
    expect([rules.inCaja, rules.puntoDeControlX]).toEqual([true, START_X]);
    expect([rules.hit(), rules.fall(), rules.swipe(), rules.hearts]).toEqual(['ignored', 'ignored', false, 3]);
    rules.leaveCaja();
    expect(rules.hit()).toBe('hurt');
  }
});

test('Panda gana al llegar a la camita', () => {
  const rules = outside();
  expect(rules.won).toBe(false);
  rules.reachBed();
  expect(rules.won).toBe(true);
});

test('un golpe quita un corazón', () => {
  const rules = outside();
  expect(rules.hearts).toBe(3);
  expect(rules.hit()).toBe('hurt');
  expect(rules.hearts).toBe(2);
});

test('tras un golpe Panda es invulnerable un instante', () => {
  const rules = outside();
  rules.hit();
  rules.tick(1400);
  expect(rules.invulnerable).toBe(true);
  expect(rules.hit()).toBe('ignored');
  expect(rules.hearts).toBe(2);
  rules.tick(100);
  expect(rules.invulnerable).toBe(false);
  expect(rules.hit()).toBe('hurt');
  expect(rules.hearts).toBe(1);
});

test('caer en un pozo quita un corazón aunque Panda sea invulnerable', () => {
  const rules = outside();
  rules.hit();
  expect(rules.fall()).toBe('respawn');
  expect(rules.hearts).toBe(1);
  expect(rules.invulnerable).toBe(true);
});

test('Panda reaparece en el último punto de control, que nunca retrocede', () => {
  const rules = outside();
  expect(rules.puntoDeControlX).toBe(START_X);
  rules.passPuntoDeControl(950);
  rules.passPuntoDeControl(500);
  expect(rules.puntoDeControlX).toBe(950);
});

test.each(['hit', 'fall'] as const)('sin corazones el nivel se reinicia (%s)', (damage) => {
  const rules = outside();
  for (let i = 0; i < 2; i++) {
    rules[damage]();
    rules.tick(2000);
  }
  expect(rules[damage]()).toBe('restart');
  expect(rules.hearts).toBe(0);
  rules.tick(2000);
  expect(rules[damage]()).toBe('ignored');
});

test('después de ganar ya no hay daño', () => {
  const rules = outside();
  rules.reachBed();
  expect(rules.hit()).toBe('ignored');
  expect(rules.fall()).toBe('ignored');
  expect(rules.hearts).toBe(3);
});

test('comer un churro da alas; con alas recupera un corazón, hasta 3', () => {
  const rules = outside();
  rules.hit();
  rules.eatChurro();
  expect(rules.wings).toBe(true);
  expect(rules.hearts).toBe(2);
  rules.eatChurro();
  expect(rules.hearts).toBe(3);
  rules.eatChurro();
  expect(rules.hearts).toBe(3);
});

test('un golpe quita las alas sin quitar corazón', () => {
  const rules = outside();
  rules.eatChurro();
  expect(rules.hit()).toBe('wingsLost');
  expect(rules.wings).toBe(false);
  expect(rules.hearts).toBe(3);
  expect(rules.hit()).toBe('ignored');
});

test('un pozo quita las alas y un corazón', () => {
  const rules = outside();
  rules.eatChurro();
  expect(rules.fall()).toBe('respawn');
  expect(rules.wings).toBe(false);
  expect(rules.hearts).toBe(2);
});

test('con alas, Panda aletea una sola vez antes de tocar el piso', () => {
  const rules = outside();
  expect(rules.flap()).toBe(false);
  rules.eatChurro();
  expect([rules.flap(), rules.flap()]).toEqual([true, false]);
  rules.land();
  expect(rules.flap()).toBe(true);
});

test('sin alas no hay aleteos', () => {
  const rules = outside();
  rules.eatChurro();
  rules.hit();
  rules.land();
  expect(rules.flap()).toBe(false);
});

test('el golpe de gatito es corto y tiene una pausa antes del siguiente', () => {
  const rules = outside();
  expect(rules.swiping).toBe(false);
  expect(rules.swipe()).toBe(true);
  expect(rules.swiping).toBe(true);
  rules.tick(150);
  expect(rules.swiping).toBe(false);
  expect(rules.swipe()).toBe(false);
  rules.tick(250);
  expect(rules.swipe()).toBe(true);
});

test('cada Atún suma uno, y se conservan al caer en un Pozo', () => {
  const rules = outside();
  expect(rules.atunes).toBe(0);
  rules.eatAtun(100);
  rules.eatAtun(101);
  rules.fall();
  expect(rules.atunes).toBe(2);
});

test('una Bandurria molestada se alerta 1 s antes de perseguir', () => {
  const bird = new Bandurria();
  expect(bird.anger()).toBe(true);
  expect(bird.mood).toBe('alert');
  bird.tick(900);
  expect(bird.anger()).toBe(false);
  expect(bird.mood).toBe('alert');
  bird.tick(100);
  expect(bird.mood).toBe('chasing');
});

test('una Bandurria enojada persigue unos 4 s, jadea unos 2 s y vuelve a estar tranquila', () => {
  const bird = new Bandurria();
  expect(bird.mood).toBe('calm');
  expect(bird.anger()).toBe(true);
  bird.tick(1000);
  bird.tick(3900);
  expect(bird.mood).toBe('chasing');
  bird.tick(100);
  expect(bird.mood).toBe('panting');
  bird.tick(1900);
  expect(bird.mood).toBe('panting');
  bird.tick(100);
  expect(bird.mood).toBe('calm');
  bird.tick(10000);
  expect(bird.mood).toBe('calm');
});

test('molestar a una Bandurria que ya persigue no alarga la persecución', () => {
  const bird = new Bandurria();
  bird.anger();
  bird.tick(1000);
  bird.tick(3000);
  expect(bird.anger()).toBe(false);
  bird.tick(1000);
  expect(bird.mood).toBe('panting');
});

test('una Bandurria se puede vencer mientras persigue o jadea, no tranquila ni en alerta', () => {
  const bird = new Bandurria();
  expect(bird.vulnerable).toBe(false);
  bird.anger();
  expect(bird.vulnerable).toBe(false);
  bird.tick(1000);
  expect(bird.vulnerable).toBe(true);
  bird.tick(4000);
  expect(bird.anger()).toBe(false);
  expect(bird.mood).toBe('panting');
  expect(bird.vulnerable).toBe(true);
  bird.tick(2000);
  expect(bird.vulnerable).toBe(false);
});

test('a lo que se puede vencer se le cae encima también estando Pompuda', () => {
  const rules = outside();
  rules.hit();
  expect(rules.rebote(100, 50, 50)).toBe(false);
  expect(rules.rebote(100, 50, 50, true)).toBe(true);
  expect(rules.rebote(-100, 50, 50, true)).toBe(false);
});

test('al reaparecer Panda, una Bandurria enojada o jadeando vuelve a estar tranquila', () => {
  for (const chasedMs of [500, 2000, 5500]) {
    const bird = new Bandurria();
    bird.anger();
    bird.tick(Math.min(chasedMs, 1000));
    bird.tick(Math.max(chasedMs - 1000, 0));
    bird.calm();
    expect(bird.mood).toBe('calm');
    bird.tick(10000);
    expect(bird.mood).toBe('calm');
  }
});

test('un nivel nuevo empieza con cero Atunes', () => {
  const rules = outside();
  rules.eatAtun(102);
  while (rules.hit() !== 'restart') rules.tick(2000);
  expect(outside().atunes).toBe(0);
});

test('Panda está Pompuda mientras nada que la toque la daña, y avisa antes de dejar de estarlo', () => {
  const rules = outside();
  expect(rules.pompuda).toBe(false);
  rules.hit();
  expect(rules.pompuda).toBe(true);
  rules.tick(1050);
  const seen = [];
  for (let i = 0; i < 5; i++) {
    seen.push(rules.pompuda);
    rules.tick(100);
  }
  // Quedan 450, 350, 250, 150 y 50 ms.
  expect(seen).toEqual([true, false, true, false, true]);
  expect(rules.invulnerable).toBe(false);
  expect(rules.pompuda).toBe(false);
});

test('Panda queda Pompuda al perder las Alas de vampiro y al caer en un Pozo', () => {
  const conAlas = outside();
  conAlas.eatChurro();
  conAlas.hit();
  expect(conAlas.pompuda).toBe(true);
  const caida = outside();
  caida.fall();
  expect(caida.pompuda).toBe(true);
});

// Arrives at the Camita of a level with `atunes` eaten in it.
function finish(rules: Rules, atunes: number) {
  for (let i = 0; i < atunes; i++) rules.eatAtun(i);
  rules.reachBed();
  const { levelIndex, previousAtunes } = rules.next();
  return outside(levelIndex, previousAtunes);
}

test('tras el día viene la tarde, luego la noche, la Cueva y de nuevo el día', () => {
  const day = outside();
  const afternoon = finish(day, 0);
  const night = finish(afternoon, 0);
  const cave = finish(night, 0);
  const again = finish(cave, 0);
  expect([day, afternoon, night, cave, again].map((rules) => rules.level.name)).toEqual(['día', 'tarde', 'noche', 'cueva', 'día']);
  expect([day, afternoon, night, cave].map((rules) => rules.isLastLevel)).toEqual([false, false, false, true]);
});

test('cada nivel empieza con tres Corazones, sin Alas y sin Atunes', () => {
  const day = outside();
  day.hit();
  day.tick(2000);
  day.eatChurro();
  const afternoon = finish(day, 4);
  expect([afternoon.hearts, afternoon.wings, afternoon.atunes, afternoon.won]).toEqual([3, false, 0, false]);
});

test('el total suma los Atunes de los cuatro niveles y vuelve a cero al jugar de nuevo', () => {
  const cave = finish(finish(finish(outside(), 4), 5), 6);
  cave.eatAtun(103);
  expect(cave.atunes).toBe(1);
  expect(cave.totalAtunes).toBe(16);
  expect(finish(cave, 0).totalAtunes).toBe(0);
});

test('sin Corazones se reinicia solo el nivel actual, sin perder los Atunes de los anteriores', () => {
  const afternoon = finish(outside(), 4);
  afternoon.eatAtun(104);
  while (afternoon.hit() !== 'restart') afternoon.tick(2000);
  const { levelIndex, previousAtunes } = afternoon.retry();
  const retried = new Rules(levelIndex, previousAtunes);
  expect([retried.level.name, retried.hearts, retried.atunes, retried.totalAtunes]).toEqual(['tarde', 3, 0, 4]);
});

test('el Fogón alterna brasa baja, aviso y llamarada, y vuelve a empezar', () => {
  const phases = [0, 1999, 2000, 2999, 3000, 4999, 5000, 8000].map(fogonPhase);
  expect(phases).toEqual(['brasa', 'brasa', 'aviso', 'aviso', 'llamarada', 'llamarada', 'brasa', 'llamarada']);
});

test('la Fuga de gas está 2 s apagada, silba 1 s, larga fuego 1,5 s y vuelve a empezar', () => {
  const phases = [0, 1999, 2000, 2999, 3000, 4499, 4500, 7500].map((ms) => fugaPhase(ms));
  expect(phases).toEqual(['apagada', 'apagada', 'aviso', 'aviso', 'fuego', 'fuego', 'apagada', 'fuego']);
});

test('tres Fugas de gas corridas un tercio de vuelta nunca largan fuego a la vez', () => {
  for (let ms = 0; ms < 9000; ms += 50) {
    const fuegos = [0, 1 / 3, 2 / 3].filter((desfase) => fugaPhase(ms, desfase) === 'fuego');
    expect(fuegos.length).toBeLessThanOrEqual(1);
  }
  expect([0, 1 / 3, 2 / 3].map((desfase) => fugaPhase(0, desfase))).toEqual(['apagada', 'apagada', 'fuego']);
});

test('el Topo está 1,5 s bajo tierra, el montículo avisa 0,6 s, asoma 1,5 s y vuelve a empezar', () => {
  const phases = [0, 1499, 1500, 2099, 2100, 3599, 3600, 5700].map((ms) => topoPhase(ms));
  expect(phases).toEqual(['bajo', 'bajo', 'aviso', 'aviso', 'afuera', 'afuera', 'bajo', 'afuera']);
});

// Loses every Corazón and builds what the level restarts as.
function lose(rules: Rules) {
  // Out of the Caja, or nothing would hurt her.
  rules.leaveCaja();
  while (rules.hit() !== 'restart') rules.tick(2000);
  const { levelIndex, previousAtunes, caja } = rules.retry();
  return new Rules(levelIndex, previousAtunes, caja);
}

test('sin Corazones Panda sale de la última Caja, con tres Corazones, sin Alas y con los Atunes de antes', () => {
  const rules = new Rules(1, 4);
  rules.eatAtun(0);
  expect(rules.reachCaja(9000)).toBe(true);
  rules.leaveCaja();
  rules.eatAtun(1);
  rules.eatChurro();
  const back = lose(rules);
  expect([back.puntoDeControlX, back.hearts, back.wings, back.atunes, back.totalAtunes]).toEqual([9000, 3, false, 1, 5]);
  expect([back.ate(0), back.ate(1)]).toEqual([true, false]);
  // Sale de la Caja.
  expect(back.inCaja).toBe(true);
});

test('volver a la Caja antes de la segunda lleva al comienzo, y el Tiempo sigue', () => {
  const rules = outside();
  rules.tick(5000);
  const { levelIndex, previousAtunes, caja, secretoUsed, tiempoMs } = rules.retry();
  const back = new Rules(levelIndex, previousAtunes, caja, secretoUsed, tiempoMs);
  expect([back.puntoDeControlX, back.tiempoMs]).toEqual([START_X, 5000]);
});

test('volver a empezar deja el nivel desde cero, con los Atunes de los niveles anteriores', () => {
  const rules = new Rules(1, 4);
  rules.reachCaja(9000);
  rules.leaveCaja();
  rules.startShow();
  rules.tick(5000);
  expect(rules.empezar()).toEqual({ levelIndex: 1, previousAtunes: 4 });
});

test('volver a empezar en la Supervivencia vuelve a la Pantalla 1', () => {
  const rules = new Rules(0, 0, undefined, false, 5000, { pantalla: 7, hearts: 1, wings: true });
  expect(rules.empezar()).toEqual({ jugada: INICIO });
});

test('se puede volver desde la Caja todas las veces, y la animación es solo la primera', () => {
  const rules = outside();
  rules.reachCaja(9000);
  rules.leaveCaja();
  rules.reachCaja(21000);
  const back = lose(lose(rules));
  expect(back.puntoDeControlX).toBe(21000);
  back.leaveCaja();
  expect([back.reachCaja(9000), back.reachCaja(21000), back.inCaja]).toEqual([false, false, false]);
});

test('en la Caja nada daña a Panda ni sale el Golpe de gatito', () => {
  const rules = outside();
  rules.reachCaja(9000);
  expect([rules.hit(), rules.fall(), rules.swipe(), rules.hearts]).toEqual(['ignored', 'ignored', false, 3]);
  rules.leaveCaja();
  expect(rules.hit()).toBe('hurt');
});

test('sin Caja del camino, en otro nivel o en una partida nueva se sale de la Caja del comienzo', () => {
  const back = lose(outside());
  expect([back.puntoDeControlX, back.atunes, back.inCaja]).toEqual([START_X, 0, true]);
  const rules = outside();
  rules.reachCaja(9000);
  rules.leaveCaja();
  const afternoon = finish(rules, 0);
  expect([afternoon.puntoDeControlX, afternoon.retry().caja]).toEqual([START_X, undefined]);
});

const from = { x: 500, y: 160 };
const panda = { x: 300, y: 460 };

test('a Tero comes down to Panda and climbs the other side, to the height it left from', () => {
  const at = teroAttack(from, panda)!;
  expect(at(0)).toEqual(from);
  expect(at(0.5).x).toBeCloseTo(300);
  expect(at(0.5).y).toBeCloseTo(460);
  expect(at(1).x).toBeCloseTo(100);
  expect(at(1).y).toBeCloseTo(160);
});

test('a Tero arrives in front of her, nearly level', () => {
  const at = teroAttack(from, panda)!;
  const before = at(0.4);
  expect(panda.y - before.y).toBeLessThan((before.x - panda.x) / 2);
});

test('a Tero does not attack with Panda almost below or out of reach', () => {
  for (const dx of [0, 149, -149, 241, -241]) expect(teroAttack(from, { x: 500 + dx, y: 460 })).toBeUndefined();
  for (const dx of [150, -150, 240, -240]) expect(teroAttack(from, { x: 500 + dx, y: 460 })).toBeDefined();
});

test('a Tero flight does not drift when the Tero it left from moves along it', () => {
  const tero = { ...from };
  const at = teroAttack(tero, panda)!;
  Object.assign(tero, at(0.5));
  expect(at(1).x).toBeCloseTo(100);
  expect(at(1).y).toBeCloseTo(160);
});

test('la Chaqueta amarilla zigzaguea: sube y baja varias veces mientras va y viene', () => {
  const home = { x: 1000, y: 420 };
  const at = (ms: number) => chaquetaFlight(home, ms);
  expect([0, 200, 400, 600, 800].map((ms) => at(ms).y)).toEqual([420, 450, 420, 390, 420]);
  expect([0, 800, 1600, 2400, 3200].map((ms) => at(ms).x)).toEqual([1000, 1060, 1000, 940, 1000]);
});

test('Rebote: caerle encima a un pájaro; subiendo, de costado o Pompuda no', () => {
  const rules = outside();
  // vy, where her feet were a step ago, and the top of the bird.
  expect(rules.rebote(100, 400, 400)).toBe(true);
  expect(rules.rebote(-100, 400, 400)).toBe(false);
  expect(rules.rebote(100, 420, 400)).toBe(false);
  rules.hit();
  expect(rules.rebote(100, 400, 400)).toBe(false);
});

// Still for `ms`, in frames.
function still(rules: Rules, ms: number) {
  for (let t = 0; t < ms; t += 100) rules.tick(100, true);
}

test('Panda hace el Lavado a los 5 s quieta, durante 3 s, y repite', () => {
  const rules = outside();
  const at = (ms: number) => (still(rules, ms), rules.lavado);
  expect([at(4900), at(100), at(2900), at(100), at(4900), at(100)]).toEqual([false, true, true, false, false, true]);
});

test('una acción, un golpe o una caída cortan el Lavado y la cuenta vuelve a cero', () => {
  const cuts: ((rules: Rules) => void)[] = [(r) => r.tick(16), (r) => r.swipe(), (r) => r.hit(), (r) => r.fall()];
  for (const cut of cuts) {
    const rules = outside();
    still(rules, 5000);
    cut(rules);
    still(rules, 100);
    expect(rules.lavado).toBe(false);
    // The Golpe de gatito keeps her busy a moment more.
    still(rules, 5100);
    expect(rules.lavado).toBe(true);
  }
});

test('no hay Lavado dentro de una Caja ni después de ganar', () => {
  const inside = new Rules();
  still(inside, 6000);
  expect(inside.lavado).toBe(false);
  const won = outside();
  won.reachBed();
  still(won, 6000);
  expect(won.lavado).toBe(false);
});

test('llegar a una Caja devuelve los tres Corazones, solo la primera vez', () => {
  const rules = outside();
  rules.hit();
  rules.tick(1500);
  rules.hit();
  expect(rules.hearts).toBe(1);
  rules.reachCaja(9000);
  expect(rules.hearts).toBe(3);
  rules.leaveCaja();
  rules.tick(1500);
  rules.hit();
  expect([rules.reachCaja(9000), rules.hearts]).toEqual([false, 2]);
});

test('la Rama floja tiembla al pisarla, cae medio segundo después y vuelve a los pocos segundos', () => {
  const rama = new RamaFloja();
  const after = (ms: number) => {
    rama.tick(ms);
    return rama.phase;
  };
  expect(after(10000)).toBe('firme');
  rama.step();
  expect(after(400)).toBe('tiembla');
  // Still standing on it does not start the shake over.
  rama.step();
  expect([after(100), after(2400), after(100)]).toEqual(['caida', 'caida', 'firme']);
  rama.step();
  expect(rama.phase).toBe('tiembla');
});

test('al reaparecer Panda, la Rama floja está en su lugar', () => {
  const rama = new RamaFloja();
  rama.step();
  rama.tick(600);
  rama.reset();
  expect(rama.phase).toBe('firme');
});

test('el Show dura 10 s de tiempo de juego, sin control', () => {
  const rules = outside();
  expect([rules.startShow(), rules.inShow, rules.controllable]).toEqual([true, true, false]);
  rules.tick(9999);
  expect(rules.inShow).toBe(true);
  rules.tick(1);
  expect([rules.inShow, rules.controllable]).toEqual([false, true]);
});

test('durante el Show no hay daño, Golpe de gatito ni Lavado, y al terminar todo sigue igual', () => {
  const rules = outside();
  rules.eatChurro();
  rules.passPuntoDeControl(950);
  rules.swipe();
  rules.startShow();
  expect(rules.swiping).toBe(false);
  rules.tick(9000, true);
  expect([rules.hit(), rules.fall(), rules.swipe(), rules.lavado]).toEqual(['ignored', 'ignored', false, false]);
  rules.tick(1000);
  expect([rules.hearts, rules.wings, rules.puntoDeControlX]).toEqual([3, true, 950]);
});

test('recién terminado el Show nada que la toque la daña, sin estar Pompuda; un Pozo sí', () => {
  const rules = outside();
  rules.startShow();
  rules.tick(10000);
  expect([rules.hit(), rules.pompuda]).toEqual(['ignored', false]);
  expect(rules.fall()).toBe('respawn');

  const otra = outside();
  otra.startShow();
  otra.tick(11500);
  expect(otra.hit()).toBe('hurt');
});

test('cada Secreto se activa una sola vez por Partida, también al volver desde una Caja', () => {
  const rules = outside();
  rules.startShow();
  rules.tick(20000);
  expect([rules.startShow(), rules.secretoUsed]).toEqual([false, true]);

  const { levelIndex, previousAtunes, caja, secretoUsed } = rules.retry();
  expect(outside(levelIndex, previousAtunes, caja, secretoUsed).startShow()).toBe(false);
  // A new Partida has it again.
  expect(outside(rules.next().levelIndex).startShow()).toBe(true);
  expect(outside().startShow()).toBe(true);
});

test('no hay Show dentro de la Caja ni después de ganar', () => {
  expect(new Rules().startShow()).toBe(false);
  const rules = outside();
  rules.reachBed();
  expect(rules.startShow()).toBe(false);
});

test('la Liebre asoma las orejas, viene a los saltos y sigue de largo', () => {
  const casa = { x: 1000, y: 470 };
  expect(liebreRun(casa, 0)).toEqual({ x: 1000, y: 470, orejas: true });
  expect(liebreRun(casa, 799).orejas).toBe(true);
  // A second of running: 240 px to the left.
  expect(liebreRun(casa, 1800)).toMatchObject({ x: 760, orejas: false });
  // Up in the middle of a hop, on the ground at its end.
  expect(liebreRun(casa, 800 + 200).y).toBe(430);
  expect(liebreRun(casa, 800 + 400).y).toBe(470);
  // It never turns back.
  expect(liebreRun(casa, 10000).x).toBeLessThan(liebreRun(casa, 9000).x);
});

test('la Trucha está quieta bajo el Agua, avisa y después salta, una y otra vez', () => {
  const at = (ms: number) => truchaJump({ x: 500, y: 300 }, ms).phase;
  expect([0, 1599, 1600, 2399, 2400, 3499, 3500].map(at)).toEqual(['quieta', 'quieta', 'aviso', 'aviso', 'salto', 'salto', 'quieta']);
});

test('la Trucha salta en arco: sale del Agua, llega a su altura a mitad de camino y vuelve a caer', () => {
  const at = (ms: number) => truchaJump({ x: 500, y: 300 }, 2400 + ms);
  expect(at(0)).toMatchObject({ x: 520, y: 500 });
  expect(at(550)).toMatchObject({ x: 500, y: 300 });
  expect(at(1099).x).toBeCloseTo(480, 0);
  expect(at(1099).y).toBeGreaterThan(490);
});

test('el Tiempo corre desde que empieza el nivel, también dentro de la Caja', () => {
  const rules = new Rules();
  expect(rules.tiempoMs).toBe(0);
  rules.tick(500);
  rules.leaveCaja();
  rules.tick(700);
  expect(rules.tiempoMs).toBe(1200);
});

test('el Tiempo no cuenta el Show, pero sí la protección de después', () => {
  const rules = outside();
  rules.tick(1000);
  rules.startShow();
  for (let i = 0; i < 100; i++) rules.tick(100);
  expect([rules.inShow, rules.tiempoMs]).toEqual([false, 1000]);
  rules.tick(100);
  expect(rules.tiempoMs).toBe(1100);
});

test('el Tiempo se frena en la Camita', () => {
  const rules = outside();
  rules.tick(1000);
  rules.reachBed();
  rules.tick(5000);
  expect(rules.tiempoMs).toBe(1000);
});

test('el Tiempo sigue donde estaba al volver desde una Caja y empieza de cero en otro nivel', () => {
  const rules = outside();
  rules.tick(2000);
  rules.fall();
  rules.tick(1000);
  const { levelIndex, previousAtunes, caja, secretoUsed, tiempoMs } = rules.retry();
  expect(new Rules(levelIndex, previousAtunes, caja, secretoUsed, tiempoMs).tiempoMs).toBe(3000);
  expect(new Rules(rules.next().levelIndex).tiempoMs).toBe(0);
});

test('el Tiempo se lee como minutos, segundos y décimas, sin redondear hacia arriba', () => {
  expect([0, 9950, 83_400, 59_999, 600_000].map(formatTiempo)).toEqual(['0:00.0', '0:09.9', '1:23.4', '0:59.9', '10:00.0']);
});

// Supervivencia.
const enPantalla = (pantalla = 1, hearts = 3, wings = false, tiempoMs = 0) =>
  new Rules(0, 0, undefined, false, tiempoMs, { pantalla, hearts, wings });

// Past the arrival of the view and the second the Enemigos wait.
function jugando(...args: Parameters<typeof enPantalla>) {
  const rules = enPantalla(...args);
  rules.tick(PASO_MS);
  rules.tick(ESPERA_MS);
  return rules;
}

test('la Supervivencia empieza en la Pantalla 1, con tres Corazones, sin Alas y sin Caja', () => {
  const rules = new Rules(0, 0, undefined, false, 0, INICIO);
  expect([rules.pantalla, rules.hearts, rules.wings, rules.inCaja, rules.puntoDeControlX, rules.faltan]).toEqual([1, 3, false, false, 100, 3]);
  expect(rules.controllable).toBe(true);
});

test('los Enemigos esperan un segundo, y Panda ya se puede mover', () => {
  const rules = enPantalla();
  expect([rules.quieto, rules.controllable]).toEqual([true, true]);
  rules.tick(ESPERA_MS);
  expect(rules.quieto).toBe(false);
});

test('vencer al último Enemigo limpia la Pantalla, y desde ahí nada daña a Panda', () => {
  const rules = jugando();
  rules.defeat();
  rules.defeat();
  expect([rules.limpia, rules.faltan]).toEqual([false, 1]);
  rules.defeat();
  expect([rules.limpia, rules.faltan, rules.controllable]).toEqual([true, 0, false]);
  expect([rules.hit(), rules.fall(), rules.hearts]).toEqual(['ignored', 'ignored', 3]);
});

test('la Pantalla siguiente sigue con los Corazones, las Alas y el Tiempo', () => {
  const rules = jugando(1, 2, true, 5000);
  const siguiente = rules.siguiente();
  expect(siguiente).toEqual({ jugada: { pantalla: 2, hearts: 2, wings: true }, tiempoMs: rules.tiempoMs });
  const dos = new Rules(0, 0, undefined, false, siguiente.tiempoMs, siguiente.jugada);
  expect([dos.pantalla, dos.hearts, dos.wings, dos.faltan]).toEqual([2, 2, true, 4]);
});

test('el Tiempo no corre en el festejo ni en el paso, y sí durante la espera', () => {
  const rules = enPantalla(2);
  expect(rules.controllable).toBe(false);
  rules.tick(PASO_MS);
  expect(rules.tiempoMs).toBe(0);
  rules.tick(1000);
  expect(rules.tiempoMs).toBe(1000);
  for (let i = 0; i < 4; i++) rules.defeat();
  rules.tick(1000);
  expect(rules.tiempoMs).toBe(1000);
});

test('sin Corazones se termina la jugada', () => {
  const rules = jugando(2, 1);
  expect(rules.hit()).toBe('restart');
  expect([rules.hit(), rules.hearts, rules.pantalla]).toEqual(['ignored', 0, 2]);
});

const limpiar = (rules: Rules) => {
  while (rules.faltan) rules.defeat();
  return rules;
};

test('al limpiar una Pantalla múltiplo de 4 se recupera un Corazón, y solo ahí', () => {
  for (const [pantalla, hearts] of [[3, 1], [4, 2], [5, 1], [8, 2], [12, 2]]) {
    const rules = limpiar(jugando(pantalla, 1));
    expect([rules.hearts, rules.recuperado]).toEqual([hearts, hearts === 2]);
  }
});

test('el Corazón recuperado nunca pasa de tres', () => {
  const rules = limpiar(jugando(4));
  expect([rules.hearts, rules.recuperado]).toEqual([3, false]);
});

test('en la Supervivencia el Churro da las Alas, y con las Alas puestas no da un Corazón', () => {
  const rules = jugando(3, 2);
  rules.eatChurro();
  expect([rules.wings, rules.hearts]).toEqual([true, 2]);
  rules.eatChurro();
  expect([rules.wings, rules.hearts]).toEqual([true, 2]);
});

test('con una Pantalla angosta, el vuelo del Tero se recorta para terminar adentro', () => {
  const izquierda = teroAttack({ x: 300, y: 160 }, { x: 100, y: 460 }, 960)!;
  expect(izquierda(0.5).x).toBeCloseTo(100);
  expect(izquierda(1).x).toBe(30);
  expect(izquierda(1).y).toBeCloseTo(160);
  const derecha = teroAttack({ x: 700, y: 160 }, { x: 930, y: 460 }, 960)!;
  expect(derecha(1).x).toBe(930);
});

test('en la Supervivencia la Liebre vuelve a asomar las orejas a los 2 segundos de irse', () => {
  const casa = { x: 900, y: 470 };
  // 800 of ears and 2 s running 480 px at 240: gone at 2800, back at 4800.
  const at = (ms: number) => liebreRun(casa, liebreVuelta(ms, 480));
  expect(at(2799)).toMatchObject({ orejas: false });
  expect(at(2799).x).toBeCloseTo(420, 0);
  expect(900 - at(4799).x).toBeGreaterThanOrEqual(480);
  expect(at(4800)).toEqual({ x: 900, y: 470, orejas: true });
});

test('el Murciélago abre los ojos, baja, se va y a los 2 segundos está para volver a colgarse', () => {
  expect([0, 599, 600, 2580, 2581, 4579, 4580].map((ms) => murcielagoPhase(ms))).toEqual(
    ['aviso', 'aviso', 'picada', 'picada', 'ido', 'ido', 'vuelve'],
  );
});

test('las Liebres y los Murciélagos también cuentan para pasar la Pantalla', () => {
  const en = (pantalla: number) => new Rules(0, 0, undefined, false, 0, { ...INICIO, pantalla }).faltan;
  expect([en(6), en(7)]).toEqual([6, 6]);
});

test('en un Pozo de la Supervivencia se pierden un Corazón y las Alas, y los vencidos siguen vencidos', () => {
  const rules = new Rules(0, 0, undefined, false, 0, { pantalla: 9, hearts: 3, wings: true });
  rules.defeat();
  expect(rules.fall()).toBe('respawn');
  expect([rules.hearts, rules.wings, rules.pompuda, rules.faltan, rules.puntoDeControlX]).toEqual([2, false, true, 6, 80]);
});

test('a más velocidad el Topo pasa menos rato bajo tierra, con el mismo aviso y el mismo rato afuera', () => {
  // With +50% it is 1000 ms under, not 1500.
  expect([999, 1000, 1599, 1600, 3099, 3100].map((ms) => topoPhase(ms, 1.5))).toEqual(['bajo', 'aviso', 'aviso', 'afuera', 'afuera', 'bajo']);
});

test('a más velocidad la Liebre corre y salta más rápido, sin acortar las orejas ni la espera', () => {
  const casa = { x: 1000, y: 470 };
  expect(liebreRun(casa, 799, 1.5).orejas).toBe(true);
  expect(liebreRun(casa, 1800, 1.5)).toMatchObject({ x: 640, orejas: false });
  expect(liebreRun(casa, 800 + 200, 2).y).toBe(470);
  // 480 px at 360 px/s: gone at 800 + 1333, back 2000 later.
  expect(liebreVuelta(4133, 480, 1.5)).toBeCloseTo(4133);
  expect(liebreVuelta(4134, 480, 1.5)).toBeCloseTo(0.67, 1);
});

test('una Liebre espejada corre hacia la derecha', () => {
  expect(liebreRun({ x: 100, y: 470 }, 1800, 1, 1).x).toBe(340);
});

test('a más velocidad el Murciélago baja antes, con el mismo aviso y la misma espera', () => {
  // Gone 990 ms after the aviso instead of 1980, and back 2000 later.
  expect([599, 600, 1590, 1591, 3589, 3590].map((ms) => murcielagoPhase(ms, 2))).toEqual(['aviso', 'picada', 'picada', 'ido', 'ido', 'vuelve']);
});

test('una Chaqueta amarilla espejada arranca hacia la izquierda', () => {
  expect(chaquetaFlight({ x: 500, y: 200 }, 200, -1)).toEqual({ x: 485, y: 230 });
});

test('en la Supervivencia los pájaros cuentan como Enemigos por vencer', () => {
  const rules = new Rules(0, 0, undefined, false, 0, { pantalla: 9, hearts: 3, wings: false });
  expect(rules.faltan).toBe(7);
});

test('un Chimango de la Supervivencia entra cuando se cumple su espera, y no encima de Panda', () => {
  const entrada = { x: 990, y: 290 };
  expect(chimangoEntra(0, entrada, { x: 100, y: 438 })).toBe(true);
  expect(chimangoEntra(500, entrada, { x: 100, y: 438 })).toBe(false);
  expect(chimangoEntra(0, entrada, { x: 900, y: 318 })).toBe(false);
});

const mirar = (levelIndex = 0) => new Rules(levelIndex, 0, undefined, false, 0, undefined, true);

test('en el modo Secretos se empieza fuera de la Caja, sin control, y el Show avisa cuando terminó', () => {
  const rules = mirar(3);
  expect([rules.inCaja, rules.controllable, rules.mirado]).toEqual([false, false, false]);
  expect([rules.startShow(), rules.inShow, rules.mirado]).toEqual([true, true, false]);
  rules.tick(9999);
  expect(rules.mirado).toBe(false);
  rules.tick(1);
  expect(rules.mirado).toBe(true);
});

test('mirar un Secreto no cuenta Tiempo ni Atunes, no gasta Corazones y no entra en una Caja', () => {
  const rules = mirar();
  rules.tick(3000);
  rules.eatAtun(0);
  expect([rules.hit(), rules.fall(), rules.swipe(), rules.reachCaja(9999)]).toEqual(['ignored', 'ignored', false, false]);
  expect([rules.tiempoMs, rules.atunes, rules.hearts]).toEqual([0, 0, 3]);
});
