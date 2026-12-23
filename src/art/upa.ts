// Aldi, Eze and the Panda furiosa, for Upa. All face right, feet on the bottom row. No Phaser here.
import { outlined } from './outline';
import { HEAD, mirrored, TAIL, WHISKERS, PALETTE as PANDA } from './panda';
import { stamp } from './stamp';

export const PALETTE: Record<string, number> = {
  ...PANDA,
  S: 0xeebb93, // skin
  q: 0xcf946e,
  L: 0xc9525c, // lips, and the mouth of the Panda furiosa
  p: 0xe89c88, // cheeks
  H: 0x3d2619, // Aldi's hair
  I: 0x6a4530,
  O: 0x767b42, // her buzo
  o: 0x565b2e,
  J: 0x6388ba, // her jean
  j: 0x48689a,
  D: 0xd9a53a, // gold of the cartera, and its stones
  T: 0x2fb3c9,
  U: 0xe0359a, // also the fucsia of Eze's short
  E: 0x45b85a, // also its green
  B: 0x2a1d18, // Eze's hair and beard
  d: 0x4c352a,
  F: 0x174a33, // his lentes de sol
  f: 0x6fe39a,
  A: 0x2b2b35, // his musculosa
  a: 0x44444f,
  G: 0xc8ccd4, // his watch
  t: 0x52666f, // his tattoo
  C: 0x5fb54a, // the Panda furiosa
  c: 0x3a8238,
  l: 0x97e070,
  X: 0x8247bd, // her shortcito
  x: 0x5a2f86,
  Z: 0x8a5a36, // earth
  z: 0x5e3c24,
};

type Point = [number, number];
type Forma = (x: number, y: number) => boolean;
type Parte = [part: string[], x: number, y: number];

const oval = (cx: number, cy: number, rx: number, ry: number): Forma => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const junto = (...formas: Forma[]): Forma => (x, y) => formas.some((forma) => forma(x, y));
// Along the points, `r0` thick at the first one and `r1` at the last one.
const tubo = (points: Point[], r0: number, r1 = r0): Forma => (x, y) =>
  points.slice(1).some(([bx, by], i) => {
    const [ax, ay] = points[i];
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
    return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) <= r0 + ((r1 - r0) * (i + t)) / (points.length - 1);
  });
// Lit from the upper left: `sombra` on the lower right edge, `brillo` on the other one.
const pintar = (forma: Forma, base: string, sombra: string, brillo = base) => (x: number, y: number) =>
  !forma(x, y) ? '.' : !forma(x + 2, y + 1) ? sombra : !forma(x - 2, y - 2) ? brillo : base;
const contorno = (grid: string[]) => outlined(grid[0].length + 2, grid.length + 2, (x, y) => grid[y - 1]?.[x - 1] ?? '.');

// --- Aldi and Eze ---

