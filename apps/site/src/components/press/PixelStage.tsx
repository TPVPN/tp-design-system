import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { mediaUrl } from './source';

/** The swallow, six frames of 48 × 40. Loaded once. */
let bird: Promise<HTMLImageElement | null> | null = null;
export const loadBird = () =>
  (bird ??= new Promise((done) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = mediaUrl('swallow.png') ?? '';
  }));

export interface PixelStageProps {
  width: number;
  height: number;
  /** Called with a drawing function's context; `t` in seconds. Returns nothing; draws the whole canvas. */
  draw: (ctx: CanvasRenderingContext2D, t: number) => void;
  /** Time shown when motion is reduced */
  rest?: number;
  label: string;
  className?: string;
  fps?: number;
}
/** A small canvas that is drawn only while on screen, and once when motion is reduced. */
export function PixelStage({ width, height, draw, rest = 2, label, className, fps = 24 }: PixelStageProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const run = useRef(draw);
  run.current = draw;
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOn(e!.isIntersecting), { rootMargin: '80px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx || !on) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = 0;
    const from = performance.now() - rest * 1000;
    if (calm) {
      // Pictures may still be loading: draw now and a few times more.
      run.current(ctx, rest);
      const once = setInterval(() => run.current(ctx, rest), 300);
      const end = setTimeout(() => clearInterval(once), 2400);
      return () => (clearInterval(once), clearTimeout(end));
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 1000 / fps - 2) return;
      last = now;
      run.current(ctx, (now - from) / 1000);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, rest, fps]);
  return <canvas ref={ref} width={width} height={height} role="img" aria-label={label} className={cn('px block w-full', className)} style={{ aspectRatio: `${width}/${height}` }} />;
}
