import { useEffect, useState } from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { PageHeader, Section } from '@/components/docs';
import { ButtonAnchor } from '@/components/docs/ButtonLink';
import { formatBytes } from '@/lib/assets';
import { Film } from '@/components/press/Film';
import { LiveWorld } from '@/components/press/LiveWorld';
import { Inks, Print, SkinTabs, Tabs } from '@/components/press/ui';
import { fileUrl, inkOn, kitOf, paletteOf, range, SEASONS, short, skinOf, skinOn, SKINS, TZ, useToday, WORLDS, type SkinInfo } from '@/components/press/data';
import './campaign.css';

/** Months from the first season to the last. */
function months() {
  const [y0, m0] = SEASONS[0]!.window![0].split('-').map(Number) as [number, number];
  const [y1, m1] = SEASONS.at(-1)!.window![1].split('-').map(Number) as [number, number];
  const out: { key: string; year: number; month: number; days: string[] }[] = [];
  for (let y = y0, m = m0; y < y1 || (y === y1 && m <= m1); m === 12 ? ((m = 1), y++) : m++) {
    const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
    out.push({ key: `${y}-${m}`, year: y, month: m, days: Array.from({ length: n }, (_, i) => `${y}-${String(m).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`) });
  }
  return out;
}

function Calendar({ today }: { today: string | null }) {
  const base = paletteOf('base').main;
  return (
    <div>
      <div className="cal" role="img" aria-label={SEASONS.map((s) => `${s.zh} ${range(s)}`).join('；')}>
        {months().map((m, i) => (
          <div key={m.key} className="cal-row">
            <span className="cal-month display">
              {m.month} 月{(i === 0 || m.month === 1) && <small>{m.year}</small>}
            </span>
            <div className="cal-days">
              {m.days.map((d) => {
                const s = skinOn(d), seasonal = s.id !== 'base';
                return (
                  <i
                    key={d}
                    title={`${short(d)} ${s.zh}`}
                    data-today={d === today || undefined}
                    data-day={d === s.day || undefined}
                    data-season={seasonal || undefined}
                    style={{ '--c': seasonal ? paletteOf(s.id).main[0] : undefined, '--d': seasonal ? paletteOf(s.id).main[1] : base[0] } as React.CSSProperties}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <ol className="cal-list">
        {[...SEASONS, skinOf('base')].map((s) => {
          const now = today && skinOn(today).id === s.id;
          return (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={now ? 'date' : undefined}>
                <b style={{ background: s.window ? paletteOf(s.id).main[0] : 'var(--hover)' }} />
                <span className="font-semibold">{s.zh}</span>
                <span className="tnum">{range(s)}</span>
                {s.day && <span className="cal-note tnum">正日 {short(s.day)}</span>}
                {now && <span className="cal-now">今天</span>}
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Stage({ today }: { today: string | null }) {
  const [skin, setSkin] = useState('xmas');
  const [shot, setShot] = useState('dawn');
  useEffect(() => {
    if (today) setSkin(SKINS.some((s) => s.id === skinOn(today).id) ? skinOn(today).id : 'base');
  }, [today]);
  const world = WORLDS.find((w) => w.shot === shot)!;
  return (
    <>
      <SkinTabs value={skin} onChange={setSkin} className="mb-4" />
      <LiveWorld skin={skin} shot={shot} title={shot === 'dawn' || shot === 'night'} label={`${skinOf(skin).zh}皮肤，${world.name}`} />
      <Tabs label="画面" value={shot} onChange={setShot} items={WORLDS.map((w) => ({ value: w.shot, name: w.name }))} className="mt-4" />
    </>
  );
}

function Downloads({ skin }: { skin: SkinInfo }) {
  const { zip, films } = kitOf(skin.id);
  const items = [
    zip && { ...zip, name: '整包', note: 'ZIP' },
    films['film-tall'] && { ...films['film-tall'], name: '竖版短片', note: 'MP4' },
    films['film-wide'] && { ...films['film-wide'], name: '横版短片', note: 'MP4' },
  ].filter((x) => !!x);
  if (!items.length) return null;
  return (
    <div className="mt-6 flex flex-wrap gap-2.5">
      {items.map((f, i) => (
        <ButtonAnchor key={f.href} href={fileUrl(f)} download={f.href.split('/').pop()!.replace('film-', `tp-${skin.id}-`)} variant={i ? 'outline' : 'primary'}>
          <ArrowDownToLine aria-hidden />
          {f.name}
          <span className="text-[13px] font-medium opacity-80 tnum">
            {f.note} {formatBytes(f.bytes)}
          </span>
        </ButtonAnchor>
      ))}
    </div>
  );
}

function SkinBlock({ skin }: { skin: SkinInfo }) {
  const kit = kitOf(skin.id), palette = paletteOf(skin.id);
  const small = ['xhs', 'square'].filter((f) => kit.files[f]);
  const printed = kit.files.wide || small.length > 0;
  return (
    <Section id={skin.id} title={skin.zh} en={skin.en}>
      <LiveWorld skin={skin.id} title />
      <dl className="facts">
        <div className="facts-verb" style={{ background: palette.main[0], color: inkOn(palette.main[0]!) }}>
          <dt>动法</dt>
          <dd className="display">{skin.verb}</dd>
        </div>
        <div>
          <dt>标语</dt>
          <dd className="facts-say display">{skin.slogan.join('，')}</dd>
        </div>
        <div>
          <dt>日期</dt>
          <dd className="tnum">
            {range(skin)}
            {skin.day && <span className="block text-fg-secondary">正日 {short(skin.day)}{skin.note ? `，${skin.note}` : ''}</span>}
          </dd>
        </div>
        {skin.scene && (
          <div className="facts-wide">
            <dt>画面</dt>
            <dd>{skin.scene}</dd>
          </div>
        )}
      </dl>
      <Inks colors={palette.main} className="mt-5" />
      {(printed || kit.films['film-tall']) && (
        <div className="kit" data-film={kit.films['film-tall'] || kit.files.story ? '' : undefined}>
          {kit.films['film-tall'] ? <Film skin={skin.id} /> : <Print skin={skin.id} format="story" />}
          <div className="kit-side">
            <Print skin={skin.id} format="wide" />
            {small.length > 0 && (
              <div className="kit-row">
                {small.map((f) => (
                  <div key={f} style={{ flex: `${f === 'square' ? 1 : 0.748} 1 0` }}>
                    <Print skin={skin.id} format={f} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      <Downloads skin={skin} />
    </Section>
  );
}

const STEPS: { title: string; body: string; code?: string }[] = [
  { title: '写皮肤文件', body: '在官网仓库照 xmas.js 写一份：配墨、镜头、主物件、动法。', code: 'components/press/skins/<id>.js' },
  { title: '登记日期和标语', body: '官网日程表和本仓库的清单各加一条。', code: 'packages/press/skins.json' },
  { title: '写文案', body: '海报：标题两行，信息条一句，说明两行。公众号：标题、摘要、三段正文。', code: 'packages/campaign/copy/<id>.json\npackages/campaign/wechat/articles.json' },
  { title: '出图', body: '海报、公众号图、短片一次出齐。', code: 'python3 packages/campaign/render.py <id>\npython3 packages/campaign/render.py <id> --films' },
  { title: '同步到这里', body: '本页、海报、公众号、动效四页一起出现新皮肤。', code: 'node packages/press/sync.mjs <官网目录>\npython3 packages/press/stills.py <官网目录> <id>\npnpm --filter @tpvpn/site build' },
];

export default function SkinsPage() {
  const today = useToday();
  const now = today ? skinOn(today) : null;
  const ready = [...SEASONS.filter((s) => SKINS.includes(s)), ...SKINS.filter((s) => !s.window)];
  return (
    <>
      <PageHeader title="节日皮肤库" en="Skins" description="六个节日，一套常设。换一次皮肤，首页、海报、公众号、短片一起换。" />
      <Section id="stage" title={now ? `今天穿${now.zh}` : '今天穿哪套'}>
        <Stage today={today} />
      </Section>
      <Section id="calendar" title="日程" description={`按${TZ === 'Asia/Hong_Kong' ? '香港时间' : TZ}换装，首尾两天都算在内。`}>
        <Calendar today={today} />
      </Section>
      {ready.map((s) => (
        <SkinBlock key={s.id} skin={s} />
      ))}
      <Section id="switch" title="切换">
        <div className="two">
          <div>
            <h3 className="cap-title">按日程自动换</h3>
            <p className="cap">官网照上面的日程自己换。一个节日过完，第二天就换下一个。</p>
          </div>
          <div>
            <h3 className="cap-title">手动指定</h3>
            <p className="cap">也可以一直穿同一套，不看日程。换皮肤不用重新构建官网。</p>
          </div>
        </div>
      </Section>
      <Section id="add" title="加一套新皮肤">
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.title}>
              <h3 className="cap-title">{s.title}</h3>
              <p className="cap">{s.body}</p>
              {s.code && <pre className="steps-code">{s.code}</pre>}
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}
