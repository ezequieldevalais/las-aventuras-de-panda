import { expect, test } from 'vitest';
import { ALPHA, BACULO, BOLA, BURBUJA, BURBUJERO, ESTRELLA, GORRO, LENTES, MATE, NOTA, PALETTE } from './secreto';

test('los dibujos de los Secretos y sus Shows son rectangulares y solo usan colores de la paleta', () => {
  for (const grid of [LENTES, MATE, BACULO, GORRO, ESTRELLA, NOTA, BURBUJA, BURBUJERO, ...BOLA])
    for (const row of grid) {
      expect(row.length).toBe(grid[0].length);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
});

test('la burbuja es redonda, solo celeste y blanca, y se ve el fondo a través de ella', () => {
  expect([BURBUJA.length, BURBUJA[0].length]).toEqual([22, 22]);
  const cells = [...BURBUJA.join('')].filter((c) => c !== '.');
  for (const c of new Set(cells)) {
    const [r, g, b] = [16, 8, 0].map((shift) => (PALETTE[c] >> shift) & 255);
    expect(b).toBe(255);
    expect(g).toBeGreaterThanOrEqual(r);
  }
  const clear = cells.filter((c) => ALPHA[c] < 0.5);
  expect(clear.length).toBeGreaterThan(cells.length / 2);
});