const ALDI_CARA = [
  '.....HHHHHHHH.....',
  '...HHHIIHHHHHHH...',
  '..HHIIHHHHHHHHHH..',
  '.HHIHHHHHIIHHHHHH.',
  '.HIHHHHHISSHHHHHH.',
  'HHIHHHHSSSSSHHHHHH',
  'HHHHHHSSSSSSSSHHHH',
  'HHHHHSSSSSSSSSSSHH',
  'HHHHSSHHHSSSHHHSHH',
  'HHHHSSSSSSSSSSSSHH',
  'HHHHSKKKKSSSKKKKSH',
  'HHHHSSWKKSSSWKKSSH',
  'HHHHSSWKKSSSWKKSSH',
  'HHHHSppSSSSSSSppHH',
  'HHHHSSSSSSqqSSSSHH',
  'HHHHqSSSSSSSSSSSHH',
  '.HHHqSSSLLLLLSSHH.',
  '.HHHHqSSSLLLSSHHH.',
  '..HHH.qqSSSSS.HH..',
  '........qqq.......',
];
const EZE_CARA = [
  '....B...BB...B....',
  '..B.BBBBdBBBBBB.B.',
  '..BBBdBBBBdBBBBB..',
  '.BBBBBdBBBBBdBBBB.',
  'BBBdBBBBBBBBBBBBB.',
  '.BBBBBBBBSBBBBSBBB',
  'BBBBBBSSSSSBSSSSB.',
  '.BBBBSSSSSSSSSSSS.',
  '.BBBSSBBBBSSBBBBS.',
  '.BBKKKKKKKKKKKKKK.',
  '.SSSSKFffFKSKFffK.',
  '.SqSSKffFFKSKfFFK.',
  '.qSSSKFFFFKSKFFFK.',
  '..BSSSKKKSSqSKKKS.',
  '..BBSSSSSSSqqSSSS.',
  '..BBBSSSBBBBBBBSS.',
  '..BBdBBBBLLLLLBB..',
  '...BBBdBBBBBBBBB..',
  '....BBBBBdBBBBB...',
  '......BBBBBBB.....',
];
type Gesto = 'normal' | 'beso' | 'asombro';
// The rows of the face each gesto changes.
const GESTOS: Record<'aldi' | 'eze', Record<Gesto, Record<number, string>>> = {
  aldi: {
    normal: {},
    beso: {
      10: 'HHHHSSSSSSSSSSSSSH',
      11: 'HHHHSKSSKSSKSSKSSH',
      12: 'HHHHSSKKSSSSKKSSSH',
      15: 'HHHHqSSSSSSSLLSSHH',
      16: '.HHHqSSSSSSLLsLSH.',
      17: '.HHHHqSSSSSSLLHHH.',
    },
    asombro: {
      8: 'HHHHSHHHSSSSHHHSHH',
      9: 'HHHHSKKKSSSSKKKSHH',
      10: 'HHHHKWWWKSSKWWWKSH',
      11: 'HHHHKWKWKSSKWKWKSH',
      12: 'HHHHSKKKSSSSKKKSSH',
      15: 'HHHHqSSSKKKKSSSSHH',
      16: '.HHHqSSKLLLLKSSHH.',
      17: '.HHHHqSKLLLLKSHHH.',
      18: '..HHH.qqKKKKS.HH..',
    },
  },
  eze: {
    normal: {},
    beso: {
      15: '..BBBSSSBBBBBLLBS.',
      16: '..BBdBBBBBBBLLsL..',
      17: '...BBBdBBBBBBLL...',
    },
    asombro: {
      // The lentes jump off his nose.
      8: '.BBKKKKKKKKKKKKKK.',
      9: '.SSSSKFffFKSKFffK.',
      10: '.SqSSKffFFKSKfFFK.',
      11: '.qSSSKFFFFKSKFFFK.',
      12: '..SSSSKKKSSSSKKKS.',
      13: '..BSSWKWSSqSWKWSS.',
      15: '..BBBSSBKKKKKBBSS.',
      16: '..BBdBBKLLLLLKBB..',
      17: '...BBBBKLLLLLKBB..',
      18: '....BBBBKKKKKBB...',
    },
  },
};
const cabeza = (quien: 'aldi' | 'eze', gesto: Gesto) =>
  contorno((quien === 'aldi' ? ALDI_CARA : EZE_CARA).map((row, y) => GESTOS[quien][gesto][y] ?? row));

// White and gold, with coloured stones. It flies off by itself.
export const CARTERA = [[
  '.....DDDDDDD.....',
  '...DD.......DD...',
  '..D...........D..',
  '..D...........D..',
  '.KKKKKKKKKKKKKKK.',
  'KDDDDDDDDDDDDDDDK',
  'KWWWWWWWWWWWWWWgK',
  'KWssWTTWUUWEEWsgK',
  'KWssWTTWUUWEEWsgK',
  'KWWWWWWDDDWWWWWgK',
  'KWEEWUUDKDWTTWsgK',
  'KWEEWUUDDDWTTWsgK',
  'KgWWWWWWWWWWWWggK',
  '.KDDDDDDDDDDDDDK.',
  '..KKKKKKKKKKKKK..',
]];

type Cuerpo = {
  ancho: number;
  alto: number;
  // The middle of the head, the shoulders and the hip.
  cabeza: Point;
  pecho: Point;
  cadera: Point;
  // Each limb from the body out, the far one first: elbow and hand, knee and foot.
  brazos: [Point[], Point[]];
  piernas: [Point[], Point[]];
  gesto?: Gesto;
  // Where the tips of the hair go; standing, straight down.
  pelo?: Point;
  despeinado?: boolean;
  // What the near arm holds.
  delante?: Parte[];
};

