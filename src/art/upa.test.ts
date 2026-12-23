import { expect, test } from 'vitest';
import { ALDI, CARTERA, EZE, FURIOSA, PALETTE, PANDA_UPA, PEDAZO } from './upa';

test('los dibujos de Upa son rectangulares y solo usan colores de la paleta', () => {
  const poses = [ALDI, EZE, FURIOSA].flatMap((quien) => Object.values(quien));
  for (const grid of [...poses.flat(), ...PANDA_UPA, ...CARTERA, ...PEDAZO])
    for (const row of grid) {
      expect(row.length).toBe(grid[0].length);
      for (const c of row) expect(c === '.' || c in PALETTE).toBe(true);
    }
});

test('la Panda furiosa mide una vez y media lo que Aldi y Eze', () => {
  const alto = (grid: string[]) => grid.filter((row) => /[^.]/.test(row)).length;
  for (const persona of [ALDI.parada[0], EZE.parado[0]]) {
    const veces = alto(FURIOSA.parada[0]) / alto(persona);
    expect(veces).toBeGreaterThan(1.45);
    expect(veces).toBeLessThan(1.6);
  }
});

test('Panda a upa pone tres caras distintas, y en brazos de Eze también', () => {
  for (const caras of [PANDA_UPA, EZE.upa, EZE.beso]) expect(new Set(caras.map((grid) => grid.join())).size).toBe(3);
});
