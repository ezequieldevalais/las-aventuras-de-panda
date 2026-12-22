// A Corazón, full and empty. No Phaser here.
export const PALETTE: Record<string, number> = { K: 0x1c1c22, W: 0xffffff, R: 0xd7263d, r: 0x9e1a2e, d: 0x4a2a33 };

export const FULL = [
  '..KKK...KKK..',
  '.KRRRK.KRRRK.',
  'KRWWRRKRRRRRK',
  'KRWRRRRRRRRrK',
  'KRRRRRRRRRRrK',
  'KRRRRRRRRRrrK',
  '.KRRRRRRRrrK.',
  '..KRRRRRrrK..',
  '...KRRRrrK...',
  '....KRrrK....',
  '.....KrK.....',
  '......K......',
];

export const EMPTY = FULL.map((row) => row.replace(/[RrW]/g, 'd'));
