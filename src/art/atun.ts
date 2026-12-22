// Latita de Atún with a little fish on the label, no brand: 16x11 grids, '.' is transparent.
export const PALETTE: Record<string, number> = {
  K: 0x1c1c22,
  s: 0xc9c9d6, // tin
  S: 0x74748a, // tin in shadow
  B: 0x3f7fbf, // label
  F: 0xf2c53d, // fish
  W: 0xffffff,
};

const CAN = [
  '...KKKKKKKKKK...',
  '.KKssssssssssKK.',
  '.KSsssssssssSSK.',
  '.KKKKKKKKKKKKKK.',
  '.KBBBFFFFBBFBBK.',
  '.KBBFKFFFFFFBBK.',
  '.KBBBFFFFBBFBBK.',
  '.KBBBBBBBBBBBBK.',
  '.KSssssssssssSK.',
  '.KKSSSSSSSSSSKK.',
  '...KKKKKKKKKK...',
];

// A slanted glint crosses the tin, then it rests.
export const SHINE = Array.from({ length: 12 }, (_, i) =>
  CAN.map((row, y) =>
    [...row].map((c, x) => (c !== '.' && c !== 'K' && x + Math.floor(y / 2) === i * 3 ? 'W' : c)).join(''),
  ),
);
