// The Planta con espinas swaying: 40x22 grids, roots on the bottom row. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = { K: 0x1c1c22, G: 0x2f6b3a, g: 0x4d9157, R: 0x7a1f2b, p: 0xc25563 };

// Five stems: [column of the tip, height].
const STEMS = [[4, 18], [12, 14], [20, 18], [28, 14], [36, 18]];

function frame(sway: number) {
  return outlined(40, 22, (x, y) => {
    const up = 21 - y;
    // The higher, the more it bends.
    const at = x - Math.round((sway * up) / 20);
    for (const [tip, h] of STEMS) {
      const berry = Math.abs(at - tip) + Math.abs(up - h) <= 2;
      if (berry) return at < tip ? 'p' : 'R';
      if (up < h && Math.abs(at - tip) <= Math.round((4 * (h - up)) / h)) return at < tip ? 'g' : 'G';
    }
    return '.';
  });
}

export const SWAY = [0, 1, 2, 1, 0, -1, -2, -1].map(frame);