const punta = (points: Point[]) => points[points.length - 1];
// On the ground, or loose in the air at the end of a leg that lies flat.
const pie = (pierna: Point[]) => {
  const [[ax, ay], [x, y]] = pierna.slice(-2);
  return Math.abs(x - ax) > Math.abs(y - ay) ? oval(x, y - 1, 2.8, 4.5) : tubo([[x - 1, y], [x + 5, y + 0.5]], 2.4);
};

// Hair standing on end, over the head.
const mechones = ([cx, cy]: Point, base: string, brillo: string) => (x: number, y: number) =>
  [[-14, -1], [-13, -8], [-9, -11], [-6, -15], [-1, -13], [4, -14], [6, -17], [10, -11], [14, -9], [12, -3]].some(([dx, dy]) => tubo([[cx + dx / 2, cy + dy / 2], [cx + dx, cy + dy]], 3, 0.3)(x, y))
    ? (x + y) % 5 ? base : brillo
    : '.';

function aldi({ ancho, alto, cabeza: [cx, cy], pecho, cadera, brazos, piernas, gesto = 'normal', pelo, despeinado, delante = [] }: Cuerpo) {
  const capa = (at: (x: number, y: number) => string): Parte => [outlined(ancho, alto, at), 0, 0];
  const [px, py] = pecho;
  const [hx, hy] = pelo ?? [cx, cy + 18];
  // Long and straight, down to her waist; its strands follow it.
  const melena = tubo([[cx, cy], [hx, hy]], 10, hy < cy || despeinado ? 4 : 8);
  const across = (x: number, y: number) => Math.round(((x - cx) * (hy - cy) - (y - cy) * (hx - cx)) / Math.hypot(hx - cx, hy - cy));
  // How far below the hip, along her body.
  const tronco = Math.hypot(cadera[0] - px, cadera[1] - py);
  const [dx, dy] = [(cadera[0] - px) / tronco, (cadera[1] - py) / tronco];
  const bajoCadera = (x: number, y: number) => (x - cadera[0]) * dx + (y - cadera[1]) * dy;
  const manga = (brazo: Point[]) => {
    const mano = punta(brazo);
    const tela = tubo([[px + Math.sign(brazo[0][0] - px) * dy * 5, py + 2 - dx * 3], ...brazo], 2.8, 2.4);
    return capa((x, y) => (oval(...mano, 2.3, 2.3)(x, y) ? 'S' : pintar(tela, 'O', 'o')(x, y)));
  };
  const pata = (pierna: Point[], far: boolean) => {
    const foot = punta(pierna);
    const [rodilla] = pierna;
    const largo = Math.hypot(foot[0] - rodilla[0], foot[1] - rodilla[1]);
    // Down to the ankle.
    const bajo: Point = [foot[0] + ((rodilla[0] - foot[0]) * 6) / largo, foot[1] + ((rodilla[1] - foot[1]) * 6) / largo];
    const tela = junto(tubo([cadera, rodilla, bajo], 4.4, 2.3), oval(cadera[0] + dx * 4, cadera[1] + dy * 4, 6.8, 6));
    const zapatilla = pie(pierna);
    return capa((x, y) => (tela(x, y) ? (far ? 'j' : pintar(tela, 'J', 'j')(x, y)) : zapatilla(x, y) ? (y > foot[1] + 1 ? 'g' : 'W') : '.'));
  };
  // Fitted: in at the waist and out again at the hip.
  const cintura: Point = [px + (cadera[0] - px) * 0.6, py + (cadera[1] - py) * 0.6];
  const busto = oval(px + dy * 3.5 + dx * 7, py - dx * 3.5 + dy * 7, 6.5, 5);
  const entero = junto(tubo([[px, py + 4], cintura], 6, 3.6), tubo([cintura, cadera], 3.6, 6.6), busto);
  const buzo: Forma = (x, y) => entero(x, y) && bajoCadera(x, y) <= 3;
  return stamp(ancho, alto, [
    capa((x, y) => (melena(x, y) ? (across(x, y) % 4 === 0 ? 'I' : 'H') : '.')),
    manga(brazos[0]),
    pata(piernas[0], true),
    pata(piernas[1], false),
    // Its ribbed hem.
    capa((x, y) => (buzo(x, y) && bajoCadera(x, y) > 0 && (x + (Math.abs(dx) > 0.7 ? y : 0)) % 2 ? 'o' : busto(x, y) && !busto(x - dx * 1.5, y + dy * 1.5) ? 'o' : pintar(buzo, 'O', 'o')(x, y))),
    // Two locks in front of the shoulders.
    ...(hy < cy ? [] : [-9, 8].map((dx) => capa((x, y) => (tubo([[cx + dx, cy + 4], [cx + dx, cy + (dx < 0 ? 22 : 13)]], 2.4, 1)(x, y) ? (x === cx + dx - 1 ? 'I' : 'H') : '.')))),
    ...(despeinado ? [capa(mechones([cx, cy], 'H', 'I'))] : []),
    [cabeza('aldi', gesto), cx - 10, cy - 11],
    ...delante,
    manga(brazos[1]),
  ]);
}

