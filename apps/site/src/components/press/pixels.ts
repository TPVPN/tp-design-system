/** Small printed pictures drawn in 2D, one canvas pixel per dot: the same Bayer order and the same ramps as the engine. */
import type { Palette } from './data';

const B2 = [0, 2, 3, 1];
/** 8 × 8 Bayer threshold, 0..1 */
export function bayer(x: number, y: number): number {
  const b = (k: number) => B2[((y >> k) & 1) * 2 + ((x >> k) & 1)]!;
  return (b(0) * 16 + b(1) * 4 + b(2) + 0.5) / 64;
}
const TH = Float32Array.from({ length: 64 }, (_, i) => bayer(i & 7, i >> 3));
const hash = (x: number, y: number) => {
  let a = (x * 123.34) % 1, b = (y * 456.21) % 1;
  a = a < 0 ? a + 1 : a;
  b = b < 0 ? b + 1 : b;
  const d = a * (a + 45.32) + b * (b + 45.32);
  const v = (a + d) * (b + d);
  return v - Math.floor(v);
};
export function noise(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (k: number) => clamp(k) ** 2 * (3 - 2 * clamp(k));

const RAMPS = ['sky', 'moon', 'land', 'sea', 'obj'] as const;
export const SKY = 0, MOON = 1, LAND = 2, SEA = 3, OBJ = 4, INK = 5;
const word = (hex: string) => (255 << 24) | (parseInt(hex.slice(5, 7), 16) << 16) | (parseInt(hex.slice(3, 5), 16) << 8) | parseInt(hex.slice(1, 3), 16);

/** A plate of W × H dots. Actors write tone and ramp; print() turns them into inks. */
export class Plate {
  private ramp: Uint8Array;
  private tone: Float32Array;
  private back: { ramp: Uint8Array; tone: Float32Array };
  private inks: Uint32Array[];
  private image: ImageData;
  private out: Uint32Array;
  readonly horizon: number;
  constructor(readonly W: number, readonly H: number, palette: Palette, { horizon = 0.62, seed = 3 } = {}) {
    const n = W * H;
    this.ramp = new Uint8Array(n);
    this.tone = new Float32Array(n);
    this.inks = [...RAMPS.map((r) => palette.dawn[r]), palette.main].map((c) => Uint32Array.from(c.map(word)));
    this.image = new ImageData(W, H);
    this.out = new Uint32Array(this.image.data.buffer);
    this.horizon = Math.round(H * horizon);
    const hz = this.horizon;
    const ridge = (x: number, k: number, s: number) => (noise(x * 0.028 * k + s, s) * 0.62 + noise(x * 0.075 * k + s * 2, s + 4) * 0.28 + noise(x * 0.2 * k, s + 9) * 0.1) ** 1.35;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (y < hz) {
          const up = 1 - y / hz, cloud = noise(x * 0.03, y * 0.16) * 0.7 + noise(x * 0.08, y * 0.3 + 7) * 0.3;
          this.ramp[i] = SKY;
          this.tone[i] = 1 - up * 0.92 + Math.max(0, cloud - 0.55) * 0.5 * (1 - up);
        } else {
          const near = (y - hz) / (H - hz), r = noise(x * 0.09, y * 0.55) * 0.6 + noise(x * 0.25, y * 1.1) * 0.4;
          this.ramp[i] = SEA;
          this.tone[i] = 0.12 + 0.85 * near ** 0.55 + (r - 0.5) * 0.4;
        }
        for (const [k, s, tall, base] of [[1, seed, 0.52, 0.1], [0.72, seed + 11.3, 0.36, 0.42]] as const) {
          const side = Math.min(1, Math.abs(x / W - 0.5) * 2.4 + 0.18);
          const top = hz + 2 - ridge(x, k, s) * hz * tall * 1.7 * side;
          if (y >= top && y < hz + 2) {
            const rib = noise(x * 0.22 + y * 0.1, y * 0.09 + s), slope = ridge(x + 2, k, s) - ridge(x - 2, k, s);
            this.ramp[i] = LAND;
            this.tone[i] = base + 0.28 * (1 - (hz - y) / Math.max(1, hz - top)) * (k === 1 ? -0.4 : -0.7) + 0.34 * rib + slope * 5;
          }
        }
      }
    this.back = { ramp: this.ramp.slice(), tone: this.tone.slice() };
  }
  /** Back to the empty landscape. `behind` draws before the hills are put back on top. */
  clear(behind?: () => void) {
    this.ramp.set(this.back.ramp);
    this.tone.set(this.back.tone);
    if (!behind) return;
    behind();
    for (let i = 0; i < this.ramp.length; i++) if (this.back.ramp[i] !== SKY) {
      this.ramp[i] = this.back.ramp[i]!;
      this.tone[i] = this.back.tone[i]!;
    }
  }
  dot(x: number, y: number, ramp: number, tone: number) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.W || y >= this.H) return;
    this.ramp[y * this.W + x] = ramp;
    this.tone[y * this.W + x] = tone;
  }
  /** Flat ink from the five main colours of the skin. */
  flat(x: number, y: number, index: number) {
    const n = this.inks[INK]!.length - 1;
    this.dot(x, y, INK, Math.min(0.9999, (index + 0.0001) / n));
  }
  disc(cx: number, cy: number, r: number, f: (dx: number, dy: number, d: number) => [number, number] | null) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r, d = Math.hypot(dx, dy);
        const v = d <= 1 ? f(dx, dy, d) : null;
        if (v) this.dot(x, y, v[0], v[1]);
      }
  }
  print(ctx: CanvasRenderingContext2D) {
    const { W, H } = this;
    for (let y = 0, i = 0; y < H; y++)
      for (let x = 0; x < W; x++, i++) {
        const c = this.inks[this.ramp[i]!]!, v = Math.min(0.9999, Math.max(0, this.tone[i]!)) * (c.length - 1), k = Math.floor(v);
        this.out[i] = v - k > TH[(y & 7) * 8 + (x & 7)]! ? c[k + 1]! : c[k]!;
      }
    ctx.putImageData(this.image, 0, 0);
  }
}

