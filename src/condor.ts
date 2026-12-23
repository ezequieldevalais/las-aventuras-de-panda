// The Cóndor's own part of the fight. No Phaser.
import { WIDTH } from './level';
import { sentido, type Fase, type Jefe, type Paso } from './pelea';

// Fase 1: it warns where, dives, stays stuck in the ground and climbs back.
export const PICADA: Fase = {
  ataque: [['aviso', 900], ['picada', 500], ['clavado', 1800], ['subida', 900]],
  abierto: 'clavado',
  con: ['pisoton', 'zarpazo'],
  retirada: 'subida',
};

// Fase 2: it never touches the ground. It lurks off the screen, warning, and flies across at the height
// of the low Ramas: only landing on it counts, and it flies on.
export const VUELO: Fase = {
  ataque: [['acecho', 1200], ['pasada', 2200]],
  abierto: 'pasada',
  con: ['pisoton'],
  hiere: true,
};

export const CONDOR: Jefe = { fases: [PICADA, VUELO], presentacionMs: 5000, cierreMs: 3600 };

// The middle of the Cóndor flying across: over Panda on the path, under her on the high Rama.
export const VUELO_Y = 322;
// How far beyond the Arena it lurks.
const FUERA = 90;

// The height it hovers at, and from its middle down to the ground when stuck.
export const ALTO_Y = 110;
export const CLAVADO_ALTO = 44;

// The laps of the presentación: under the marker, over the Ramas.
const VUELTA = { x: WIDTH / 2, y: 215, rx: 210, ry: 75 };

type Point = { x: number; y: number };
const mix = (a: Point, b: Point, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

// The presentación: from `de` it closes in on the laps, goes round twice and what is left to face `a`, and opens out to it.
function vueltas(de: Point, a: Point, arenaX: number, t: number) {
  const { x, y, rx, ry } = VUELTA;
  const polar = (p: Point) => {
    const [dx, dy] = [(p.x - arenaX - x) / rx, (p.y - y) / ry];
    return { angulo: Math.atan2(dy, dx), radio: Math.hypot(dx, dy) };
  };
  const [desde, hasta] = [polar(de), polar(a)];
  // The short way round to `a`, and two whole laps the same way.
  const resto = Math.atan2(Math.sin(hasta.angulo - desde.angulo), Math.cos(hasta.angulo - desde.angulo));
  const giro = resto + (resto < 0 ? -4 : 4) * Math.PI;
  const suave = (u: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, u)))) / 2;
  // Slower at first, when it is further out, and down to a hover at the end.
  const angulo = desde.angulo + giro * (0.4 * t + 2.2 * t ** 2 - 1.6 * t ** 3);
  const radio = 1 + (desde.radio - 1) * suave(1 - t / 0.2) + (hasta.radio - 1) * suave((t - 0.8) / 0.2);
  return { x: arenaX + x + rx * radio * Math.cos(angulo), y: y + ry * radio * Math.sin(angulo) };
}

// The cierre: up to the nearest side of the screen, and from there across all of it and out.
function irse(de: Point, arenaX: number, t: number) {
  const izquierda = de.x < arenaX + WIDTH / 2;
  const punta = { x: arenaX + (izquierda ? 130 : WIDTH - 130), y: 150 };
  const fuera = { x: arenaX + (izquierda ? WIDTH + FUERA : -FUERA), y: 70 };
  if (t < 0.3) return mix(de, punta, Math.sin((Math.PI / 2) * (t / 0.3)));
  return mix(punta, fuera, ((t - 0.3) / 0.7) ** 1.5);
}

// Where the middle of the Cóndor is, `t` (0 to 1) through `paso`. `cielo`: where it was when the presentación or the
// cierre started.
export function condorEn(
  paso: Paso,
  t: number,
  { desde, blanco, arenaX, turno }: { desde: number; blanco: number; arenaX: number; turno: number },
  suelo: number,
  cielo: Point,
) {
  const arriba = { x: desde, y: ALTO_Y };
  const clavado = { x: blanco, y: suelo - CLAVADO_ALTO };
  const vuelta = { x: blanco, y: ALTO_Y };
  const lado = (s: number) => ({ x: arenaX + (s < 0 ? -FUERA : WIDTH + FUERA), y: VUELO_Y });
  const de = lado(-sentido(turno));
  // Shaking with rage where it was, then off to where the first pass starts.
  if (paso === 'cambio') return mix(clavado, de, Math.max(0, t - 0.4) / 0.6);
  if (paso === 'acecho') return de;
  if (paso === 'pasada') return mix(de, lado(sentido(turno)), t);
  if (paso === 'presentacion') return vueltas(cielo, vuelta, arenaX, t);
  if (paso === 'cierre') return irse(cielo, arenaX, t);
  if (paso === 'aviso') return arriba;
  // Faster as it falls.
  if (paso === 'picada') return { x: mix(arriba, clavado, t).x, y: mix(arriba, clavado, t * t).y };
  if (paso === 'clavado') return clavado;
  return mix(clavado, vuelta, t);
}