// Fucsia, green and black, with a couple of eyes among the stains.
const estampado = (x: number, y: number) => {
  if (y % 7 === 3 && x % 9 === 4) return 'W';
  const v = (x * 2 + Math.round(3 * Math.sin(y / 1.7)) + 90) % 11;
  return v < 5 ? 'U' : v < 8 ? 'E' : 'K';
};

function eze({ ancho, alto, cabeza: [cx, cy], pecho, cadera, brazos, piernas, gesto = 'normal', despeinado, delante = [] }: Cuerpo) {
  const capa = (at: (x: number, y: number) => string): Parte => [outlined(ancho, alto, at), 0, 0];
  const [px, py] = pecho;
  const brazo = (points: Point[], side: -1 | 1, entero = true) => {
    const [codo, mano] = points;
    const piel = junto(...(entero ? [tubo([[px + side * 8, py + 2], codo], 3.6, 3)] : []), tubo([codo, mano], 3, 2.4), oval(...mano, 3, 3));
    const largo = Math.hypot(mano[0] - codo[0], mano[1] - codo[1]);
    return capa((x, y) => {
      if (!piel(x, y)) return '.';
      const along = ((x - codo[0]) * (mano[0] - codo[0]) + (y - codo[1]) * (mano[1] - codo[1])) / largo;
      // The watch on one wrist, the tattoo on the other forearm.
      if (side < 0 && along > largo - 7 && along <= largo - 3) return Math.hypot(x - codo[0] - ((mano[0] - codo[0]) * (largo - 5)) / largo, y - codo[1] - ((mano[1] - codo[1]) * (largo - 5)) / largo) < 1.6 ? 'G' : 'K';
      if (side > 0 && tubo([codo, mano], 3)(x, y) && Math.abs(along - largo * 0.45) < 3.5 && (x * x + y * 3) % 5 < 2) return 't';
      return pintar(piel, 'S', 'q')(x, y);
    });
  };
  const pierna = (points: Point[], far: boolean) => {
    const piel = junto(tubo([cadera, ...points], 4, 2.8), pie(points));
    const tela = tubo([cadera, points[0]], 6, 6.5);
    return capa((x, y) => (tela(x, y) ? estampado(x, y) : far && piel(x, y) ? 'q' : pintar(piel, 'S', 'q')(x, y)));
  };
  const torso = tubo([[px, py + 3], cadera], 9, 7.5);
  return stamp(ancho, alto, [
    brazo(brazos[0], -1),
    pierna(piernas[0], true),
    pierna(piernas[1], false),
    // The musculosa leaves the shoulders bare.
    capa((x, y) => {
      if (!torso(x, y)) return '.';
      if (Math.hypot(x - px, y - py + 5) < 6 || (y < py + 3 && Math.abs(x - px) > 6)) return 'S';
      return pintar(torso, 'A', 'A', 'a')(x, y);
    }),
    ...(despeinado ? [capa(mechones([cx, cy], 'B', 'd'))] : []),
    [cabeza('eze', gesto), cx - 10, cy - 11],
    // What he holds lies on his upper arm and behind the other half.
    ...(delante.length ? [brazo(brazos[1], 1), ...delante] : []),
    brazo(brazos[1], 1, !delante.length),
  ]);
}

