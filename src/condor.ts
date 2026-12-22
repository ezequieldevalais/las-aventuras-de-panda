// The Cóndor's own part of the fight. No Phaser.
import type { Fase } from './pelea';

// Fase 1: it warns where, dives, stays stuck in the ground and climbs back.
export const PICADA: Fase = {
  ataque: [['aviso', 900], ['picada', 500], ['clavado', 1800], ['subida', 900]],
  abierto: 'clavado',
  con: ['pisoton', 'zarpazo'],
  retirada: 'subida',
};

// The height it hovers at, and from its middle down to the ground when stuck.
export const ALTO_Y = 110;
export const CLAVADO_ALTO = 44;

type Point = { x: number; y: number };
const mix = (a: Point, b: Point, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

// Where the middle of the Cóndor is, `t` (0 to 1) through `paso`. `cielo`: where it comes from.
export function condorEn(paso: string, t: number, { desde, blanco }: { desde: number; blanco: number }, suelo: number, cielo: Point) {
  const arriba = { x: desde, y: ALTO_Y };
  const clavado = { x: blanco, y: suelo - CLAVADO_ALTO };
  const vuelta = { x: blanco, y: ALTO_Y };
  if (paso === 'entrada') return mix(cielo, vuelta, t);
  if (paso === 'aviso') return arriba;
  // Faster as it falls.
  if (paso === 'picada') return { x: mix(arriba, clavado, t).x, y: mix(arriba, clavado, t * t).y };
  if (paso === 'clavado') return clavado;
  return mix(clavado, vuelta, t);
}
