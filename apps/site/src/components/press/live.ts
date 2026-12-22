/** Plays one world of one skin on a canvas. The page side (stills, buttons) is LiveWorld.tsx. */
import { FILMS, FORMATS, loadEngine, loadShots, loadSkin, mediaUrl, type Press, type PressEnv, type PressFormat, type PressFrame, type PressShot, type PressSkin } from './source';

export const FILM_SECONDS = 8;
const HOLD = 1.6;
const HOME: Pick<PressFormat, 'title'>[] = [
  { title: { size: 0.142, y: 0.34, lines: 2, align: 'left', x: 0.05 } }, // wide
  { title: { size: 0.38, y: 0.29, lines: 2 } }, // upright
];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (k: number) => clamp(k) ** 2 * (3 - 2 * clamp(k));

/** Where the title of a world stands: also used for the HTML title over the still. */
export const homeTitle = (tall: boolean) => HOME[tall ? 1 : 0]!.title!;

export interface PlayerOptions {
  host: HTMLElement;
  skin: string;
  shot: string;
  /** Rows of the title, or null for a picture without one */
  title: string[] | null;
  /** Plays the eight-second film instead of the running world */
  film: boolean;
  /** Camera progress 0..1 at a time; the world stands still without it */
  travel?: (t: number) => number;
  onFirst: () => void;
  onFail: () => void;
  onTime?: (t: number) => void;
}

/** Software rendering is refused in production; ?software=1 lets the check through. */
const patient = () => new URLSearchParams(location.search).has('software');

export class Player {
  playing = true;
  private press: Press | null = null;
  private skin: PressSkin | null = null;
  private shots: Record<string, PressShot> = {};
  private partsOf: (names: string[]) => string[] = () => ['land'];
  private canvas = document.createElement('canvas');
  private overlay = document.createElement('canvas');
  private sprite = new Image();
  private raf = 0;
  private last = 0;
  private t = 2;
  private dead = false;
  private drawn = 0;
  private slow = 0;
  private wait = 0;
  private env: PressEnv = { tall: false, side: false, still: false, format: 'home', vw: 1, vh: 1, mouse: { x: 0, y: 0 } };
  private aim = { x: 0, y: 0 };
  private format: Partial<PressFormat> = {};
  private ro: ResizeObserver;

  constructor(private o: PlayerOptions) {
    this.canvas.setAttribute('aria-hidden', 'true');
    this.overlay.setAttribute('aria-hidden', 'true');
    this.ro = new ResizeObserver(() => this.layout());
    if (o.film) this.t = 0;
    void this.start();
  }