// --- Panda a upa, belly up like a baby: 46x36 ---

// Resigned, fed up, about to burst: the rows of her head that change.
const ENOJO: Record<number, string>[] = [
  { 13: '..KWWWWKKKKWWWWK..' },
  {
    7: 'KKKKKKKWWWWKKKKKKK',
    8: 'KKKKKKKWWWWKKKKKKK',
    9: 'KKYYKKYWWWWYYKKYKK',
    12: '.KWWWWWKKKKWWWWWK.',
    13: '..KWWWKWWWWKWWWK..',
  },
  {
    0: '..................',
    1: '..................',
    2: 'KKK............KKK',
    3: 'KPPKKKKKKKKKKKKPPK',
    4: '.KPPhhKKWWKKhhPPK.',
    7: 'KKKKKKKWWWWKKKKKKK',
    8: 'KKYYKKKWWWWKKKYYKK',
    9: 'KKYYYKYWWWWYKYYYKK',
    13: '..KWKKKKKKKKKKWK..',
    14: '...KKWKWWWWKWKK...',
    15: '.....KKKKKKKK.....',
  },
];
const CORAZON = ['.KK.KK.', 'KhKKKKK', 'KKKKKKK', '.KKKKK.', '..KKK..', '...K...'];

export const PANDA_UPA = ENOJO.map((cara, grado) => {
  const capa = (forma: Forma): Parte => [outlined(46, 36, pintar(forma, 'W', 'g')), 0, 0];
  // Her paws, limp at first and stiff in the end.
  const alto = [13, 11, 9][grado];
  const paw = (x0: number, y0: number, x: number, y: number): Parte[] => [
    capa(tubo([[x0, y0], [x, y]], 2.6)),
    [['PP'], Math.round(x), Math.round(y) - 1],
  ];
  return stamp(46, 36, [
    [outlined(46, 36, (x, y) => (tubo([[8, 24], [4, 28], [grado === 2 ? 2 : 5, 33]], 2)(x, y) ? 'K' : '.')), 0, 0],
    ...paw(10, 22, 5, alto + 2),
    ...paw(24, 20, 19, alto + 1),
    capa(tubo([[12, 23], [27, 20]], 9, 7.5)),
    [CORAZON, 14, 20],
    ...paw(13, 22, 11, alto),
    [HEAD.map((row, y) => cara[y] ?? row), 25, 3],
    [WHISKERS, 23, 13],
    ...paw(25, 24, 26, alto + 10),
  ]);
});

// --- Their poses ---

// Legs out of the drawing: they lean in from the edge of the screen.
const FUERA: Cuerpo['piernas'] = [[[-20, 60], [-20, 70]], [[-20, 60], [-20, 70]]];

const ALDI_PARADA: Cuerpo = {
  ancho: 60,
  alto: 68,
  cabeza: [25, 14],
  pecho: [25, 27],
  cadera: [25, 41],
  brazos: [[[36, 34], [45, 31]], [[14, 36], [12, 46]]],
  piernas: [[[22, 54], [20, 64]], [[28, 54], [29, 64]]],
  delante: [[CARTERA[0], 38, 32]],
};
const EZE_PARADO: Cuerpo = {
  ancho: 64,
  alto: 68,
  cabeza: [27, 14],
  pecho: [27, 27],
  cadera: [27, 43],
  brazos: [[[14, 38], [15, 48]], [[40, 38], [41, 48]]],
  piernas: [[[22, 51], [21, 64]], [[32, 51], [33, 64]]],
};
// Panda across his chest, her head on his arm.
const conPanda = (grado: number, more: Partial<Cuerpo> = {}) =>
  eze({ ...EZE_PARADO, brazos: [[[13, 37], [18, 44]], [[43, 45], [22, 48]]], delante: [[PANDA_UPA[grado], 14, 19]], ...more });

