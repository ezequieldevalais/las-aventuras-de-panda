// The Cóndor's own part of the fight. No Phaser.
import { WIDTH } from './level';
import { sentido, type Fase, type Jefe } from './pelea';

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
  ataque: [['acecho', 1200], ['pasada', 3200]],
  abierto: 'pasada',
  con: ['pisoton'],
  hiere: true,
};

export const CONDOR: Jefe = { fases: [PICADA, VUELO], presentacionMs: 2000, cierreMs: 2200 };

// The middle of the Cóndor flying across: over Panda on the path, under her on the high Rama.
export const VUELO_Y = 322;
// How far beyond the Arena it lurks.
const FUERA = 90;

// The height it hovers at, and from its middle down to the ground when stuck.
export const ALTO_Y = 110;
export const CLAVADO_ALTO = 44;

type Point = { x: number; y: number };
const mix = (a: Point, b: Point, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

// Where the middle of the Cóndor is, `t` (0 to 1) through `paso`. `cielo`: where it comes from.
export function condorEn(
  paso: string,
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
  if (paso === 'entrada') return mix(cielo, vuelta, t);
  if (paso === 'aviso') return arriba;
  // Faster as it falls.
  if (paso === 'picada') return { x: mix(arriba, clavado, t).x, y: mix(arriba, clavado, t * t).y };
  if (paso === 'clavado') return clavado;
  return mix(clavado, vuelta, t);
}
