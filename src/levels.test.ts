// What every redesign of the real levels has to keep. None of it depends on where things are.
import { expect, test } from 'vitest';
import { alturaEn, defineLevel, enHueco, fondoEn, GRAVITY, GROUND_Y, HEIGHT, JUMP_SPEED, LEVELS, SPEED, START_X, WIDTH, type Level } from './level';
import { fugaPhase } from './rules';

const [dia, tarde, noche, cueva] = LEVELS;
// The ones in the forest: the Cueva has its own rules.
const BOSQUE = [dia, tarde, noche];

test.each(LEVELS)('$name pasa el control', (level) => {
  expect(() => defineLevel(level.name, level)).not.toThrow();
});

test('cada nivel tiene claramente más amenazas que el anterior', () => {
  // The x of each one.
  const amenazas = (l: typeof tarde) => [
    ...[...l.pozos, ...l.arbustos.filter((a) => a.walk), ...l.teros, ...l.chimangos].map(({ x }) => x),
    ...[...l.gatitos, ...l.bandurrias.flat(), ...l.ninos, ...l.cortadoras].map(({ fromX }) => fromX),
    ...l.thorns,
    ...l.fugas.map(({ x }) => x),
    ...l.fogones,
    ...l.liebres,
    ...l.topos,
    ...l.truchas.map(({ x }) => x),
    ...l.murcielagos.map(({ x }) => x),
  ];
  // The Cueva joins once it has all of its own (ticket 09).
  const [deDia, deTarde, deNoche] = BOSQUE.map((l) => amenazas(l).length);
  expect(deTarde).toBeGreaterThanOrEqual(deDia + 10);
  expect(deNoche).toBeGreaterThanOrEqual(deTarde + 10);
});

test.each(BOSQUE)('las Cajas de $name están en los Puntos de control más cercanos a un tercio y a dos tercios', (level) => {
  // Only those on the path: a Caja cannot go in a Sector de Ramas or on the Agua.
  const onPath = level.puntosDeControl.filter((x) => !enHueco(level, x));
  // The way without the Arena, which was added at the end.
  const meta = level.arena ? level.bedX - WIDTH : level.bedX;
  const nearest = (third: number) => {
    const at = START_X + ((meta - START_X) * third) / 3;
    return [...onPath].sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0];
  };
  expect(level.cajas.slice(0, 2)).toEqual([nearest(1), nearest(2)]);
});

test('el día tiene 4 Churros, la tarde 3 y la noche 5', () => {
  expect(BOSQUE.map((l) => l.churros.length)).toEqual([4, 3, 5]);
});

test.each(LEVELS)('en $name, cada Churro sobre un hueco tiene su Chaqueta amarilla al lado', (level) => {
  for (const c of level.churros.filter(({ x }) => enHueco(level, x)))
    expect(level.chaquetas.some((w) => Math.abs(w.x - c.x) <= 150 && Math.abs(w.y - c.y) <= 60)).toBe(true);
});

test('el día y la noche tienen Ramas flojas, más a la noche', () => {
  const flojas = (l: typeof dia) => l.platforms.filter((p) => p.floja).length;
  expect(flojas(dia)).toBeGreaterThan(0);
  expect(flojas(noche)).toBeGreaterThan(flojas(dia));
});

test('a la noche hay espinas sobre algunas Ramas', () => {
  expect(noche.thorns.some((x) => enHueco(noche, x))).toBe(true);
});

test.each([tarde, noche])('el Derrumbe de $name necesita cada uno de sus apoyos', (level) => {
  const derrumbes = level.estorbos.filter((e) => e.kind === 'derrumbe');
  expect(derrumbes).toHaveLength(1);
  // The Rama of the Secreto, a detour, is not one of them.
  const { x } = level.secreto!;
  const tramo = level.platforms.filter((p) => p.x < derrumbes[0].x && derrumbes[0].x - p.x < 800 && !(p.y === 190 && x > p.x && x < p.x + p.width));
  expect(tramo.length).toBeGreaterThan(1);
  for (const apoyo of tramo) {
    const platforms = level.platforms.filter((p) => p !== apoyo);
    expect(() => defineLevel(level.name, { ...level, platforms })).toThrow('cannot be climbed');
  }
});

test('cada nivel del bosque esconde su propio Secreto en lo alto', () => {
  expect(BOSQUE.map(({ secreto }) => secreto?.kind)).toEqual(['lentes', 'mate', 'baculo']);
  for (const { secreto } of BOSQUE) expect(secreto!.y).toBeLessThan(150);
});

