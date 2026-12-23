// The rules of the Tabla de tiempos, for the game and the server. No Phaser, no Blob.
import { FONT } from './art/font.js';

// What a row is ranked by. `pantalla` only in the Tabla de Supervivencia.
type Marca = { tiempoMs: number; pantalla?: number };
export type Fila = Marca & { nombre: string };

export const FILAS = 10;
export const NOMBRE_MAX = 10;
const TIEMPO_MIN_MS = 10_000;
const TIEMPO_MAX_MS = 3_600_000;
const MS_POR_PANTALLA = 2000;
const SUPERVIVENCIA_MAX_MS = 6 * 3_600_000;

// Strictly more than 95% of the level's `total` Atunes, in whole numbers.
export function califica(atunes: unknown, total: number) {
  return Number.isInteger(atunes) && (atunes as number) <= total && (atunes as number) * 100 > total * 95;
}

// How many more Atunes it took to qualify.
export function faltan(atunes: number, total: number) {
  return Math.max(0, Math.floor((total * 95) / 100) + 1 - atunes);
}

const dibujable = (c: string) => Object.hasOwn(FONT, c) && !'←→↑'.includes(c);

// What of a typed name can stay.
export function limpiarNombre(texto: string) {
  return [...texto.normalize('NFC')].filter(dibujable).slice(0, NOMBRE_MAX).join('');
}

export function nombreValido(nombre: unknown): nombre is string {
  if (typeof nombre !== 'string') return false;
  const letras = [...nombre.normalize('NFC').trim()];
  return letras.length >= 1 && letras.length <= NOMBRE_MAX && letras.every(dibujable);
}

export function tiempoRazonable(ms: unknown): ms is number {
  return typeof ms === 'number' && ms >= TIEMPO_MIN_MS && ms <= TIEMPO_MAX_MS;
}

// The Pantalla that was being played when it ended, and how long the whole jugada took.
export function supervivenciaValida(pantalla: unknown, ms: unknown) {
  if (!Number.isInteger(pantalla) || typeof ms !== 'number') return false;
  const p = pantalla as number;
  return p >= 2 && p <= 999 && ms >= (p - 1) * MS_POR_PANTALLA && ms <= SUPERVIVENCIA_MAX_MS;
}

// Farther first, then faster.
const mejor = (a: Marca, b: Marca) => (a.pantalla ?? 0) > (b.pantalla ?? 0) || (a.pantalla === b.pantalla && a.tiempoMs < b.tiempoMs);

export function entra(tabla: Fila[], marca: Marca) {
  return tabla.length < FILAS || mejor(marca, tabla[FILAS - 1]);
}

// `puesto` is the row's place from 0, or -1 if it did not make it.
export function registrar(tabla: Fila[], fila: Fila) {
  // Sent again because the reply was lost: that Partida is already in.
  const ya = tabla.findIndex((otra) => otra.nombre === fila.nombre && otra.tiempoMs === fila.tiempoMs && otra.pantalla === fila.pantalla);
  if (ya >= 0) return { tabla, puesto: ya };
  if (!entra(tabla, fila)) return { tabla, puesto: -1 };
  // On a tie the one already there stays first.
  const despues = tabla.findIndex((otra) => mejor(fila, otra));
  const puesto = despues < 0 ? tabla.length : despues;
  return { tabla: [...tabla.slice(0, puesto), fila, ...tabla.slice(puesto)].slice(0, FILAS), puesto };
}
