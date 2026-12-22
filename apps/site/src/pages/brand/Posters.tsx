import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { DocTable, DoDont, PageHeader, Section, SubSection } from '@/components/docs';
import { ButtonAnchor } from '@/components/docs/ButtonLink';
import { formatBytes } from '@/lib/assets';
import { MiniPoster, QrCode } from '@/components/press/MiniPoster';
import { planOf, type Box } from '@/components/press/geometry';
import { FORMATS } from '@/components/press/source';
import { Print, SkinTabs, Tabs } from '@/components/press/ui';
import { contrast, FORMAT_NAMES, fileUrl, kitOf, paletteOf, printedIn, skinOf, skinOn, SKINS, useToday, wordsOf } from '@/components/press/data';
import './campaign.css';

/** Where each size is used. A format without a line here still appears. */
const USE: Record<string, string> = {
  story: '朋友圈、短视频封面、手机全屏',
  xhs: '小红书首图',
  square: 'Instagram、微博、群发图',
  wide: '网页横幅、演示封面、视频封面',
  print: '传单、桌牌、展位海报',
  'wechat-cover': '公众号头条封面',
  'wechat-thumb': '公众号次条封面',
  'wechat-card': '转发朋友圈的长图',
  'wechat-follow': '文章末尾',
  'wechat-divider': '文章段落之间',
};
const ratio = (w: number, h: number) => {
  const r = w / h;
  const near = ([[9, 16], [3, 4], [1, 1], [16, 9], [2.35, 1], [2.25, 1], [6.75, 1]] as const).find(([a, b]) => Math.abs(a / b - r) < 0.012);
  return near ? `${near[0]}:${near[1]}` : r < 1 ? `1:${(1 / r).toFixed(2)}` : `${r.toFixed(2)}:1`;
};
const pct = (n: number) => `${(n * 100).toFixed(1).replace(/\.0$/, '')}%`;