test.each(BOSQUE)('el Secreto de $name no se alcanza de un salto desde el camino', (level) => {
  const { x, y } = level.secreto!;
  // A jump rises 137 and Panda's body is 52 tall; the object reaches 16 below its middle.
  expect(alturaEn(level, x)! - 52 - 137).toBeGreaterThan(y + 16);
});

test.each(BOSQUE)('en $name, caer de un camino alto al suelo no lleva a unas espinas', (level) => {
  const ramas = level.platforms.filter((p) => p.kind === 'rama' && !enHueco(level, p.x));
  expect(ramas.length).toBeGreaterThan(0);
  for (const { x, width, floja } of ramas) {
    // Where Panda's body (52 wide) comes down when she steps off either tip; under a floja one, anywhere.
    const caidas = floja ? [[x - 52, x + width + 52]] : [[x - 52, x], [x + width, x + width + 52]];
    for (const [from, to] of caidas) expect(level.thorns.filter((t) => t + 30 > from && t - 30 < to)).toEqual([]);
  }
});

test('la tarde empieza en una meseta y su lago queda partido por islas', () => {
  expect(alturaEn(tarde, START_X)).toBeLessThan(GROUND_Y);
  expect(tarde.aguas.length).toBeGreaterThan(1);
});

test('la primera Liebre aparece en la tarde, en la playa entre dos Aguas', () => {
  expect(dia.liebres).toEqual([]);
  const [primera] = [...tarde.liebres].sort((a, b) => a - b);
  expect(tarde.aguas.some((a) => a.x + a.width < primera)).toBe(true);
  expect(tarde.aguas.some((a) => a.x > primera)).toBe(true);
});

test('la noche es una sierra: cuatro alturas de suelo, el río partido en cinco y sin Liebres', () => {
  expect(new Set(noche.ground.map(({ y }) => y))).toEqual(new Set([470, 400, 330, 260]));
  expect(noche.aguas).toHaveLength(5);
  expect(noche.liebres).toEqual([]);
});

test('el Show del Mate tiene el suelo bajo en toda la pantalla', () => {
  const { x } = tarde.secreto!;
  for (let at = x - WIDTH / 2; at <= x + WIDTH / 2; at += 40) expect(alturaEn(tarde, at)).toBe(GROUND_Y);
});

// Whether Panda's body (52 wide, the espinas 60) coming down centred between from and to would touch them.
const pinchan = (level: Level, from: number, to: number) => level.thorns.filter((t) => t + 56 > from && t - 56 < to);

test.each(LEVELS)('en $name, un salto entero desde la punta de una Rama no cae en unas espinas lejanas', (level) => {
  for (const { x, y, width } of level.platforms.filter((p) => p.kind === 'rama' && !enHueco(level, p.x))) {
    const tip = x + width + 26;
    const drop = alturaEn(level, x + width)! - y;
    const far = tip + (SPEED * (JUMP_SPEED + Math.sqrt(JUMP_SPEED ** 2 + 2 * GRAVITY * drop))) / GRAVITY;
    // Only where the jump ends: nearer espinas are in plain sight, and a shorter jump clears them.
    expect(pinchan(level, far, far)).toEqual([]);
  }
});

test.each(LEVELS)('en $name, bajar un Escalón caminando no cae en unas espinas', (level) => {
  for (const [i, [edge, y]] of level.suelo.entries()) {
    const drop = y - (level.suelo[i - 1]?.[1] ?? y);
    if (drop <= 0 || enHueco(level, edge)) continue;
    const lands = edge + 26 + SPEED * Math.sqrt((2 * drop) / GRAVITY);
    expect(pinchan(level, edge, lands)).toEqual([]);
  }
});

test('en la Cueva no hay ningún pájaro', () => {
  expect([cueva.teros, cueva.chimangos, cueva.bandurrias, cueva.arena?.jefe === 'condor']).toEqual([[], [], [], false]);
});

test('la Cueva estrena los Pinchos, en el techo y en la pared, y trae Niños y Liebres', () => {
  for (const level of BOSQUE) expect([level.techo, level.pinchos]).toEqual([[], []]);
  expect(new Set(cueva.pinchos.map((p) => p.punta === 'abajo'))).toEqual(new Set([true, false]));
  expect([cueva.ninos.length > 0, cueva.liebres.length > 0]).toEqual([true, true]);
});

test('la Cueva estrena los Topos, los catorce del diseño, y el primero está solo', () => {
  for (const level of BOSQUE) expect(level.topos).toEqual([]);
  expect(cueva.topos).toHaveLength(14);
  const [primero] = cueva.topos;
  const cerca = [...cueva.pinchos, ...cueva.fugas, ...cueva.pozos].map(({ x }) => x).concat(cueva.liebres, cueva.ninos.map((n) => n.toX));
  expect(cerca.filter((x) => Math.abs(x - primero) < 600)).toEqual([]);
});

