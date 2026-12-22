import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/docs';
import { Swallow } from '@/components/home/Swallow';
import { worldStill } from '@/lib/worlds';

export default function NotFound() {
  return (
    <section className="home-hero !bg-[#2a49e0]" aria-labelledby="lost-title">
      <picture>
        <source media="(max-width: 640px)" srcSet={worldStill('lighthouse', true)} />
        <img src={worldStill('lighthouse')} alt="" width={1920} height={1152} className="home-still pix" />
      </picture>
      <Swallow className="home-hero-bird" />
      <div className="home-bar white-bar">
        <div>
          <h1 id="lost-title" className="text-[clamp(2.5rem,6vw,5rem)]">
            页面不存在
          </h1>
          <p className="mt-2">地址可能改过。从首页或网站地图找。</p>
        </div>
        <div className="flex shrink-0 gap-2.5">
          <ButtonLink to="/">
            回首页
            <ArrowRight aria-hidden />
          </ButtonLink>
          <ButtonLink to="/sitemap" variant="outline">
            网站地图
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
