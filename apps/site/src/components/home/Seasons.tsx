import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { ButtonLink } from '@/components/docs';
import seasons from '@/generated/skins.json';
import { asset } from '@/lib/assets';

/** Every season whose poster has been rendered (scripts/build-media.mjs), side by side. */
export function Seasons() {
  if (seasons.length === 0) return null;
  return (
    <section className="home-sheet home-seasons" aria-labelledby="seasons-title">
      <div className="home-row">
        <h2 id="seasons-title" className="home-h2">
          节日皮肤
        </h2>
        <ButtonLink to="/brand/skins" size="lg">
          全部皮肤
          <ArrowRight aria-hidden />
        </ButtonLink>
      </div>
      <ul className="home-shelf" tabIndex={0} aria-label="节日海报">
        {seasons.map((s) => (
          <li key={s.id}>
            <Link to="/brand/skins" aria-label={`${s.title.join('，')}${s.date ? `（${s.date}）` : ''}`}>
              <img src={asset(`media/skins/${s.id}.webp`)} alt="" width={1080} height={1920} loading="lazy" decoding="async" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