test('los primeros Pinchos de la Cueva están lejos de cualquier Pozo o Escalón', () => {
  const [first] = [...cueva.pinchos].sort((a, b) => a.x - b.x);
  expect(cueva.ground.some((g) => first.x >= g.fromX + 150 && first.x + first.width <= g.toX - 150)).toBe(true);
});

test('en los niveles del bosque la cámara no sube y la caída se mide como siempre', () => {
  for (const level of BOSQUE) {
    expect(level.top).toBe(0);
    for (const { x, width } of level.pozos) expect(fondoEn(level, x + width / 2)).toBe(HEIGHT + 40);
  }
});

type Apoyo = Level['platforms'][number] | Level['plataformasMoviles'][number];
// Those of `apoyos` without which the path of the Cueva is cut.
const hacenFalta = (apoyos: Apoyo[]) =>
  apoyos.filter((apoyo) => {
    const [platforms, plataformasMoviles] = [cueva.platforms.filter((p) => p !== apoyo), cueva.plataformasMoviles.filter((p) => p !== apoyo)];
    try {
      defineLevel('cueva', { ...cueva, platforms, plataformasMoviles });
    } catch (error) {
      return /the path is cut/.test(String(error));
    }
    return false;
  });
const entre = <T extends { x: number }>(apoyos: T[], from: number, to: number) => apoyos.filter((p) => p.x >= from && p.x < to);

test('el Sector 2 tiene tres trepadas y cada apoyo es necesario, salvo la repisa del Burbujero', () => {
  const colgantes = cueva.platforms.filter((p) => p.colgante);
  const [garganta, chimenea, negro] = [entre(colgantes, 11000, 11860), entre(colgantes, 12760, 13760), entre(colgantes, 15000, 15800)];
  expect([garganta, chimenea, negro].map((t) => hacenFalta(t).length)).toEqual([3, 12, 4]);
  const [repisa, ...resto] = chimenea.filter((p) => !hacenFalta(chimenea).includes(p));
  expect([repisa.x, repisa.y, resto]).toEqual([12760, -1017, []]);
});

test('la caldera se trepa por 5 apoyos fijos y 5 que se mueven, todos necesarios', () => {
  const fijos = entre(cueva.platforms, 23500, 24300);
  expect([fijos.length, cueva.plataformasMoviles.length]).toEqual([5, 5]);
  expect(entre(cueva.plataformasMoviles, 23500, 24300)).toHaveLength(5);
  expect(hacenFalta([...fijos, ...cueva.plataformasMoviles])).toHaveLength(10);
});

test('la primera Fuga de gas está sola: ni Pozos, ni Escalones, ni nada más cerca', () => {
  const [primera] = [...cueva.fugas].sort((a, b) => a.x - b.x);
  const [from, to] = [primera.x - 450, primera.x + 200];
  expect(primera.punta).toBe('arriba');
  expect(cueva.ground.some((g) => g.fromX <= from && g.toX >= to)).toBe(true);
  const cerca = [...cueva.pinchos, ...cueva.fugas.filter((f) => f !== primera), ...cueva.liebres.map((x) => ({ x })), ...cueva.ninos.map((n) => ({ x: n.toX }))];
  expect(entre(cerca, from, to)).toEqual([]);
});

test('hay Fugas de gas en el piso, en las paredes y en el techo, y solo en la Cueva', () => {
  for (const level of BOSQUE) expect(level.fugas).toEqual([]);
  expect(new Set(cueva.fugas.map((f) => f.punta))).toEqual(new Set(['arriba', 'abajo', 'izquierda', 'derecha']));
});

test('las tres Fugas de la caldera nunca largan fuego a la vez', () => {
  const tres = entre(cueva.fugas, 23500, 24301);
  expect(tres).toHaveLength(3);
  for (let ms = 0; ms < 4500; ms += 50) expect(tres.filter((f) => fugaPhase(ms, f.desfase) === 'fuego').length).toBeLessThanOrEqual(1);
});

test('las Cajas de la Cueva están al final de cada Sector', () => {
  const trepada = Math.min(...cueva.platforms.filter((p) => p.colgante).map((p) => p.x));
  expect(cueva.cajas[0]).toBe(Math.max(...cueva.puntosDeControl.filter((x) => x < trepada)));
  // The Sector 3 starts with the first Fuga.
  const fuga = Math.min(...cueva.fugas.map((f) => f.x));
  expect(cueva.cajas[1]).toBe(Math.max(...cueva.puntosDeControl.filter((x) => x < fuga)));
});
