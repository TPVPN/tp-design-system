import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/cn';
import { hasSkin } from './source';
import { paletteOf, skinOf, stillOf } from './data';
import { canPlay, homeTitle, leavePlace, onFreePlace, Player, takePlace } from './live';
import './press.css';

export interface LiveWorldProps {
  skin: string;
  /** A world of the home page: dawn, network, current, ink, china, ai, game, bridge, night */
  shot?: string;
  /** Upright picture (phone); otherwise wide */
  tall?: boolean;
  /** Prints the slogan into the picture; an array sets other words */
  title?: boolean | string[];
  /** Plays the eight-second film */
  film?: boolean;
  /** Camera progress over time, 0..1 */
  travel?: (t: number) => number;
  onTime?: (t: number) => void;
  /** What the picture shows, for screen readers */
  label?: string;
  className?: string;
  children?: ReactNode;
}
type State = 'still' | 'loading' | 'live';

/**
 * A printed world, running while it is on screen. At most two run at a time (one on phones); the others show their
 * still and start when pressed. Without WebGL, with reduced motion or on a slow machine the still stays.
 */
export function LiveWorld({ skin, shot = 'dawn', tall = false, title = false, film = false, travel, onTime, label, className, children }: LiveWorldProps) {
  const box = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<Player | null>(null);
  const place = useRef<{ release: () => void; forced: boolean }>({ release: () => {}, forced: false });
  const [state, setState] = useState<State>('still');
  const [paused, setPaused] = useState(false);
  const [able, setAble] = useState(false);
  const seen = useRef(false);
  const info = skinOf(skin), palette = paletteOf(skin);
  const rows = title === true ? info.slogan : title || null;
  const words = rows?.join('\n') ?? '';
  const live = useRef({ travel, onTime });
  live.current = { travel, onTime };

  const stop = useCallback(() => {
    player.current?.stop();
    player.current = null;
    place.current.forced = false;
    leavePlace(place.current);
    setState('still');
  }, []);
  const start = useCallback(
    (forced = false) => {
      if (player.current || !host.current || !canPlay() || !hasSkin(skin)) return;
      place.current.forced = forced;
      place.current.release = stop;
      if (!takePlace(place.current)) return;
      setState('loading');
      setPaused(false);
      player.current = new Player({
        host: host.current,
        skin,
        shot,
        title: words ? words.split('\n') : null,
        film,
        travel: (t) => live.current.travel?.(t) ?? 0,
        onTime: (t) => live.current.onTime?.(t),
        onFirst: () => setState('live'),
        onFail: () => {
          setAble(false);
          stop();
        },
      });
    },
    // The world and the words change on the running player below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [skin, film, stop],
  );

  useEffect(() => {
    setAble(canPlay());
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const io = new IntersectionObserver(
      ([e]) => {
        seen.current = e!.isIntersecting;
        if (e!.isIntersecting && !calm.matches) start();
        if (!e!.isIntersecting) stop();
      },
      { threshold: 0.2 },
    );
    io.observe(box.current!);
    const free = onFreePlace(() => {
      setAble(canPlay());
      if (seen.current && !calm.matches) start();
    });
    return () => {
      free();
      io.disconnect();
      stop();
    };
  }, [start, stop]);
  useEffect(() => {
    const p = player.current;
    if (!p) return;
    // The new still stands in until the new world is built.
    setState((s) => (s === 'live' ? 'loading' : s));
    void p.show(shot).then(() => player.current === p && setState((s) => (s === 'loading' && p.ready ? 'live' : s)));
  }, [shot]);
  useEffect(() => player.current?.setTitle(words ? words.split('\n') : null), [words]);

  const T = homeTitle(tall);
  const picture = stillOf(skin, shot, tall);
  const sky = shot === 'current' || shot === 'ink' ? palette[shot] : palette.dawn.sky;
  return (
    <div
      ref={box}
      data-state={state}
      data-film={film || undefined}
      className={cn('lw', tall ? 'lw-tall' : 'lw-wide', className)}
      style={{ '--lw-type': palette[shot === 'night' ? 'night' : 'dawn'].type, '--lw-size': T.size, '--lw-y': T.y, background: `linear-gradient(${sky.at(-3)}, ${sky.at(-1)})` } as CSSProperties}
      role="img"
      aria-label={label ?? `${info.zh}：${rows?.join('，') ?? info.slogan.join('，')}`}
    >
      {picture && <img src={picture} alt="" className="lw-still" loading="lazy" decoding="async" />}
      {rows && (
        <p className="lw-title display" aria-hidden>
          {rows.map((r) => (
            <span key={r}>{r}</span>
          ))}
        </p>
      )}
      <div ref={host} className="lw-host" />
      {children}
      {able && state !== 'loading' && hasSkin(skin) && (
        <button
          type="button"
          className="lw-play"
          aria-label={state === 'live' && !paused ? '暂停' : '播放'}
          onClick={() => {
            if (state === 'still') return start(true);
            if (!player.current) return;
            player.current.playing = paused;
            setPaused(!paused);
          }}
        >
          {state === 'live' && !paused ? <Pause aria-hidden /> : <Play aria-hidden />}
        </button>
      )}
    </div>
  );
}