export const ALDI = {
  parada: [aldi(ALDI_PARADA)],
  beso: [aldi({ ...ALDI_PARADA, cabeza: [32, 17], pecho: [28, 29], brazos: [[[40, 36], [49, 33]], [[16, 37], [14, 47]]], pelo: [28, 35], gesto: 'beso', delante: [[CARTERA[0], 41, 34]] })],
  volando: [
    aldi({
      ancho: 84,
      alto: 50,
      cabeza: [54, 18],
      pecho: [45, 27],
      cadera: [31, 31],
      brazos: [[[62, 12], [73, 6]], [[57, 38], [70, 39]]],
      piernas: [[[20, 27], [9, 22]], [[20, 36], [8, 40]]],
      gesto: 'asombro',
      pelo: [31, 11],
    }),
  ],
  asomada: [
    aldi({
      ancho: 48,
      alto: 60,
      cabeza: [28, 19],
      pecho: [18, 32],
      cadera: [2, 46],
      brazos: [[[6, 28], [2, 24]], [[27, 43], [35, 41]]],
      piernas: FUERA,
      gesto: 'asombro',
      pelo: [24, 40],
      despeinado: true,
    }),
  ],
};

export const EZE = {
  parado: [eze(EZE_PARADO)],
  // By how angry Panda is.
  upa: [0, 1, 2].map((grado) => conPanda(grado)),
  beso: [0, 1, 2].map((grado) => conPanda(grado, { cabeza: [31, 18], gesto: 'beso' })),
  volando: [
    eze({
      ancho: 84,
      alto: 50,
      cabeza: [54, 18],
      pecho: [44, 26],
      cadera: [30, 31],
      brazos: [[[62, 12], [73, 6]], [[57, 38], [70, 39]]],
      piernas: [[[21, 27], [7, 22]], [[21, 36], [7, 42]]],
      gesto: 'asombro',
    }),
  ],
  asomado: [
    eze({
      ancho: 48,
      alto: 60,
      cabeza: [28, 19],
      pecho: [18, 31],
      cadera: [2, 46],
      brazos: [[[6, 28], [2, 24]], [[28, 43], [36, 41]]],
      piernas: FUERA,
      gesto: 'asombro',
      despeinado: true,
    }),
  ],
};

// --- The Panda furiosa: 128x124, 100 tall when she stands ---

// Panda's own head, bigger and with a scowl. Left half.
const FURIA = [
  '.KK............',
  '.KKKK..........',
  '.KKPKKK........',
  '.KPPPPKKKK.....',
  '.KPPPPKKKKKKKKK',
  '.KKPPKhhhhKKKKC',
  '.KKKKhhKKKKKKCl',
  '.KKKhKKKKKKKKCl',
  '.KKKKKKKKKKKCCl',
  'KKllKKKKKKKKCCl',
  'KKKllllKKKKKCCC',
  'KKKKKlllllKKCCC',
  'KKYYKKKlllllKCC',
  'KKYYYYKKKllllCC',
  'KKKYYKKYKKllCCC',
  'KKKKYKKYYYKKCCC',
  'KKKKKYYYYYKCCCC',
  'KKKKKKKKKKKCCPP',
  'KCCKKKKKKCCCCPP',
  'KCCCCCCCCCCCCCK',
];
const GRUNE = [
  '.KcCCKKKKKKKKKK',
  '..KCKWWWKWWKWWK',
  '..KCKWWWKWWKWWK',
  '..KcKKWKKKKKKKK',
  '...KcKWKWWKWWKW',
  '....KcKKKKKKKKK',
  '.....KKcccccccc',
  '.......KKKKKKKK',
];
const RUGE = [
  '.KcCKKKKKKKKKKK',
  '..KCKWWWKWWKWWK',
  '..KCKWWWKKKKKKK',
  '..KCKWWWRRRRRRR',
  '..KCKKWRRRRRRRR',
  '..KCKRRRRRLLLLL',
  '..KcKRRRRLLLLLL',
  '..KcKRWRLLLLLLL',
  '...KKWWRLLLLLLL',
  '...KcKWWKWWKWWK',
  '....KcKKKKKKKKK',
  '.....KKcccccccc',
  '.......KKKKKKKK',
];

