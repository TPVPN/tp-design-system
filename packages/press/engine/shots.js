// Synced from tp-web/components/press/shots.js by packages/press/sync.mjs. Do not edit here.
// Every world of the site: camera, plate and object by scroll progress. Names match lib/content/scenes.ts.
// `p` runs 0..1 while the section passes, `t` is seconds, `e` carries { tall, mouse, vh }.
import { river } from './river.js';

const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
};
/** Fly along the river from z0 to z1 at height y0..y1, looking `ahead` metres on at height ly. */
const fly = (e, z0, z1, k, y0, y1, ahead, ly, dx = 0) => {
  const z = mix(z0, z1, k),
    l = z - ahead;
  return {
    pos: [river(z) + dx + e.mouse.x * 1.1, mix(y0, y1, k) - e.mouse.y * 0.35, z],
    look: [river(l) + dx * 0.4 + e.mouse.x * 2.2, ly, l],
  };
};
const land = (e, o) => ({ scene: 'land', fov: e.tall ? 58 : 42, near: 0, ...o });
/** Where the object stands: right of the title on wide screens, centred on phones. */
const stand = (e, z, x, y = 0, xt = 0) => [river(z) + (e.tall ? xt : x), y, z];

export const SHOTS = {
  dawn: (p, t, e) =>
    land(e, {
      plate: 'dawn',
      ...fly(e, 21, -13, ease(p * 0.5) * 2 * p * 0.6 + t * 0.0009, 7.4, 3.4, 48, 8.6),
      moon: e.tall ? [0.42, 0.66, 0.3] : [0.36, 0.5, 0.36],
      near: 44 - p * 16,
    }),
  night: (p, t, e) =>
    land(e, {
      plate: 'night',
      ...fly(e, -16, -34, p, 9, 5.6, 48, 9),
      moon: e.tall ? [0, mix(0.05, 0.55, ease(p * 1.3)), 0.36] : [0, mix(-0.02, 0.5, ease(p * 1.3)), 0.56],
      near: 34,
    }),
  network: () => ({ scene: 'globe', plate: 'globe' }),
  current: () => ({ scene: 'flow', plate: 'route', mode: 0 }),
  ink: () => ({ scene: 'flow', plate: 'ink', mode: 1 }),
  route: (p, t, e) =>
    land(e, {
      plate: 'ember',
      ...fly(e, 16, -26, p, e.tall ? 11 : 9.2, 7, 40, e.tall ? 9 : 7.6),
      moon: e.tall ? [0.62, 0.2, 0.17] : [0.62, 0.46, 0.22],
      thing: 'paths',
      at: [0, 0, 0],
    }),
  tunnel: (p, t, e) =>
    land(e, {
      plate: 'violet',
      ...fly(e, 12, -34, p, 6.4, 6.4, 34, 6.8),
      moon: [0, 0.16, 0.13],
      thing: 'tunnel',
      at: [river(6), 0, 0],
      mist: 0.7,
    }),
  china: (p, t, e) =>
    land(e, {
      plate: 'china',
      ...fly(e, -36, -52 - p * 22, p, 4.4, 4, 40, 8.2),
      moon: e.tall ? [0, 0.1, 0.17] : [0.36, 0.36, 0.3],
      thing: 'gate',
      at: stand(e, -78, 7),
      size: e.tall ? 0.9 : 1.12,
      turn: -0.25,
    }),
  ai: (p, t, e) =>
    land(e, {
      plate: 'ai',
      ...fly(e, -60, -72, p, 5, 4.6, 40, 9),
      moon: e.tall ? [-0.7, 0.2, 0.09] : [0.7, 0.62, 0.13],
      thing: 'sphere',
      at: stand(e, -100, 8, 12.5),
      size: e.tall ? 0.95 : 1.15,
    }),
  game: (p, t, e) =>
    land(e, {
      plate: 'game',
      ...fly(e, 10, -4, p, 5, 4.2, 40, 9),
      moon: e.tall ? [0.6, 0.3, 0.14] : [0.8, 0.5, 0.17],
      thing: 'blocks',
      at: stand(e, -32, 7, 1.2),
      size: e.tall ? 0.85 : 1.05,
    }),
  bridge: (p, t, e) =>
    land(e, {
      plate: 'biz',
      ...fly(e, -86, -96, p, 5.2, 4.8, 40, 8.6),
      moon: [0.62, 0.5, 0.2],
      thing: 'bridge',
      at: stand(e, -126, 3),
      size: e.tall ? 0.95 : 1.15,
      turn: -0.12,
    }),
  stele: (p, t, e) =>
    land(e, {
      plate: 'rose',
      ...fly(e, 6, -8, p, 5.4, 4.6, 40, 8.8),
      moon: e.tall ? [-0.55, 0.3, 0.18] : [-0.1, 0.42, 0.24],
      thing: 'stele',
      at: stand(e, -34, 11, 0),
      size: e.tall ? 0.95 : 1.12,
      turn: -0.22,
      erode: 0.12 + 1.1 * ease(p * 1.15 + Math.min(0.42, t * 0.05)),
    }),
  devices: (p, t, e) =>
    land(e, {
      plate: 'noon',
      ...fly(e, -44, -56, p, 5.6, 4.8, 40, 8.4),
      moon: e.tall ? [0.6, 0.3, 0.14] : [-0.2, 0.55, 0.14],
      thing: 'devices',
      at: stand(e, -82, 9),
      size: e.tall ? 0.8 : 0.98,
      turn: -0.1,
    }),
  moons: (p, t, e) =>
    land(e, {
      plate: 'tide',
      ...fly(e, -14, -24, p, 5.4, 4.8, 40, 10),
      moon: [9, 9, 0.1],
      near: 0,
      thing: 'moons',
      at: stand(e, -58, e.tall ? 0 : 2),
      size: e.tall ? 0.56 : 0.86,
    }),
  lighthouse: (p, t, e) =>
    land(e, {
      plate: 'harbor',
      ...fly(e, -96, -104, p, 5.4, 4.8, 40, 9.4),
      moon: e.tall ? [-0.5, 0.5, 0.16] : [0.05, 0.36, 0.2],
      thing: 'lighthouse',
      at: stand(e, -132, 13, 0, 3),
      size: e.tall ? 0.9 : 1.1,
    }),
  frame: (p, t, e) =>
    land(e, {
      plate: 'mint',
      ...fly(e, -26, -36, p, 5.4, 4.8, 40, 9),
      moon: e.tall ? [-0.5, 0.5, 0.18] : [0.02, 0.42, 0.2],
      thing: 'frame',
      at: stand(e, -64, 9),
      size: e.tall ? 0.95 : 1.15,
    }),
  relief: (p, t, e) =>
    land(e, {
      plate: 'dawn',
      ...fly(e, -52, -66, p, 13, 11.5, 40, 7.6),
      moon: e.tall ? [0.4, 0.6, 0.18] : [0.5, 0.5, 0.2],
    }),
};
/** Engine parts a list of shots needs. */
export const partsOf = (names) => [
  ...new Set(names.map((n) => ({ network: 'globe', current: 'flow', ink: 'flow' })[n] ?? 'land')),
];
