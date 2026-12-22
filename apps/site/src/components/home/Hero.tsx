import { ArrowDownToLine, ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/docs';
import { Swallow } from '@/components/home/Swallow';
import { worldStill } from '@/lib/worlds';

/** The window opens on the everyday picture of tpvpn.com with the slogan printed on its sky. */
export function Hero() {
  return (
    <section className="home-hero" aria-labelledby="hero-title">
      <picture>
        <source media="(max-width: 640px)" srcSet={worldStill('dawn', true)} />
        <img src={worldStill('dawn')} alt="" width={1920} height={1152} fetchPriority="high" className="home-still pix" />
      </picture>
      <h1 id="hero-title" className="home-title">
        <span>隔山海</span>
        <span className="sr-only">，</span>
        <span>不隔网</span>
      </h1>
      <Swallow className="home-hero-bird" />
      <div className="home-bar white-bar">
        <p>TP 加速器品牌标准 2.0。Logo、色彩、字体、皮肤、海报与动效。</p>
        <div className="flex shrink-0 gap-2.5">
          <ButtonLink to="/brand/skins">
            节日皮肤
            <ArrowRight aria-hidden />
          </ButtonLink>
          <ButtonLink to="/downloads" variant="outline">
            <ArrowDownToLine aria-hidden />
            下载
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