type Furiosa = {
  // Elbow and hand of each arm, the left one first; knee and foot of each leg.
  brazos: [Point[], Point[]];
  piernas?: [Point[], Point[]];
  // How low she crouches; negative, off the ground.
  baja?: number;
  ruge?: boolean;
  // Open hands, to grab.
  abiertas?: boolean;
  delante?: Parte[];
};

const furiosa = ({ brazos, piernas = [[[47, 109], [45, 119]], [[81, 109], [83, 119]]], baja = 0, ruge = false, abiertas = false, delante = [] }: Furiosa) => {
  const [w, h] = [128, 124];
  const capa = (at: (x: number, y: number) => string): Parte => [outlined(w, h, at), 0, 0];
  // Each muscle with its dark edge, the first one on top.
  const musculos = (...ovals: [number, number, number, number][]) => (x: number, y: number) => {
    for (const [cx, cy, rx, ry] of ovals) {
      const [dx, dy] = [(x - cx) / rx, (y - cy) / ry];
      const d = Math.hypot(dx, dy);
      if (d > 1) continue;
      return d > 0.8 && dx + dy > 0.1 ? 'c' : d < 0.8 && dx + dy < -0.55 ? 'l' : 'C';
    }
    return '.';
  };
  const b = baja;
  const brazo = ([codo, mano]: Point[], side: -1 | 1) => {
    const hombro: Point = [64 + side * 27, 60 + b];
    const mid = ([ax, ay]: Point, [bx, by]: Point, t: number): Point => [ax + (bx - ax) * t, ay + (by - ay) * t];
    const at = musculos([...hombro, 11, 11], [...mid(hombro, codo, 0.62), 9.5, 9.5], [...mid(codo, mano, 0.3), 9, 9], [...codo, 7.5, 7.5]);
    const resto = junto(tubo([hombro, codo], 9, 7), tubo([codo, mano], 8, 6));
    return capa((x, y) => (at(x, y) !== '.' ? at(x, y) : pintar(resto, 'C', 'c')(x, y)));
  };
  const linea = ([ax, ay]: Point, [bx, by]: Point): Parte => [
    Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => ((x - ax) * (x - bx) <= 0 && Math.round(ay + ((by - ay) * (x - ax)) / (bx - ax)) === y ? 'w' : '.')).join('')),
    0,
    0,
  ];
  // A fist, or an open paw with its claws out.
  const mano = ([[, codo], [x0, y0]]: Point[], side: -1 | 1): Parte[] => [
    ...(abiertas ? [-7, -2, 3, 8].map((dx) => capa(pintar(tubo([[x0 + dx * 0.6, y0], [x0 + dx, y0 - 9]], 2.6, 2), 'C', 'c', 'l'))) : []),
    capa(pintar(oval(x0, y0, 8.5, 7.5), 'C', 'c', 'l')),
    ...(abiertas
      ? [-7, -2, 3, 8].map((dx): Parte => [['W', 'W'], Math.round(x0 + dx), y0 - 13])
      : [-4, 0, 4].map((dx): Parte => (y0 < codo ? [['W', 'W', 'K', 'K', 'K'], x0 + dx - (side > 0 ? 0 : 1), y0 - 6] : [['K', 'K', 'K', 'W', 'W'], x0 + dx - (side > 0 ? 0 : 1), y0 + 1]))),
  ];
  const pierna = ([rodilla, foot]: Point[], side: -1 | 1): Parte[] => {
    const muslo = tubo([[64 + side * 11, 94 + b], rodilla, [foot[0], foot[1] - 3]], 11, 7);
    return [
      capa(pintar(muslo, 'C', 'c', 'l')),
      capa(pintar(tubo([[foot[0] + side * 2 - 6, foot[1]], [foot[0] + side * 2 + 6, foot[1]]], 4.2), 'C', 'c', 'l')),
      ...[-5, 0, 5].map((dx): Parte => [['K', 'W'], foot[0] + side * 2 + dx, foot[1] + 1]),
    ];
  };
  // Torn: its hem in points.
  const short = (x: number, y: number) => {
    const row = y - b;
    if (row < 87 || row > 103 || Math.abs(x - 64) > 18 + (row - 87) * 0.35) return '.';
    if (row > 98 && (x % 7) + (row - 98) > 6) return '.';
    if (row > 95 && Math.abs(x - 64) < (row - 95) * 0.8) return '.';
    // A rip that shows the fur.
    if (Math.abs(x - 76 - (row - 93) / 2) < 1.5 && row > 90 && row < 97) return 'C';
    return row < 90 || x > 78 || (x * 2 + row) % 13 === 0 ? 'x' : 'X';
  };
  const cabeza = [...FURIA, ...(ruge ? RUGE : GRUNE)].map(mirrored);
  const cola = TAIL.flatMap((row) => [row, row]).map((row) => [...row].flatMap((c) => [c, c]).join(''));
  return stamp(w, h, [
    [cola, 29, 72 + b],
    ...pierna(piernas[0], -1),
    ...pierna(piernas[1], 1),
    capa(
      musculos(
        [52, 68 + b, 14, 11],
        [76, 68 + b, 14, 11],
        [58, 81 + b, 6, 4.5],
        [70, 81 + b, 6, 4.5],
        [58, 88 + b, 6, 4.5],
        [70, 88 + b, 6, 4.5],
        [64, 54 + b, 24, 12],
        [64, 70 + b, 29, 18],
        [64, 86 + b, 20, 13],
      ),
    ),
    // The heart, on her chest.
    [['..KKK...KKK..', '.KhhKK.KKKKK.', 'KhhKKKKKKKKKK', 'KhKKKKKKKKKKK', 'KKKKKKKKKKKKK', '.KKKKKKKKKKK.', '..KKKKKKKKK..', '...KKKKKKK...', '....KKKKK....', '.....KKK.....', '......K......'], 58, 63 + b],
    capa(short),
    brazo(brazos[0], -1),
    brazo(brazos[1], 1),
    [cabeza, 49, 24 + b],
    ...[-1, 1].flatMap((side) => [-3, 0, 3].map((dy) => linea([64 + side * 12, 44 + b + dy / 3], [64 + side * 22, 43 + b + dy * 1.6]))),
    ...delante,
    ...mano(brazos[0], -1),
    ...mano(brazos[1], 1),
  ]);
};

