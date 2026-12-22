// The Trucha, facing right, and the bubbles that warn of it. No Phaser here.
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  K: 0x1c2430, // outline and eye
  G: 0x6f9a6a, // back
  S: 0xe8eef2, // belly
  P: 0xe0708a, // the pink stripe of a rainbow trout
  W: 0xdff1fa, // foam
};

const BODY = [
  '.........KKKK.......',
  'KK.....KKGGGGKKK....',
  'KGK..KKGGKGGKGGGK...',
  'KGGKKGGGGGGGGGGKGK..',
  '.KGPPPPPPPPPPPPGGGK.',
  'KGGKKSSSSSSSSSSSSK..',
  'KGK..KKSSSSSSSKKK...',
  'KK.....KKKKKKK......',
];

export const FISH = stamp(20, 8, [[BODY, 0, 0]]);
export const BURBUJAS = [
  stamp(20, 6, [[['......W.......', '..W.......W...', 'WWWW..WW..WWWW'], 3, 3]]),
  stamp(20, 6, [[['...W.....W....', '......WW......', '..............', '.WWWWW..WWWWW.'], 3, 2]]),
];