export type Act = (ctx: CanvasRenderingContext2D, plate: Plate, t: number, bird: HTMLImageElement | null) => void;
const swallow = (ctx: CanvasRenderingContext2D, img: HTMLImageElement | null, x: number, y: number, frame: number, turn = 0) => {
  if (!img?.naturalWidth) return;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (turn) ctx.rotate(turn);
  ctx.drawImage(img, (Math.floor(frame) % 6) * 48, 0, 48, 40, -24, -20, 48, 40);
  ctx.restore();
};
const seeds = (n: number, k: number) => Array.from({ length: n }, (_, i) => [hash(i * 1.7 + k, k * 3.1), hash(i * 2.3 + k * 5, 9.7 + i), hash(i + 0.5, k + i * 0.37)] as const);

const SNOW = [seeds(9, 1.3), seeds(16, 2.7), seeds(26, 4.1)];
const PETALS = [seeds(8, 6.3), seeds(12, 7.9), seeds(16, 8.8)];
const SHELLS = [[0.3, 0.3, 26, 0, 0], [0.72, 0.24, 22, 0.9, 1], [0.52, 0.42, 15, 1.7, 2], [0.14, 0.4, 14, 2.6, 3]] as const;
/** The one verb of each skin, on the skin's own inks. */
export const ACTS: Record<string, Act> = {
  // Fly: across at a steady pace, a light rise and fall, nine wing beats a second
  飞: (ctx, p, t, img) => {
    p.clear();
    p.print(ctx);
    const T = 6.4, k = (t % (T + 0.8)) / T;
    swallow(ctx, img, (-0.16 + 1.32 * k) * p.W, (0.42 - 0.06 * Math.sin(t * 1.3)) * p.H, t * 9);
  },
  // Fall: three depths, each at its own steady speed
  落: (ctx, p, t) => {
    p.clear();
    SNOW.forEach((layer, l) => {
      const speed = [0.085, 0.055, 0.035][l]!, r = [2, 1, 0][l]!;
      for (const [a, b, c] of layer) {
        const y = ((b + t * speed) % 1.1) * p.H, x = a * p.W + Math.sin(t * 0.35 + c * 20 + y * 0.04) * 4;
        for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i * i + j * j <= r * r + 0.5) p.dot(x + i, y + j, MOON, 0);
      }
    });
    p.print(ctx);
  },
  // Burst: opens fast, hangs, goes out dot by dot
  绽: (ctx, p, t) => {
    p.clear(() => {
      for (const [x, y, R, at, ink] of SHELLS) {
        const a = (((t - at) % 5) + 5) % 5, open = 1 - 2 ** (-9 * clamp(a / 1.1)), gone = clamp((a - 1.7) / 1.9);
        if (gone >= 1) continue;
        for (let n = 0; n < 18; n++) {
          const w = (n / 18) * Math.PI * 2 + ink, len = R * (0.82 + 0.18 * hash(n + 1, ink + 2)) * open;
          for (let r = 3; r < len; r++) {
            const dx = Math.round(x * p.W + Math.cos(w) * r), dy = Math.round(y * p.H + Math.sin(w) * r + gone * gone * 5);
            const thin = r / len < 0.55 ? (r % 2 ? 1 : 0) : 0;
            if (!thin && bayer(dx & 7, dy & 7) > gone) p.dot(dx, dy, MOON, [0, 0.76, 0.26, 0.5][ink]!);
          }
          if (bayer(n, ink) > gone) for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) p.dot(x * p.W + Math.cos(w) * len + i!, y * p.H + Math.sin(w) * len + j! + gone * gone * 5, MOON, 0.5);
        }
      }
    });
    p.print(ctx);
  },
  // Surge: rises from below, slows as it arrives, then breathes
  涌: (ctx, p, t) => {
    p.clear();
    const T = 7.5, u = t % T;
    for (const [x, y, r, at] of [[0.2, 0.86, 24, 0.5], [0.8, 0.84, 26, 0.3], [0.5, 0.8, 30, 0], [0.34, 0.98, 25, 0.7], [0.66, 0.99, 26, 0.6], [0.02, 1, 25, 0.2], [0.98, 1.02, 24, 0.4]] as const) {
      const up = ease((u - at) / 2.4) * (1 - ease((u - T + 1.1) / 1.1)), cy = y * p.H + (1 - up) * p.H * 0.62 + Math.sin(t * 0.8 + x * 9) * 0.8;
      p.disc(x * p.W, cy, r, (dx, dy, d) => {
        const ring = d > 0.9 || (d > 0.5 && d < 0.62 && dy < 0.35) || (d < 0.24 && d > 0.1);
        return ring ? [SKY, 0.72] : [MOON, 0.06 + 0.3 * Math.max(0, dy + dx * 0.2)];
      });
    }
    p.print(ctx);
  },
  // Rise: the moon leaves the ridge slowly, lamps follow
  升: (ctx, p, t) => {
    const u = t % 9, up = ease(u / 4.6) * (1 - ease((u - 8.2) / 0.8));
    p.clear(() => {
      p.disc(p.W * 0.52, p.H * (0.78 - 0.44 * up), p.H * 0.25, (dx, dy) => [MOON, 0.08 + 0.5 * Math.max(0, noise(dx * 2.4 + 5, dy * 2.4 + 3) - 0.35) * 2]);
      for (const [x, y, s, r] of [[0.16, 0.6, 0.03, 4], [0.27, 0.36, 0.018, 2.4], [0.84, 0.5, 0.026, 3.4], [0.74, 0.22, 0.015, 2], [0.93, 0.28, 0.012, 1.6]] as const) {
        const cy = (((y - t * s) % 0.9) + 0.9) % 0.9;
        p.disc(x * p.W + Math.sin(t * 0.5 + x * 30) * 1.2, cy * p.H, r + 0.6, (dx, dy, d) => (Math.abs(dx) < 0.86 ? [MOON, 0.42 + 0.5 * Math.abs(dy) * d] : null));
      }
    });
    p.print(ctx);
  },
  // Drift: sideways on a light wind, turning as it goes
  飘: (ctx, p, t, img) => {
    p.clear();
    PETALS.forEach((layer, l) => {
      const speed = [0.04, 0.028, 0.018][l]!, r = [2.6, 1.8, 1.1][l]!;
      for (const [a, b, c] of layer) {
        const x = ((a + t * speed) % 1.1) * p.W, y = (b * 0.95 + 0.035 * Math.sin(x * 0.05 + t * 0.6 + c * 9)) * p.H, w = c * 20 + t * (0.5 + c), co = Math.cos(w), si = Math.sin(w), thin = 1.7 + 0.6 * Math.sin(t * 1.3 + c * 40);
        for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.hypot(i * co + j * si, (j * co - i * si) * thin) <= r) p.dot(x + i, y + j, MOON, l === 1 ? 0.2 : 0.4);
      }
    });
    // The kite and its thread
    const kx = p.W * (0.42 + 0.05 * Math.sin(t * 0.5)), ky = p.H * (0.34 + 0.03 * Math.sin(t * 0.37 + 1)), bx = p.W * 0.8, by = p.H * 0.86;
    for (let k = 0; k <= 1; k += 0.006) p.flat(kx + (bx - kx) * k, ky + (by - ky) * k + 26 * k * (1 - k), 1);
    p.print(ctx);
    swallow(ctx, img, kx, ky, 1, 0.2 * Math.sin(t * 0.5 - 0.9) - 0.12);
  },
  // Sail: gets under way, settles into one pace, rolls a little
  行: (ctx, p, t) => {
    p.clear();
    const u = t % 10, x = p.W * (0.86 - 0.86 * (1 - Math.exp(-u / 5.2))) + (u > 9 ? 0 : 0), y = p.horizon + 17 + Math.sin(t * 0.8) * 1.1, roll = 0.018 * Math.sin(t * 0.62 + 1);
    const put = (dx: number, dy: number, ink: number) => p.flat(x + dx - dy * roll * 3, y + dy + dx * roll, ink);
    for (let i = 0; i < 46; i++) if ((i + Math.floor(t * 3)) % 7 < 4) p.dot(x + 18 + i * 1.6, y + 9 + ((i * 7) % 3) + i * 0.05, SEA, 0.02);
    for (let dy = 0; dy < 9; dy++) for (let dx = -24 + dy * 0.9; dx < 23 - dy * 0.6; dx++) put(dx, dy, dy < 2 ? 0 : 4);
    for (const [cx, w, h] of [[-13, 10, 24], [1, 13, 35], [15, 8, 21]] as const) {
      for (let dy = 0; dy < h; dy++) {
        const k = dy / h, half = (w / 2) * (0.72 + 0.4 * k), lean = (1 - k) * 2;
        for (let dx = -half; dx < half; dx++) put(cx + dx + lean, dy - h - 2, dy % 7 === 6 ? 4 : 2);
      }
      for (let dy = -h - 4; dy < 0; dy++) put(cx + 2, dy, 4);
    }
    for (let dx = 0; dx < 7; dx++) for (let dy = 0; dy < 4; dy++) put(-10 + dx, dy - 4, 1), put(-2 + dx, dy - 4, 3);
    p.print(ctx);
  },
};

