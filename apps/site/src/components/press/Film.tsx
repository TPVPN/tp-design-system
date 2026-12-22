import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/cn';
import { fileUrl, kitOf, skinOf } from './data';
import './press.css';

export interface FilmProps {
  skin: string;
  wide?: boolean;
  /** The element, for a timeline that follows it */
  onVideo?: (v: HTMLVideoElement | null) => void;
  className?: string;
}
/** The eight-second film of a skin. Nothing is fetched before it is played; it stops when it leaves the screen. */
export function Film({ skin, wide = false, onVideo, className }: FilmProps) {
  const kit = kitOf(skin), film = kit.films[wide ? 'film-wide' : 'film-tall'], poster = kit.files[wide ? 'wide' : 'story'];
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    onVideo?.(v);
    const io = new IntersectionObserver(([e]) => !e!.isIntersecting && v.pause());
    io.observe(v);
    return () => (io.disconnect(), onVideo?.(null));
  }, [skin, wide, onVideo]);
  if (!film) return null;
  return (
    <div className={cn('film', className)} style={{ aspectRatio: `${film.w}/${film.h}` }}>
      <video
        key={film.href}
        ref={ref}
        src={fileUrl(film)}
        poster={poster && fileUrl(poster)}
        width={film.w}
        height={film.h}
        muted
        loop
        playsInline
        preload="none"
        aria-label={`${skinOf(skin).zh}短片，8 秒，无声`}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" className="lw-play" data-idle={!playing || undefined} aria-label={playing ? '暂停' : '播放短片'} onClick={() => (playing ? ref.current?.pause() : void ref.current?.play())}>
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
      </button>
    </div>
  );
}