/** Every printed picture of a skin, in rows of one height. */
function Wall({ skin }: { skin: string }) {
  const rows = [
    ['story', 'xhs', 'wechat-card', 'print'],
    ['wide', 'square'],
    ['wechat-cover', 'wechat-thumb'],
    ['wechat-follow', 'wechat-divider'],
  ];
  const rest = FORMAT_NAMES.filter((f) => !rows.flat().includes(f));
  return (
    <div className="wall">
      {[...rows, ...(rest.length ? [rest] : [])].map((row) => {
        const have = row.filter((f) => kitOf(skin).files[f]);
        if (!have.length) return null;
        const stacked = row[0] === 'wechat-follow';
        return (
          <div key={row[0]} className="wall-row" data-stack={stacked || undefined}>
            {have.map((f) => {
              const F = FORMATS[f]!;
              return (
                <figure key={f} style={{ '--r': F.w / F.h } as CSSProperties}>
                  <a href={fileUrl(kitOf(skin).files[f]!)} target="_blank" rel="noreferrer" aria-label={`打开${F.name}原图`}>
                    <Print skin={skin} format={f} />
                  </a>
                  <figcaption>
                    {F.name}
                    <span className="tnum">
                      {F.w}×{F.h}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

const LAYERS = [
  { value: 'safe', name: '安全区' },
  { value: 'tiles', name: '标识与日期' },
  { value: 'title', name: '标题' },
  { value: 'hero', name: '主角' },
  { value: 'bar', name: '信息条' },
] as const;
type Layer = (typeof LAYERS)[number]['value'];

function Zone({ box, plan, name, kind, note }: { box?: Box; plan: { f: { w: number; h: number } }; name: string; kind: string; note?: string }) {
  if (!box || box.w <= 0 || box.h <= 0) return null;
  const { w, h } = plan.f;
  return (
    <div className="zone" data-kind={kind} style={{ left: pct(box.x / w), top: pct(box.y / h), width: pct(box.w / w), height: pct(box.h / h) }}>
      <span>
        {name}
        {note && <small className="tnum">{note}</small>}
      </span>
    </div>
  );
}

function GridView({ skin, onSkin }: { skin: string; onSkin: (id: string) => void }) {
  const [format, setFormat] = useState('story');
  const [on, setOn] = useState<Set<Layer>>(new Set(LAYERS.map((l) => l.value)));
  const plan = useMemo(() => planOf(format, skin), [format, skin]);
  const { f } = plan, px = (n: number) => Math.round(n);
  const has = printedIn(format);
  const file = kitOf(skin).files[format];
  const show = (l: Layer) => on.has(l);
  const facts: [string, string][] = [
    ['画面', `${f.w}×${f.h}，${ratio(f.w, f.h)}`],
    ['网点', `${f.dot} px 一点`],
    ['外边距', `${plan.m} px，${pct(plan.m / Math.min(f.w, f.h))} 短边`],
    ...(plan.title ? ([['标题字号', `${px(plan.title.size)} px，${pct(plan.title.size / f.w)} 画面宽`]] as [string, string][]) : []),
    ...(plan.bar ? ([['信息条', `${px(plan.bar.w)}×${px(plan.bar.h)} px，圆角 ${px(26 * plan.u)}`]] as [string, string][]) : []),
    ...(f.safe ? ([['安全区', `上 ${px(plan.safeTop)}，下 ${px(plan.safeBottom)} px`]] as [string, string][]) : []),
  ];
  return (
    <>
      <SkinTabs value={skin} onChange={onSkin} skins={has} />
      <Tabs label="尺寸" value={format} onChange={setFormat} items={FORMAT_NAMES.filter((n) => printedIn(n).length).map((n) => ({ value: n, name: FORMATS[n]!.name.replace(' 300dpi', '') }))} className="mt-2" />
      <div className="gridview" data-wide={f.w / f.h > 1.05 || undefined}>
        <div className="gridview-stage" style={{ aspectRatio: `${f.w}/${f.h}`, '--r': f.w / f.h } as CSSProperties}>
          {file && <img src={fileUrl(file)} alt={`${skinOf(skin).zh}${f.name}的版式网格`} width={f.w} height={f.h} />}
          {show('safe') && f.safe && (
            <>
              <div className="zone-out" style={{ top: 0, height: pct(f.safe[0]) }}>
                <span>系统栏</span>
              </div>
              <div className="zone-out" style={{ bottom: 0, height: pct(f.safe[1]) }}>
                <span>系统栏</span>
              </div>
            </>
          )}
          {show('safe') && f.logo !== 'none' && <Zone plan={plan} kind="safe" name="" box={{ x: plan.m, y: plan.m + plan.safeTop, w: f.w - 2 * plan.m, h: f.h - 2 * plan.m - plan.safeTop - plan.safeBottom }} />}
          {show('safe') && <Zone plan={plan} kind="square" name="转发小图" box={plan.square} />}
          {show('hero') && f.title && <Zone plan={plan} kind="hero" name="主角" box={plan.hero} />}
          {show('title') && <Zone plan={plan} kind="title" name="标题" box={plan.title} />}
          {show('tiles') && <Zone plan={plan} kind="tile" name="标识" box={plan.logo} />}
          {show('tiles') && <Zone plan={plan} kind="tile" name="日期" box={plan.date} />}
          {show('bar') && <Zone plan={plan} kind="bar" name="信息条" box={plan.bar} />}
        </div>
        <div className="gridview-side">
          <div className="skin-tabs" role="group" aria-label="显示哪些区域">
            {LAYERS.map((l) => (
              <button
                key={l.value}
                type="button"
                data-plain
                aria-pressed={show(l.value)}
                onClick={() => {
                  const next = new Set(on);
                  if (!next.delete(l.value)) next.add(l.value);
                  setOn(next);
                }}
              >
                {l.name}
              </button>
            ))}
          </div>
          <dl className="specs">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className="tnum">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}

function TitleSizes() {
  const list = FORMAT_NAMES.map((n) => ({ n, f: FORMATS[n]! })).filter((x) => x.f.title);
  return (
    <div className="sizes">
      {list.map(({ n, f }) => (
        <div key={n}>
          <span>{f.name.replace(' 300dpi', '')}</span>
          <i>
            <b style={{ width: pct(Math.min(1, f.title!.size * 2.2)) }} />
          </i>
          <span className="tnum">{pct(f.title!.size)}</span>
        </div>
      ))}
    </div>
  );
}

const CHECKS = [
  '缩到拇指大小，标题还能一眼读出',
  '标题两行，每行不超过四个字',
  '标题没有压住主角的脸、门、窗',
  '一张图里只有一个主角',
  '标识、日期、信息条都在边距以内',
  '竖版上下两条系统栏里没有字',
  '二维码用手机扫过，打开的是 tpvpn.com',
  '日期和节日对得上，农历写成「正月初一」',
  '文案没有速度、可用率、解锁这类承诺',
  '放大看，网点是整齐的方块，没有发虚',
  '文件名和尺寸对得上投放位置',
];
function Checklist() {
  const [done, setDone] = useState<Set<number>>(new Set());
  return (
    <>
      <ul className="checks">
        {CHECKS.map((c, i) => (
          <li key={c}>
            <label>
              <input
                type="checkbox"
                checked={done.has(i)}
                onChange={() => {
                  const next = new Set(done);
                  if (!next.delete(i)) next.add(i);
                  setDone(next);
                }}
              />
              <span>{c}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[17px] font-semibold tnum" aria-live="polite">
        {done.size === CHECKS.length ? '可以发了' : `${done.size} / ${CHECKS.length}`}
      </p>
    </>
  );
}

export default function PostersPage() {
  const today = useToday();
  const [skin, setSkin] = useState('xmas');
  useEffect(() => {
    if (!today) return;
    const id = skinOn(today).id;
    setSkin(kitOf(id).files.story ? id : 'base');
  }, [today]);
  const words = wordsOf(skin);
  const printed = SKINS.filter((s) => kitOf(s.id).files.story);
  // One mistake per skin, next to the poster as it was printed.
  const seasonal = printed.filter((s) => s.window);
  const nth = (i: number) => seasonal[i % Math.max(1, seasonal.length)]?.id ?? 'base';
  const mini = (i: number) => ({ skin: nth(i), className: 'mx-auto w-full max-w-[250px]' });
  const wrongs = [
    { good: '标题在天上，主角完整。', why: '标题压在主角身上，两样都看不清。', bad: <MiniPoster {...mini(0)} y={0.62} label="标题压住主角" /> },
    { good: '六个字，一眼读完。', why: '四行二十个字，缩小后一个也读不出。', bad: <MiniPoster {...mini(1)} title={['节日狂欢季', '全场大优惠', '限时抢购中', '错过等一年']} size={0.17} y={0.35} label="四行促销标题" /> },
    { good: '用皮肤自带的标题色。', why: '标题换成天空的颜色，字就不见了。', bad: <MiniPoster {...mini(2)} color={paletteOf(nth(2)).dawn.sky[2]} label="标题和天空同色" /> },
    { good: '信息条纯白，圆角，离边。', why: '半透明，贴底，直角，字和网点搅在一起。', bad: <MiniPoster {...mini(3)} barStyle={{ background: 'rgb(255 255 255 / 0.32)', borderRadius: 0, insetInline: 0, bottom: 0 }} label="信息条半透明贴底" /> },
    { good: '网点是整齐的方块。', why: '截图再放大，网点糊成一片。', bad: <MiniPoster {...mini(4)} pictureStyle={{ imageRendering: 'auto', filter: 'blur(2.4px)', scale: '1.03' }} label="图片放大后发虚" /> },
    {
      good: '一个二维码，放在白底上。',
      why: '反白，压图，放三个，扫不出来。',
      bad: (
        <MiniPoster {...mini(5)} bar={false} label="三个二维码压在画面上">
          {[8, 38, 68].map((x) => (
            <QrCode key={x} style={{ position: 'absolute', left: `${x}%`, bottom: '9%', width: '24%' }} color="#ffffff" />
          ))}
        </MiniPoster>
      ),
    },
  ].map((w, i) => ({ ...w, id: nth(i) }));
  const strong = (id: string) => Math.max(...paletteOf(id).dawn.sky.slice(0, 3).map((c) => contrast(c, paletteOf(id).type)));
  return (
    <>
      <PageHeader title="海报标准" en="Posters" description="一屏一个主角，两行标题，一条白底信息。十种尺寸，一次出齐。" />

      <Section id="set" title="一套十张">
        <SkinTabs value={skin} onChange={setSkin} skins={printed} className="mb-5" />
        <Wall skin={skin} />
      </Section>

      <Section id="sizes" title="尺寸">
        <DocTable caption="海报与公众号图尺寸" head={<><th>名称</th><th>像素</th><th>比例</th><th>标题占宽</th><th>用在哪里</th></>}>
          {FORMAT_NAMES.map((n) => {
            const f = FORMATS[n]!;
            return (
              <tr key={n}>
                <td className="font-semibold whitespace-nowrap">{f.name}</td>
                <td className="whitespace-nowrap tnum">{f.w}×{f.h}</td>
                <td className="tnum">{ratio(f.w, f.h)}</td>
                <td className="tnum">{f.title ? pct(f.title.size) : '无标题'}</td>
                <td>{USE[n] ?? ''}</td>
              </tr>
            );
          })}
        </DocTable>
        <p className="note">印刷图 300 dpi，A4 出血另加 3 mm。屏幕图不要二次放大。</p>
      </Section>

      <Section id="grid" title="版式网格">
        <GridView skin={skin} onSkin={setSkin} />
      </Section>

      <Section id="title" title="标题">
        <div className="title-demo" style={{ '--c': paletteOf(skin).dawn.sky[1], '--t': paletteOf(skin).type } as CSSProperties}>
          {(words?.title ?? skinOf(skin).slogan).map((row) => (
            <p key={row} className="display">
              {[...row].map((c, i) => (
                <span key={i}>{c}</span>
              ))}
            </p>
          ))}
        </div>
        <div className="rules">
          <div><h3 className="cap-title">两行，每行三个字</h3><p className="cap">四个字是上限。再长就写进信息条。</p></div>
          <div><h3 className="cap-title">标题在天上</h3><p className="cap">竖版在上半幅，横版在左边。主角站在下面或右边。</p></div>
          <div><h3 className="cap-title">山可以挡一点</h3><p className="cap">近处的山脊压住笔画下缘，遮住的部分不超过字高的五分之一。</p></div>
          <div><h3 className="cap-title">只用一种字</h3><p className="cap">WDXL Lubrifont SC，一个颜色，不描边，不加阴影，不倾斜。</p></div>
        </div>
        <SubSection title="字号占画面宽">
          <TitleSizes />
        </SubSection>
        <SubSection title="标题色和天空" description="对比度至少 3:1。每套皮肤的标题色已经配好，不另选颜色。">
          <ul className="type-chips">
            {SKINS.map((s) => (
              <li key={s.id} style={{ background: paletteOf(s.id).dawn.sky[1], color: paletteOf(s.id).type }}>
                <b className="display">{s.slogan[0]}</b>
                <span className="tnum">{strong(s.id).toFixed(1)}:1</span>
              </li>
            ))}
          </ul>
        </SubSection>
      </Section>

      <Section id="bar" title="信息条">
        <div className="bar-demo" style={{ background: paletteOf(skin).main[0] }}>
          <div className="bar-tile">
            <div>
              <b className="display"><i>1</i>{words?.lead}</b>
              <p><i>2</i>{words?.body}</p>
            </div>
            <div className="bar-qr">
              <QrCode />
              <span><i>3</i>tpvpn.com</span>
            </div>
          </div>
        </div>
        <ol className="numbered">
          <li><b>一句话。</b>八到十个字，标题字体。</li>
          <li><b>两行说明。</b>第一行写能做什么，第二行固定写节点覆盖。</li>
          <li><b>二维码加网址。</b>每张图只放一个入口。</li>
        </ol>
        <div className="rules">
          <div><h3 className="cap-title">纯白，不透明</h3><p className="cap">圆角 26，左右贴边距，内边距 36。以 1080 宽为准，其他尺寸按比例缩放。</p></div>
          <div><h3 className="cap-title">不放价格和倒计时</h3><p className="cap">活动规则放在落地页。</p></div>
        </div>
      </Section>

      <Section id="qr" title="二维码">
        <div className="qr-demo">
          <div className="qr-box" aria-hidden>
            <QrCode />
            <span>四周留白 4 格</span>
          </div>
          <dl className="specs">
            <div><dt>内容</dt><dd>https://tpvpn.com</dd></div>
            <div><dt>纠错</dt><dd>M 级</dd></div>
            <div><dt>颜色</dt><dd>墨色 #0B0820，白底</dd></div>
            <div><dt>屏幕</dt><dd>边长不小于短边的 12%</dd></div>
            <div><dt>印刷</dt><dd>手持 20 mm 起，墙面按观看距离的十分之一</dd></div>
            <div><dt>不做</dt><dd>不反白，不换彩色，中间不放标识，不压在画面上</dd></div>
          </dl>
        </div>
      </Section>

      <Section id="do-dont" title="对与错">
        {wrongs.map(({ id, bad, good, why }) => (
          <DoDont
            key={why}
            className="my-4 grid-cols-2 gap-2.5 md:gap-4"
            previewClassName="m-2 p-1.5 bg-white sm:m-3 sm:p-4"
            do={<Print skin={id} format="story" className="mx-auto max-w-[250px]" />}
            dont={bad}
            doCaption={good}
            dontCaption={why}
          />
        ))}
      </Section>

      <Section id="check" title="发布前检查">
        <Checklist />
      </Section>

      <Section id="download" title="下载">
        <ul className="packs">
          {SKINS.filter((s) => kitOf(s.id).zip).map((s) => {
            const zip = kitOf(s.id).zip!;
            return (
              <li key={s.id}>
                <Print skin={s.id} format={kitOf(s.id).files['wechat-thumb'] ? 'wechat-thumb' : 'story'} />
                <div>
                  <h3 className="display">{s.zh}</h3>
                  <p className="note tnum">{zip.count} 个文件，{formatBytes(zip.bytes)}</p>
                </div>
                <ButtonAnchor href={fileUrl(zip)} download variant="outline" aria-label={`下载${s.zh}整包`}>
                  <ArrowDownToLine aria-hidden />
                  ZIP
                </ButtonAnchor>
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}
