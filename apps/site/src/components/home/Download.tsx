import { ArrowDownToLine, ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/docs';
import { asset, downloadUrl, formatBytes, PACKS } from '@/lib/assets';
import { worldStill } from '@/lib/worlds';
import { packBytes } from '@/pages/brand/_parts/brandData';

const FILES: { title: string; href: string; info: string }[] = [
  { title: '品牌全包', href: downloadUrl(PACKS.all), info: `ZIP ${formatBytes(packBytes(PACKS.all) ?? 0)}` },
  { title: 'Logo', href: downloadUrl(PACKS.logo), info: `SVG PNG ${formatBytes(packBytes(PACKS.logo) ?? 0)}` },
  { title: 'App Icon', href: downloadUrl(PACKS.appIcons), info: `ZIP ${formatBytes(packBytes(PACKS.appIcons) ?? 0)}` },
  { title: 'AI 设计标准', href: asset('reference/ai-design-standard.json'), info: 'JSON' },
];

export function Download() {
  return (
    <section className="home-final" aria-labelledby="download-title">
      <picture>
        <source media="(max-width: 640px)" srcSet={worldStill('night', true)} />
        <img src={worldStill('night')} alt="" width={1920} height={1152} loading="lazy" className="home-still pix" />
      </picture>
      <div className="white-bar home-files">
        <h2 id="download-title">素材下载</h2>
        <ul>
          {FILES.map((f) => (
            <li key={f.title}>
              <a href={f.href} download>
                <span className="display">{f.title}</span>
                <span className="text-[15px] text-fg-secondary tnum">{f.info}</span>
                <ArrowDownToLine className="size-6" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <ButtonLink to="/downloads" size="lg">
          下载中心
          <ArrowRight aria-hidden />
        </ButtonLink>
      </div>
    </section>
  );
}
