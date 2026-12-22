import { asset } from '@/lib/assets';

/**
 * The printed pictures of tpvpn.com, reused as page headers here.
 * `plate` is the flat colour that belongs to a picture, `type` the ink of a title printed on it.
 * `focus` is the point (in still pixels) a crop is centred on.
 * Stills: public/media/press/<name>.webp (480×288) and <name>-m.webp (195×390), shown enlarged and pixelated.
 */
export const WORLDS = {
  dawn: { plate: '#ffd3df', type: '#ff4326', focus: [318, 96] },
  night: { plate: '#c9d0ff', type: '#ffffff', focus: [240, 120] },
  network: { plate: '#bfe0ff', type: '#ffffff', focus: [372, 145] },
  route: { plate: '#ffc24d', type: '#ffffff', focus: [310, 150] },
  tunnel: { plate: '#d3c4ff', type: '#ffffff', focus: [290, 130] },
  stele: { plate: '#ffc6d5', type: '#b80f4a', focus: [300, 130] },
  devices: { plate: '#ffd84d', type: '#0b0820', focus: [240, 160] },
  moons: { plate: '#a8ecd0', type: '#fff3b8', focus: [262, 112] },
  china: { plate: '#ffb347', type: '#ffffff', focus: [275, 135] },
  ai: { plate: '#e2d1ff', type: '#ffffff', focus: [305, 118] },
  game: { plate: '#c3f59a', type: '#ffffff', focus: [290, 130] },
  bridge: { plate: '#ffd84d', type: '#ffffff', focus: [250, 140] },
  lighthouse: { plate: '#cdd3ff', type: '#ffffff', focus: [372, 120] },
  frame: { plate: '#b8f2d6', type: '#0a4a5c', focus: [330, 130] },
  relief: { plate: '#ffd3df', type: '#ff4326', focus: [330, 98] },
} as const;

export type WorldName = keyof typeof WORLDS;
export const WORLD_NAMES = Object.keys(WORLDS) as WorldName[];

export const worldStill = (name: WorldName, tall = false): string => asset(`media/press/${name}${tall ? '-m' : ''}.webp`);
