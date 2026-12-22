// The Fogón. No Phaser here.
import { outlined } from './outline';
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c1c22,
  L: 0x6b4226, // log
  G: 0x6e6e78, // stone
  g: 0x9a9aa3, // lit stone
  R: 0xb3261e, // ember
  O: 0xf26b1d,
  Y: 0xffd23f,
  W: 0xfff3b0,
};

// All fire frames are this size (210 px tall in game), standing on the bottom row.
export const W = 22;
export const H = 105;
// How tall the painted flames are, in cells; the aviso flickers up to this.
export const BRASA_ALTO = 5;
export const AVISO_ALTO = 11;

// Crossed logs in a ring of stones, drawn in front of the flames: low in the middle, so the brasa shows.
export const BASE = [
  '..KK..............KK..',
  '.KLLKK..........KKLLK.',
  '..KKLLKK.ORRO.KKLLKK..',
  '.KKK.KLLKRYYRKLLK.KKK.',
  'KgggKKKKLLLLLLKKKKgggK',
  'KGGGKggKGGGGGGKggKGGGK',
  '.KKKKGGKKKKKKKKGGKKKK.',
];

// A spark and a puff of smoke.
export const CHISPA = ['Y'];
export const HUMO = ['.gg.', 'gggg', 'gggg', '.gg.'];

// A flame `height` tall on top of the logs; `t` flickers it.
function fire(height: number, t: number, sparks = 0) {
  const grid = outlined(W, H, (x, y) => {
    const up = H - 1 - y;
    const h = up - 3;
    if (h <= 0 || h > height) return '.';
    const wave = Math.round(Math.sin(h / 4 + t * 2) * 2);
    const half = 9 * (1 - (h / height) ** 2) + (height > 20 ? Math.sin(h / 3 - t * 2) : (x + t) % 3 === 0 ? 2 : 0);
    const d = Math.abs(x - 10.5 - (height > 20 ? wave : 0));
    if (d > half) return '.';
    return d < half * 0.25 ? 'W' : d < half * 0.5 ? 'Y' : d < half * 0.75 ? 'O' : 'R';
  });
  // Sparks rising, with no outline: the warning.
  const dots = Array.from({ length: sparks }, (_, i): [string[], number, number] => [
    [i % 2 ? 'Y' : 'O'],
    3 + ((i * 7) % 16),
    H - 14 - ((i * 11 + t * 9) % 40),
  ]);
  return stamp(W, H, [[grid, 0, 0], ...dots]);
}

export const BRASA = [0, 1, 2].map((t) => fire(BRASA_ALTO, t));
export const AVISO = [0, 1, 2].map((t) => fire(t % 2 ? AVISO_ALTO : 8, t, 10));
