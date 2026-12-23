// An invented level for the tests of the control: empty, flat and just long enough to pass.
// Each case adds only what it needs, so redesigning a real level breaks none of them.
// It may have a long llano, which a real one may not.
import { defineLevel, GROUND_Y, type Level } from './level';

export const VACIO: Parameters<typeof defineLevel>[1] = {
  width: 31600,
  suelo: [[0, GROUND_Y]],
  techo: [],
  pinchos: [],
  fugas: [],
  aguas: [],
  plataformasMoviles: [],
  sectoresDeRamas: [],
  rocas: [],
  cascadas: [],
  pozos: [],
  platforms: [],
  thorns: [],
  puntosDeControl: [10000, 20000],
  cajas: [10000, 20000],
  churros: [],
  atunes: [],
  gatitos: [],
  arbustos: [],
  bandurrias: [],
  teros: [],
  chaquetas: [],
  estorbos: [],
  cortadoras: [],
  fogones: [],
  ninos: [],
  chimangos: [],
  liebres: [],
  topos: [],
  truchas: [],
  murcielagos: [],
};

export const control = (changes: Partial<Level> = {}) => () => defineLevel('noche', { ...VACIO, ...changes }, Infinity);

export const rama = (x: number, y = 370, width = 180) => ({ kind: 'rama' as const, x, y, width });