// ---- the shared actions, on stills --------------------------------------------------------------------------
export interface Still {
  w: number;
  h: number;
  px: Uint32Array;
}
export async function readStill(src: string): Promise<Still> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(img, 0, 0);
  return { w: c.width, h: c.height, px: new Uint32Array(x.getImageData(0, 0, c.width, c.height).data.buffer) };
}
const WHITE = 0xffffffff;
/** Develop: the picture comes out of white paper dot by dot. */
export function develop(ctx: CanvasRenderingContext2D, a: Still, k: number) {
  const im = new ImageData(a.w, a.h), out = new Uint32Array(im.data.buffer);
  for (let y = 0, i = 0; y < a.h; y++)
    for (let x = 0; x < a.w; x++, i++) out[i] = k < 1 && k * 1.5 - noise(x * 0.012, y * 0.012) * 0.5 < TH[(y & 7) * 8 + (x & 7)]! ? WHITE : a.px[i]!;
  ctx.putImageData(im, 0, 0);
}
/** Give way: the next world is printed over this one along a loose dotted edge. `edge` 0..1 from the top. */
export function giveWay(ctx: CanvasRenderingContext2D, a: Still, b: Still, edge: number, t: number) {
  const im = new ImageData(a.w, a.h), out = new Uint32Array(im.data.buffer), band = a.h * 0.22, e = edge * (a.h + band * 2) - band;
  for (let x = 0; x < a.w; x++) {
    const wob = (noise(x * 0.018, t * 0.12) - 0.5) * band * 0.7;
    for (let y = 0; y < a.h; y++) {
      const i = y * a.w + x;
      out[i] = (y - e + wob) / band + 0.5 > TH[(y & 7) * 8 + (x & 7)]! ? b.px[i]! : a.px[i]!;
    }
  }
  ctx.putImageData(im, 0, 0);
}
/** Seventeen masks from nothing to whole: any element can appear or fade in dots of 3px. */
let masks: string[] | null = null;
export function dotMask(k: number): string {
  const level = Math.round(clamp(k) * 16);
  if (level === 16) return '';
  masks ??= Array.from({ length: 17 }, (_, l) => {
    const c = document.createElement('canvas');
    c.width = c.height = 24;
    const x = c.getContext('2d')!;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (bayer(i, j) < l / 16) x.fillRect(i * 3, j * 3, 3, 3);
    return `url(${c.toDataURL()})`;
  });
  return masks[level]!;
}
