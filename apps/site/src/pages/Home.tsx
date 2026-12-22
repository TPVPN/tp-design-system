import { Download } from '@/components/home/Download';
import { Hero } from '@/components/home/Hero';
import { Interfaces } from '@/components/home/Interfaces';
import { Pictures } from '@/components/home/Pictures';
import { Seasons } from '@/components/home/Seasons';
import { Standards } from '@/components/home/Standards';

/** `/` — slogan, what TP is, the seasons, the standards, the interface kit, downloads. */
export default function HomePage() {
  return (
    <div className="home">
      <Hero />
      <section className="home-sheet home-say" data-edge="up">
        <h2>
          <span>人在海外，</span>
          <span>用 TP。</span>
        </h2>
        <p>回国追剧、打游戏、用 AI、做生意。</p>
        <p lang="en">Oceans away, still connected.</p>
      </section>
      <Seasons />
      <Standards />
      <Pictures />
      <Interfaces />
      <Download />
    </div>
  );
}
