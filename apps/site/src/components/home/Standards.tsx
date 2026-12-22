import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';
import { Brand } from '@/components/brand/Brand';
import { Swallow } from '@/components/home/Swallow';
import { preloadPage } from '@/app/routes';
import seasons from '@/generated/skins.json';
import { asset } from '@/lib/assets';
import { WORLDS, worldStill, type WorldName } from '@/lib/worlds';

/** The five ink ramps of the everyday picture, sky to object. */
const INKS = [
  ['#cfe6ff', '#ffffff', '#ffe1ea', '#ffa9c0', '#ff7d9c'],
  ['#ffe27a', '#ffc21a'],
  ['#ffe9ee', '#bdefd9', '#1db48c', '#1677ff', '#0a2aa0'],
  ['#fff4f7', '#ffb9cc', '#5ba8ff', '#1677ff'],
  ['#ffffff', '#ff4326'],
];

function Still({ name, x = 0.5, y = 0.5 }: { name: WorldName; x?: number; y?: number }) {
  return <img src={worldStill(name)} alt="" width={960} height={576} loading="lazy" decoding="async" className="tile-still pix" style={{ '--x': x, '--y': y } as CSSProperties} />;
}

function Tile({ to, title, plate, wide, children }: { to: string; title: string; plate: string; wide?: boolean; children: ReactNode }) {
  return (
    <Link to={to} className="home-tile" data-wide={wide || undefined} style={{ background: plate }} onMouseEnter={() => preloadPage(to)}>
      <span className="home-tile-art" aria-hidden>
        {children}
      </span>
      <span className="home-tile-title display">{title}</span>
    </Link>
  );
}

const poster = (preferred: string) => seasons.find((s) => s.id === preferred) ?? seasons[0];

export function Standards() {
  const main = poster('spring');
  const second = poster('lantern');
  return (
    <section className="home-sheet home-pad" aria-labelledby="standards-title">
      <h2 id="standards-title" className="home-h2">
        标准
      </h2>
      <div className="home-tiles">
        <Tile to="/brand/logo" title="Logo" plate={WORLDS.bridge.plate} wide>
          <Still name="bridge" x={0.5} y={0.55} />
          <span className="white-bar absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3 px-4 py-3 text-fg-primary">
            <Brand size={44} />
          </span>
        </Tile>
        <Tile to="/brand/color" title="品牌色彩" plate={WORLDS.dawn.plate}>
          <span className="flex h-full flex-col">
            {INKS.map((ramp, i) => (
              <span key={i} className="flex flex-1">
                {ramp.map((ink, j) => (
                  <span key={j} className="flex-1" style={{ background: ink }} />
                ))}
              </span>
            ))}
          </span>
        </Tile>
        <Tile to="/brand/typography" title="字体" plate={WORLDS.frame.plate}>
          <span className="display flex h-full items-center justify-center bg-[var(--ink)] text-[clamp(8rem,14vw,13rem)] leading-none text-[#b8f2d6]">海</span>
        </Tile>
        <Tile to="/brand/posters" title="海报" plate={WORLDS.china.plate}>
          {main && <img src={asset(`media/skins/${main.id}.webp`)} alt="" width={1080} height={1920} loading="lazy" className="absolute inset-x-0 top-0 w-full -translate-y-[15%]" />}
        </Tile>
        <Tile to="/brand/wechat" title="公众号" plate={WORLDS.night.plate} wide>
          {second?.wide && <img src={asset(`media/skins/${second.id}-wide.webp`)} alt="" width={1920} height={1080} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[0%_40%]" />}
        </Tile>
        <Tile to="/brand/layout" title="版式" plate={WORLDS.ai.plate}>
          <span className="grid h-full grid-rows-[1fr_auto] bg-[#7343ff] p-[9%]">
            <span className="display text-[clamp(3rem,6vw,5.5rem)] leading-[1.04] text-white">
              一屏
              <br />
              一主角
            </span>
            <span className="h-[22%] min-h-12 rounded-[14px] bg-white" />
          </span>
        </Tile>
        <Tile to="/brand/motion" title="动效" plate={WORLDS.route.plate}>
          <Still name="route" x={0.62} y={0.5} />
          <Swallow className="top-[30%] left-[24%]" />
        </Tile>
        <Tile to="/brand/voice" title="语调与文案" plate={WORLDS.lighthouse.plate}>
          <span className="display flex h-full items-center bg-[#2a49e0] px-[9%] text-[clamp(2.25rem,4.2vw,4rem)] leading-[1.14] text-white">
            短句。
            <br />
            说人话。
          </span>
        </Tile>
      </div>
    </section>
  );
}