// The piece of ground she tears off, grass on top.
export const PEDAZO = [
  outlined(64, 26, (x, y) => {
    const abajo = 24 - Math.abs(x - 32) * 0.35 - [0, 3, 1, 5, 2, 4][Math.floor(x / 6) % 6];
    if (x < 1 || x > 62 || y > abajo || y < 3 - (x % 5 === 0 ? 2 : x % 3 === 0 ? 1 : 0)) return '.';
    if (y < 6 + (x % 4 === 0 ? 2 : 0)) return y < 4 ? 'l' : 'E';
    if ([[14, 11], [27, 15], [41, 10], [50, 13], [34, 20]].some(([cx, cy]) => oval(cx, cy, 2.5, 1.5)(x, y))) return 'g';
    return y > abajo - 4 || (x * x + y * 7) % 19 === 0 ? 'z' : 'Z';
  }),
];

// Where her hands are in `levanta`: the scene puts Aldi and Eze there, behind her.
export const MANOS: [Point, Point] = [[22, 36], [106, 36]];
export const FURIOSA = {
  parada: [furiosa({ brazos: [[[26, 78], [30, 95]], [[102, 78], [98, 95]]] })],
  ruge: [furiosa({ brazos: [[[22, 74], [16, 56]], [[106, 74], [112, 56]]], abiertas: true, ruge: true })],
  levanta: [furiosa({ brazos: [[[21, 58], MANOS[0]], [[107, 58], MANOS[1]]], ruge: true })],
  salta: [furiosa({ brazos: [[[22, 62], [18, 42]], [[106, 62], [110, 42]]], piernas: [[[42, 96], [48, 107]], [[86, 96], [80, 107]]], baja: -10, ruge: true })],
  pedazo: [furiosa({ brazos: [[[28, 46], [40, 24]], [[100, 46], [88, 24]]], ruge: true, delante: [[PEDAZO[0], 32, 0]] })],
};
