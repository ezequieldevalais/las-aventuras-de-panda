import { describe, expect, it } from 'vitest';
import { califica, entra, faltan, limpiarNombre, nombreValido, registrar, tiempoRazonable } from './tabla';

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
    expect(entra(diez.slice(1), 999_999)).toBe(true);
    expect(entra(diez, 28_999)).toBe(true);
    expect(entra(diez, 29_000)).toBe(false);
    expect(registrar(diez, fila('Eva', 15_000)).tabla).toEqual([fila('Eva', 15_000), ...diez.slice(0, 9)]);
    expect(registrar(diez, fila('Tarde', 29_000))).toEqual({ tabla: diez, puesto: -1 });
  });
});