  private async start() {
    try {
      const [Engine, shots, skin] = await Promise.all([loadEngine(), loadShots(), loadSkin(this.o.skin)]);
      if (this.dead) return;
      this.skin = skin;
      this.shots = { ...shots.SHOTS, ...skin?.shots };
      this.partsOf = shots.partsOf;
      this.press = new Engine(this.canvas, { earth: mediaUrl('earth.webp')!, skin });
      this.canvas.addEventListener('webglcontextlost', this.fail);
      await this.press.prepare(this.partsOf([this.o.shot]));
      const family = getComputedStyle(this.o.host).getPropertyValue('--font-heading') || 'sans-serif';
      if (this.o.title) await document.fonts.load(`40px ${family}`, this.o.title.join('')).catch(() => null);
      if (this.o.film) {
        this.sprite.src = mediaUrl(skin?.bird ?? 'swallow.png')!;
        await this.sprite.decode().catch(() => null);
      }
      if (this.dead) return;
      this.o.host.replaceChildren(this.canvas, this.overlay);
      this.layout();
      this.ro.observe(this.o.host);
      this.o.host.addEventListener('pointermove', this.point);
      this.raf = requestAnimationFrame(this.tick);
    } catch {
      this.fail();
    }
  }
  private fail = () => {
    if (this.dead) return;
    gaveUp = true;
    this.stop();
    this.o.onFail();
  };
  private point = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = this.o.host.getBoundingClientRect();
    this.aim = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
  };

  /** Another world of the same skin: no new context. */
  async show(shot: string) {
    if (!this.press) return void (this.o.shot = shot);
    await this.press.prepare(this.partsOf([shot]));
    this.o.shot = shot;
    if (!this.dead && this.drawn) this.draw();
  }
  get ready() {
    return this.drawn > 0;
  }
  setTitle(title: string[] | null) {
    this.o.title = title;
    this.layout();
  }
  seek(t: number) {
    this.t = t;
    if (!this.playing) this.draw();
  }

  private layout() {
    const { clientWidth: w, clientHeight: h } = this.o.host;
    if (!w || !h || !this.press) return;
    const tall = w / h < 1;
    if (this.o.film) {
      const name = tall ? 'film-tall' : 'film-wide', film = FILMS[name]!;
      this.format = { ...FORMATS[film.like], ...this.skin?.formats?.[film.like], ...this.skin?.formats?.[name] };
      this.env = { ...this.env, tall, side: !!this.format.side, format: name, vw: w, vh: h };
      // The same number of dots across as the printed film
      this.press.dot = Math.max(1.5, (film.dot * w) / film.w);
    } else {
      this.format = HOME[tall ? 1 : 0]!;
      this.press.dot = Math.max(2, w / 480);
      this.env = { ...this.env, tall, side: false, format: 'home', vw: w, vh: h };
    }
    this.press.resize(w, h);
    const T = this.format.title, rows = this.o.title;
    if (T && rows) {
      const family = getComputedStyle(this.o.host).getPropertyValue('--font-heading') || 'sans-serif';
      const lines = T.lines === 1 ? [rows.join('，')] : rows;
      this.press.text('h', (x, W, H) => {
        let size = T.size * W;
        const set = () => (x.font = `${size}px ${family}`);
        set();
        const widest = Math.max(...lines.map((l) => x.measureText(l).width)), room = W * (1 - 2 * (T.x ?? 0.045));
        if (widest > room) {
          size *= room / widest;
          set();
        }
        x.textAlign = T.align ?? 'center';
        x.textBaseline = 'alphabetic';
        const lead = size * 1.08, top = H * T.y - (lines.length * lead) / 2;
        lines.forEach((l, i) => x.fillText(l, T.align === 'left' ? W * (T.x ?? 0) : W / 2, top + lead * i + size * 0.9));
      });
    }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.overlay.width = w * dpr;
    this.overlay.height = h * dpr;
    if (this.drawn) this.draw();
  }

  private tick = (now: number) => {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.tick);
    const gap = now - this.last;
    if (gap < 1000 / 32) return;
    this.last = now;
    if (!this.playing && this.drawn) return;
    this.t += Math.min(gap, 60) / 1000;
    if (this.o.film && this.t > FILM_SECONDS + HOLD) this.t = 0;
    const m = this.env.mouse;
    m.x += (this.aim.x - m.x) * 0.08;
    m.y += (this.aim.y - m.y) * 0.08;
    this.draw();
    // A machine that cannot keep up goes back to the still.
    if (++this.drawn > 6 && !patient()) {
      this.slow += gap;
      if (++this.wait === 24) {
        if (this.slow / 24 > 160) return this.fail();
        if (this.slow / 24 > 60 && !this.press!.low) {
          this.press!.low = true;
          this.layout();
        }
        this.slow = this.wait = 0;
      }
    }
  };

  private draw() {
    const P = this.press, shot = this.shots[this.o.shot];
    if (!P || !shot) return;
    const { env, format: F } = this, h = env.vh;
    let f: PressFrame = { shot: this.o.shot, p: this.o.travel?.(this.t) ?? 0, t: this.t, dev: 1, title: { show: 1, y: 0 }, bird: null };
    if (this.o.film) {
      const T = FILM_SECONDS, t = Math.min(this.t, T);
      const base: PressFrame = {
        shot: 'dawn', p: ease(t / T) * 0.22, t: t + 1, dev: clamp(t / 1.3),
        title: { show: ease((t - 0.9) / 1.4), y: (1 - ease((t - 0.7) / 1.8)) * 0.02 },
        bird: [-0.12 + 1.3 * ((t - 1.6) / (T - 1.6)), 0.55 - 0.05 * Math.sin(t * 1.3) - 0.04 * (t / T), t * 9, 1],
      };
      f = { ...base, ...this.skin?.film?.(t, T, env, base) };
      this.o.onTime?.(t);
    }
    const v = (this.shots[f.shot!] ?? shot)(f.p!, f.t!, env);
    if (F.tilt && v.look) v.look[1]! += F.tilt * (v.tilt ?? 1);
    if (F.near != null) v.near = F.near;
    if (F.air != null) v.air = F.air;
    if (v.scene === 'globe') this.turnGlobe(this.t);
    if (F.title && this.o.title) v.type = { slot: 'h', cy: 0.5, s: 1, y: (f.title?.y ?? 0) * h, show: f.title?.show ?? 1 };
    P.render(v, null, 1e5, f.t!, f.dev);
    this.bird(f.bird);
    if (this.drawn === 0) {
      this.drawn = 1;
      this.o.onFirst();
    }
  }
  private turnGlobe(t: number) {
    const P = this.press as unknown as { gcam: { position: { set(x: number, y: number, z: number): void }; aspect: number; lookAt(x: number, y: number, z: number): void }; world: { position: { set(x: number, y: number, z: number): void }; rotation: { set(x: number, y: number, z: number): void } } };
    const { tall } = this.env, z = tall ? 6.4 : 4.25, half = Math.tan((15 * Math.PI) / 180) * z;
    P.gcam.position.set(0, 0, z);
    P.gcam.lookAt(0, 0, 0);
    P.world.rotation.set(0.42, -2.2 - t * 0.09, 0);
    P.world.position.set(tall ? 0 : half * P.gcam.aspect * 0.43, tall ? half * 0.36 : 0, 0);
  }
  private bird(at?: number[] | null) {
    const c = this.overlay.getContext('2d');
    if (!c) return;
    c.clearRect(0, 0, this.overlay.width, this.overlay.height);
    if (!at || !this.sprite.naturalWidth) return;
    const [x, y, frame, face] = at as [number, number, number, number], W = this.overlay.width, H = this.overlay.height;
    const k = Math.max(1, Math.round((W < H ? W : H * 0.82) / 48 / 6.2));
    c.imageSmoothingEnabled = false;
    c.save();
    c.translate(Math.round((x * W) / k) * k, Math.round((y * H) / k) * k);
    c.scale(face ?? 1, 1);
    c.drawImage(this.sprite, (Math.floor(frame) % 6) * 48, 0, 48, 40, -24 * k, -20 * k, 48 * k, 40 * k);
    c.restore();
  }

  stop() {
    if (this.dead) return;
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.o.host.removeEventListener('pointermove', this.point);
    this.canvas.removeEventListener('webglcontextlost', this.fail);
    try {
      this.press?.dispose();
    } catch {
      /* a context that is already gone */
    }
    this.canvas.remove();
    this.overlay.remove();
  }
}

// ---- how many run at once ------------------------------------------------------------------------------------
interface Holder {
  release: () => void;
  forced: boolean;
}
const holders: Holder[] = [];
const limit = () => (matchMedia('(max-width: 900px)').matches ? 1 : 2);
/** Takes a place among the running pictures. A pressed button takes the oldest place when all are taken. */
export function takePlace(h: Holder): boolean {
  if (holders.includes(h)) return true;
  if (holders.length >= limit()) {
    if (!h.forced) return false;
    const oldest = holders.shift()!;
    oldest.release();
  }
  holders.push(h);
  return true;
}
const waiting = new Set<() => void>();
export function leavePlace(h: Holder) {
  const i = holders.indexOf(h);
  if (i >= 0) holders.splice(i, 1);
  // Someone on screen may start now.
  setTimeout(() => waiting.forEach((f) => f()), 0);
}
export const onFreePlace = (f: () => void) => {
  waiting.add(f);
  return () => void waiting.delete(f);
};
/** Once a picture could not run here, no other one is tried: every still stays. */
let gaveUp = false;
export const canPlay = () => !gaveUp && typeof WebGL2RenderingContext !== 'undefined';
