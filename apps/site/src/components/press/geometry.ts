/** Where everything stands on a printed picture, in its own pixels. The same sums as packages/campaign/studio.html. */
import { paletteOf, wordsOf } from './data';
import { FORMATS, type PressFormat } from './source';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Plan {
  f: PressFormat;
  /** Outer margin and the unit all tiles are measured in */
  m: number;
  u: number;
  safeTop: number;
  safeBottom: number;
  logo?: Box;
  date?: Box;
  title?: Box & { size: number };
  hero: Box;
  bar?: Box;
  /** The square cut out of a WeChat cover when it is forwarded */
  square?: Box;
}
/** A Han character of the display face is about three quarters of the font size wide. */
const ADVANCE = 0.745;

export function planOf(name: string, skin: string): Plan {
  const f = { ...FORMATS[name]!, ...paletteOf(skin).formats[name] } as PressFormat;
  const { w, h } = f, u = Math.min(w, h, Math.sqrt(w * h) * 0.8) / 1080, m = Math.round(w > h ? h * 0.05 : w * 0.045);
  const words = wordsOf(skin), safeTop = (f.safe?.[0] ?? 0) * h, safeBottom = (f.safe?.[1] ?? 0) * h;
  const plan: Plan = { f, m, u, safeTop, safeBottom, hero: { x: 0, y: 0, w, h } };
  if (f.logo !== 'none') {
    plan.logo = { x: m, y: m + safeTop, w: 283 * u, h: 92 * u };
    if (words?.date) {
      const wide = [...words.date].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? 0.745 : c === '.' ? 0.26 : 0.46), 0) * 46 * u + 52 * u;
      plan.date = { x: w - m - wide, y: m + safeTop, w: wide, h: 92 * u };
    }
  }
  if (f.bar === 'stack' || f.bar === 'row') {
    const high = (f.bar === 'stack' ? 279 : 223) * u;
    plan.bar = { x: m, y: h - m - safeBottom - high, w: w - 2 * m, h: high };
  } else if (f.bar === 'qr') plan.bar = { x: w - 44 - 270, y: h / 2 - 151, w: 270, h: 302 };
  if (f.title) {
    const T = f.title, rows = words?.title ?? ['国国国', '国国国'];
    const wide = Math.max(...rows.map((r) => [...r].length)) * ADVANCE;
    const room = w * (1 - 2 * (T.x ?? 0.045)) * (f.bar === 'qr' ? 0.62 : 1);
    const size = Math.min(T.size * w, room / wide), high = T.lines * size * 1.08;
    plan.title = { size, x: T.align === 'left' ? w * (T.x ?? 0) : (w - wide * size) / 2, y: h * T.y - high / 2, w: wide * size, h: high };
  }
  const t = plan.title, foot = plan.bar && f.bar !== 'qr' ? plan.bar.y : h - m;
  if (f.side && t) {
    const x = t.x + t.w + m;
    plan.hero = { x, y: plan.logo ? plan.logo.y + plan.logo.h : m, w: (f.bar === 'qr' ? plan.bar!.x : w - m) - x - (f.bar === 'qr' ? m : 0), h: 0 };
    plan.hero.h = foot - plan.hero.y - (plan.bar && f.bar !== 'qr' ? m * 0.4 : 0);
  } else if (t) {
    const y = t.y + t.h * 0.86;
    plan.hero = { x: m, y, w: w - 2 * m, h: foot - y - m * 0.4 };
  }
  if (name === 'wechat-cover') plan.square = { x: (w - h) / 2, y: 0, w: h, h };
  return plan;
}
