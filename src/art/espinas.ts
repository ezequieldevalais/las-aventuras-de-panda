// The Planta con espinas swaying: 40x22 grids, roots on the bottom row. No Phaser here.
import { outlined } from './outline';

export const PALETTE: Record<string, number> = { K: 0x1c1c22, G: 0x2f6b3a, g: 0x4d9157, R: 0x7a1f2b, p: 0xc25563, e: 0xf0e2b6 };

// Five stems: [column of the tip, height].
const STEMS = [[5, 18], [12, 14], [20, 18], [28, 14], [35, 18]];

// A thorn every 3 rows from row 6 up, left then right so neighbours never meet:
// two pixels at the stem, one further out and higher.
function thorn(dx: number, up: number, h: number) {
  const n = Math.floor((up - 6) / 3);
  const row = up - 6 - 3 * n;
  if (n < 0 || up - row > h - 5 || dx * (n % 2 ? 1 : -1) < 0) return false;
  return (Math.abs(dx) === 2 && row < 2) || (Math.abs(dx) === 3 && row === 1);
}

function frame(sway: number) {
  return outlined(40, 22, (x, y) => {
    const up = 21 - y;
    // The higher, the more it bends.
    const at = x - Math.round((sway * up) / 20);
    for (const [tip, h] of STEMS) {
      const berry = Math.abs(at - tip) + Math.abs(up - h) <= 2;
      if (berry) return at < tip ? 'p' : 'R';
      if (up < h && Math.abs(at - tip) <= 1) return at < tip ? 'g' : 'G';
      if (thorn(at - tip, up, h)) return 'e';
    }
    return '.';
  });
}

export const SWAY = [0, 1, 2, 1, 0, -1, -2, -1].map(frame);
