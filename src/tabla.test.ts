import { describe, expect, it } from 'vitest';
import { califica, entra, faltan, limpiarNombre, nombreValido, registrar, supervivenciaValida, tiempoRazonable } from './tabla';

const fila = (nombre: string, tiempoMs: number) => ({ nombre, tiempoMs });
const diez = Array.from({ length: 10 }, (_, i) => fila(`J${i}`, 20_000 + i * 1000));

describe('Tabla de tiempos', () => {
  it('asks for strictly more than 95% of the Atunes', () => {
    expect(califica(59, 63)).toBe(false);
    expect(califica(60, 63)).toBe(true);
    expect([califica(66, 70), califica(67, 70), califica(74, 78), califica(75, 78)]).toEqual([false, true, false, true]);
    expect(califica(19, 20)).toBe(false);
    expect(califica(64, 63)).toBe(false);
    expect(califica(61.5, 63)).toBe(false);
  });

  it('says how many Atunes were missing to qualify', () => {
    expect([faltan(59, 63), faltan(60, 63), faltan(63, 63)]).toEqual([1, 0, 0]);
    expect([faltan(50, 70), faltan(0, 78), faltan(19, 20)]).toEqual([17, 75, 1]);
  });

  it('takes names of 1 to 10 characters the pixel font draws, without the arrows', () => {
    for (const nombre of ['A', 'Panda ñá 1', '¿Qué? ¡Sí!', ' Mía ']) expect(nombreValido(nombre)).toBe(true);
    for (const nombre of ['', '   ', 'once letras', 'Ángel', 'a←', 'a\nb', '🐱', 'a_b', 7, undefined]) {
      expect(nombreValido(nombre)).toBe(false);
    }
  });

  it('drops what cannot be drawn while typing, and cuts at 10', () => {
    expect(limpiarNombre('Pa←n_da🐱 ')).toBe('Panda ');
    expect(limpiarNombre('abcdefghijklm')).toBe('abcdefghij');
    // A keyboard may send the accent apart.
    expect(limpiarNombre('Mi\u0301a')).toBe('Mía');
  });

  it('takes a Tiempo from 10 seconds to 1 hour', () => {
    expect([9999, 10_000, 3_600_000, 3_600_001].map(tiempoRazonable)).toEqual([false, true, true, false]);
    expect([NaN, Infinity, '20000', undefined].map(tiempoRazonable)).toEqual([false, false, false, false]);
  });

  it('keeps the best Tiempos first, and on a tie the one that was there', () => {
    const tabla = [fila('Ana', 20_000), fila('Beto', 30_000)];
    expect(registrar(tabla, fila('Cata', 25_000))).toEqual({ tabla: [tabla[0], fila('Cata', 25_000), tabla[1]], puesto: 1 });
    expect(registrar(tabla, fila('Dani', 20_000)).puesto).toBe(1);
    // The same name enters again.
    expect(registrar(tabla, fila('Ana', 40_000)).tabla).toHaveLength(3);
  });

  it('registers the same Partida only once', () => {
    expect(registrar(diez, diez[9])).toEqual({ tabla: diez, puesto: 9 });
    expect(registrar(diez, diez[3])).toEqual({ tabla: diez, puesto: 3 });
  });

  it('cuts at 10', () => {
    expect(entra(diez.slice(1), { tiempoMs: 999_999 })).toBe(true);
    expect(entra(diez, { tiempoMs: 28_999 })).toBe(true);
    expect(entra(diez, { tiempoMs: 29_000 })).toBe(false);
    expect(registrar(diez, fila('Eva', 15_000)).tabla).toEqual([fila('Eva', 15_000), ...diez.slice(0, 9)]);
    expect(registrar(diez, fila('Tarde', 29_000))).toEqual({ tabla: diez, puesto: -1 });
  });
});

describe('Tabla de Supervivencia', () => {
  const marca = (nombre: string, pantalla: number, tiempoMs: number) => ({ nombre, pantalla, tiempoMs });
  const diez = Array.from({ length: 10 }, (_, i) => marca(`J${i}`, 12 - i, 60_000));

  it('puts the highest Pantalla first, then the shortest Tiempo, and on a full tie the one that was there', () => {
    const tabla = [marca('Ana', 8, 90_000), marca('Beto', 5, 30_000)];
    expect(registrar(tabla, marca('Cata', 9, 999_000)).puesto).toBe(0);
    expect(registrar(tabla, marca('Cata', 6, 999_000)).puesto).toBe(1);
    expect(registrar(tabla, marca('Cata', 8, 80_000)).puesto).toBe(0);
    expect(registrar(tabla, marca('Cata', 8, 90_000)).puesto).toBe(1);
    // The same name and Tiempo in another Pantalla is another jugada.
    expect(registrar(tabla, marca('Beto', 6, 30_000)).tabla).toHaveLength(3);
    expect(registrar(tabla, marca('Beto', 5, 30_000))).toEqual({ tabla, puesto: 1 });
  });

  it('cuts at 10', () => {
    expect(entra(diez, { pantalla: 3, tiempoMs: 59_999 })).toBe(true);
    expect(entra(diez, { pantalla: 3, tiempoMs: 60_000 })).toBe(false);
    expect(entra(diez, { pantalla: 2, tiempoMs: 4000 })).toBe(false);
    expect(registrar(diez, marca('Eva', 20, 60_000)).tabla).toEqual([marca('Eva', 20, 60_000), ...diez.slice(0, 9)]);
  });

  it('takes a whole Pantalla from 2 to 999', () => {
    expect([1, 2, 999, 1000].map((p) => supervivenciaValida(p, 3_000_000))).toEqual([false, true, true, false]);
    expect([2.5, NaN, '3', undefined].map((p) => supervivenciaValida(p, 3_000_000))).toEqual([false, false, false, false]);
  });

  it('takes a Tiempo of at least 2 seconds per Pantalla passed and at most 6 hours', () => {
    expect([1999, 2000, 21_600_000, 21_600_001].map((ms) => supervivenciaValida(2, ms))).toEqual([false, true, true, false]);
    expect([17_999, 18_000].map((ms) => supervivenciaValida(10, ms))).toEqual([false, true]);
    expect([NaN, '20000', undefined].map((ms) => supervivenciaValida(2, ms))).toEqual([false, false, false]);
  });
});
