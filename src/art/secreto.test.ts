import { expect, test } from 'vitest';
import { BACULO, BOLA, BURBUJA, BURBUJERO, ESTRELLA, GORRO, LENTES, MATE, NOTA, PALETTE } from './secreto';

test('los dibujos de los Secretos y sus Shows son rectangulares y solo usan colores de la paleta', () => {
  for (const grid of [LENTES, MATE, BACULO, GORRO, ESTRELLA, NOTA, BURBUJA, BURBUJERO, ...BOLA])
    for (const row of grid) {
      expect(row.length).toBe(grid[0].length);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
});
