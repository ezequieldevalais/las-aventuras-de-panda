// Colours of the landscape of each level. No Phaser here.
import type { Level } from '../level';

type Terreno = {
  // Multiplies the colours of the camino, the Pozos, the platforms and the techo.
  terrain: number;
  // HUD and Zzz lettering over that background.
  text: number;
};
export type Paisaje = Terreno & {
  // Bands from the top of the screen down to the lake; none: the game's plain day sky.
  sky: number[];
  mountain: [fill: number, shade: number, edge: number, snow: number, snowShade: number];
  lake: [water: number, shine: number, ripple: number];
  farFirs: [fill: number, edge: number, shade: number];
  nearFirs: [fill: number, edge: number, shade: number];
  trunk: number;
  bush: [edge: number, fill: number, light: number];
  lupin: [fill: number, light: number];
  amancay: [fill: number, heart: number];
};

export const BOSQUES: Record<Exclude<Level['name'], 'cueva'>, Paisaje> = {
  día: {
    sky: [],
    mountain: [0x93abc9, 0x89a1c1, 0x7f97b8, 0xf4f8fc, 0xd9e6f2],
    lake: [0x86bfdc, 0xa6d2e8, 0xc4e2f0],
    farFirs: [0x8fb8ae, 0x7aa59d, 0x86afa7],
    nearFirs: [0x6a9c7e, 0x55866a, 0x609074],
    trunk: 0x8a7466,
    bush: [0x739a68, 0x8cb57c, 0x9dc48b],
    lupin: [0xab9bd0, 0xc9bde4],
    amancay: [0xf0cf7a, 0xc98a4a],
    terrain: 0xffffff,
    text: 0x1c1c22,
  },
  // Sunset over the Nahuel Huapi.
  tarde: {
    sky: [0x7d6fa8, 0x9c75a8, 0xbf7ea2, 0xdd8b97, 0xf09e8a, 0xf8b681, 0xfdcd87, 0xffe09c],
    mountain: [0x9a7299, 0x8b658e, 0x7d5a83, 0xffd9cc, 0xf0b4b4],
    lake: [0xe89a8a, 0xf8b98e, 0xffd9a0],
    farFirs: [0xb08290, 0x986c80, 0xa57888],
    nearFirs: [0x8c6a74, 0x755663, 0x81616c],
    trunk: 0x7a5650,
    bush: [0x8a7a54, 0xa89464, 0xbfa870],
    lupin: [0xa985b8, 0xcaa8d0],
    amancay: [0xffc266, 0xc4703c],
    terrain: 0xffdcc8,
    text: 0x1c1c22,
  },
  // Moonlit, not black: Panda's black fur and the dark birds need something lighter behind them.
  noche: {
    sky: [0x111a36, 0x162242, 0x1c2b50, 0x23355e, 0x2c416c, 0x364e7a, 0x415c87, 0x4d6a93],
    mountain: [0x35476e, 0x2e3f64, 0x46598a, 0xaebfe0, 0x8da0c8],
    lake: [0x4a6795, 0x5f7dab, 0x9db4d8],
    farFirs: [0x4f6f94, 0x425f84, 0x49688d],
    nearFirs: [0x42637f, 0x35536e, 0x3d5c77],
    trunk: 0x4a4a62,
    bush: [0x3f5f6c, 0x50737c, 0x5d828a],
    lupin: [0x7d7fb4, 0xa0a4d0],
    amancay: [0xb9bd9a, 0x7d7a66],
    terrain: 0xa8b4e0,
    text: 0xffffff,
  },
};

export const PAISAJES: Record<Level['name'], Terreno> = { ...BOSQUES, cueva: { terrain: 0x949edc, text: 0xffffff } };
