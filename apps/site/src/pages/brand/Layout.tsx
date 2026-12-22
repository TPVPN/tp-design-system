import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { DocTable, DoDont, PageHeader, Section } from '@/components/docs';
import { asset } from '@/lib/assets';
import { WORLDS } from '@/lib/worlds';
import { SkinTabs, Tabs } from '@/components/press/ui';
import { MiniPoster } from '@/components/press/MiniPoster';
import { contrast, paletteOf, skinOf, skinOn, SKINS, stillOf, useToday, wordsOf } from '@/components/press/data';
import './campaign.css';

const clamp = (a: number, x: number, b: number) => Math.min(b, Math.max(a, x));
/** The numbers of tpvpn.com for a window of this width. */
function measure(w: number) {
  const gut = Math.round(clamp(20, w * 0.046, 88));
  return {
    gut,
    cols: w >= 1024 ? 12 : w > 860 ? 8 : 4,
    gap: w >= 1024 ? 24 : 16,
    inner: Math.min(1500, w - 2 * gut),
    title: Math.round(Math.max(44, Math.min(w * 0.076, 140))),
    sub: Math.round(Math.max(28, Math.min(w * 0.031, 56))),
    space: Math.round(clamp(72, w * 0.09, 152)),
  };
}
const WIDTHS = [
  { value: '390', name: '手机 390' },
  { value: '900', name: '平板 900' },
  { value: '1200', name: '笔记本 1200' },
  { value: '1440', name: '桌面 1440' },
  { value: '1920', name: '大屏 1920' },
] as const;

function GridDemo({ skin }: { skin: string }) {
  const [width, setWidth] = useState<(typeof WIDTHS)[number]['value']>('1440');
  const w = Number(width), m = measure(w), tall = w < 600, h = tall ? 700 : Math.round(w * 0.56);
  const facts: [string, string][] = [
    ['外边距', `${m.gut} px`],
    ['栏数', `${m.cols} 栏，栏距 ${m.gap}`],
    ['内容宽', `${m.inner} px`],
    ['大标题', `${m.title} px`],
    ['段标题', `${m.sub} px`],
    ['段间距', `${m.space} px`],
  ];
  return (
    <>
      <Tabs label="窗口宽度" value={width} onChange={setWidth} items={WIDTHS} />
      <div className="lay-grid" data-tall={tall || undefined}>
        <div className="lay-window" style={{ '--w': w, '--gut': m.gut, '--gap': m.gap, '--t': m.title, '--s': m.sub, '--inner': m.inner, aspectRatio: `${w}/${h}`, color: paletteOf(skin).type } as CSSProperties}>
          <img src={stillOf(skin, 'dawn', tall)} alt="" />
          <div className="lay-cols" aria-hidden>
            {Array.from({ length: m.cols }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <p className="display lay-title">
            {skinOf(skin).slogan.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </p>
          <div className="lay-bar">{wordsOf(skin)?.lead ?? '人在海外，用 TP'}</div>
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
    </>
  );
}

/** One home page seen from far away: picture, flat sheet, picture, flat sheet. */
function PageFlow({ skin, tall }: { skin: string; tall?: boolean }) {
  const p = paletteOf(skin);
  const edge = `url(${asset('media/press/edge.png')})`;
  const world = (shot: string) => <img src={stillOf(skin, shot, tall)} alt="" className="flow-world" loading="lazy" />;
  const sheet = (color: string, lines: number, up = true, down = true) => (
    <div className="flow-sheet" style={{ '--c': color, '--edge': edge } as CSSProperties} data-up={up || undefined} data-down={down || undefined}>
      <b />
      {Array.from({ length: lines }, (_, i) => (
        <i key={i} style={{ width: `${[62, 54, 40][i % 3]}%` }} />
      ))}
    </div>
  );
  return (
    <div className="flow" data-tall={tall || undefined}>
      {world('dawn')}
      {sheet('#ffffff', 2)}
      {world('network')}
      {sheet(p.dawn.sky.at(-1)!, 3)}
      {world('china')}
      {sheet('#ffffff', 2)}
      {world('night')}
    </div>
  );
}

const RADII: [number, string][] = [
  [8, '小标签'],
  [12, '按钮、标题栏'],
  [16, '信息条、提示'],
  [20, '卡片'],
  [24, '大色块、画面框'],
];

function Compose({ skin, tall, title, hero, bar, name }: { skin: string; tall?: boolean; title: [number, number, number, number]; hero: [number, number, number, number]; bar: [number, number, number, number]; name: string }) {
  const box = ([x, y, w, h]: number[]): CSSProperties => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
  return (
    <figure>
      <div className="compose" style={{ aspectRatio: tall ? '390/780' : '5/3' }}>
        <img src={stillOf(skin, 'dawn', tall)} alt="" loading="lazy" />
        <div className="zone" data-kind="title" style={box(title)}><span>标题</span></div>
        <div className="zone" data-kind="hero" style={box(hero)}><span>主角</span></div>
        <div className="zone" data-kind="bar" style={box(bar)}><span>信息条</span></div>
      </div>
      <figcaption>{name}</figcaption>
    </figure>
  );
}

/** Sparse in three sizes, or a carpet of equal specks. */
function Specks({ dense, bg, inks }: { dense?: boolean; bg: string; inks: string[] }) {
  const r = (i: number, k: number) => {
    const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const dots = dense
    ? Array.from({ length: 520 }, (_, i) => ({ x: (i % 26) * 6 + 3 + r(i, 1) * 2, y: Math.floor(i / 26) * 5 + 2 + r(i, 2) * 2, s: 3 }))
    : [{ x: 100, y: 34, s: 26 }, ...[[38, 60, 9], [66, 26, 8], [132, 74, 9], [24, 24, 7]].map(([x, y, s]) => ({ x: x!, y: y!, s: s! })), ...Array.from({ length: 13 }, (_, i) => ({ x: 6 + r(i, 3) * 146, y: 5 + r(i, 4) * 88, s: 2.4 }))];
  return (
    <svg viewBox="0 0 160 100" className="block w-full rounded-[10px]" style={{ background: bg }} shapeRendering="crispEdges" role="img" aria-label={dense ? '满屏大小一样的点' : '大中小三层，留出空处'}>
      {dots.map((d, i) => (
        <rect key={i} x={d.x} y={d.y} width={d.s} height={d.s} fill={inks[i % inks.length]} />
      ))}
    </svg>
  );
}

const PLATES = Object.entries({ dawn: '首屏', network: '节点', route: '选路', tunnel: '加密', china: '回国', ai: 'AI', game: '游戏', bridge: '企业', night: '结尾', frame: '透明度' }) as [keyof typeof WORLDS, string][];

export default function LayoutPage() {
  const today = useToday();
  const [skin, setSkin] = useState('xmas');
  useEffect(() => {
    if (today) setSkin(SKINS.includes(skinOn(today)) ? skinOn(today).id : 'base');
  }, [today]);
  const p = paletteOf(skin);
  const rule = (title: string, body: ReactNode) => (
    <div>
      <h3 className="cap-title">{title}</h3>
      <p className="cap">{body}</p>
    </div>
  );
  return (
    <>
      <PageHeader title="版式标准" en="Layout" description="网页、海报、公众号用同一套边距、圆角和墨线。画面铺满，文字站在白底和平涂色块上。" />

      <Section id="flow" title="一页怎么排">
        <SkinTabs value={skin} onChange={setSkin} className="mb-5" />
        <div className="flows">
          <PageFlow skin={skin} />
          <PageFlow skin={skin} tall />
        </div>
        <div className="rules">
          {rule('画面和平涂交替', '一屏画面，一段平涂，再一屏画面。一段平涂不超过两屏高。')}
          {rule('交界用网点化开', '平涂的上下缘溶进画面，不用直线切，不用渐变。')}
        </div>
      </Section>

      <Section id="grid" title="栅格">
        <GridDemo skin={skin} />
      </Section>

      <Section id="breakpoints" title="断点">
        <DocTable caption="断点" head={<><th>窗口</th><th>栏数</th><th>画面</th><th>变化</th></>}>
          <tr><td className="font-semibold whitespace-nowrap tnum">860 以下</td><td className="tnum">4</td><td>竖版</td><td>单列；信息条上下排；标题两行</td></tr>
          <tr><td className="font-semibold whitespace-nowrap tnum">861 – 1023</td><td className="tnum">8</td><td>横版</td><td>两列；导航收进菜单</td></tr>
          <tr><td className="font-semibold whitespace-nowrap tnum">1024 – 1199</td><td className="tnum">12</td><td>横版</td><td>图文左右排</td></tr>
          <tr><td className="font-semibold whitespace-nowrap tnum">1200 以上</td><td className="tnum">12</td><td>横版</td><td>导航展开；边距按 4.6% 放大，到 88 为止</td></tr>
          <tr><td className="font-semibold whitespace-nowrap">高度 560 以下</td><td>不变</td><td>横版</td><td>首屏改为自然高度，不强占满屏</td></tr>
        </DocTable>
        <p className="note">画面用竖版还是横版，看窗口是不是高大于宽，不看设备。</p>
      </Section>

      <Section id="compose" title="标题和主角">
        <div className="composes">
          <Compose skin={skin} name="横屏：标题在左，主角在右" title={[5, 14, 38, 38]} hero={[46, 10, 50, 70]} bar={[4, 84, 92, 12]} />
          <Compose skin={skin} tall name="竖屏：标题在上，主角在下居中" title={[8, 14, 84, 34]} hero={[12, 49, 76, 31]} bar={[5, 83, 90, 13]} />
        </div>
        <div className="rules">
          {rule('一屏一个主角', '主角占画面短边的四成到六成，其余的物件都比它小一半以上。')}
          {rule('标题占天空', '标题离上边不少于字高的一半。横版海报标题放左，主角放右。')}
          {rule('信息条压底', '左右贴边距，离底边一个边距。条里最多一句标题、两行说明、一个入口。')}
          {rule('主角不进信息条', '两者之间至少留半个边距。')}
        </div>
      </Section>

      <Section id="radius" title="圆角">
        <ul className="radii">
          {RADII.map(([r, name], i) => (
            <li key={r}>
              <div style={{ borderTopLeftRadius: r * 2.4, background: p.main[i % 5] }} />
              <b className="tnum">{r}</b>
              <span>{name}</span>
            </li>
          ))}
        </ul>
        <p className="note mt-4">图中放大到 2.4 倍。整屏画面不倒角。里层圆角 = 外层圆角 − 内边距，最小 6。</p>
      </Section>

      <Section id="rules" title="墨线">
        <div className="lines">
          <div><i style={{ height: 3, background: 'var(--ink)' }} /><b className="tnum">3 px 墨色</b><span>分段、表头表尾、公众号小标题</span></div>
          <div><i style={{ height: 2, background: 'var(--ink)' }} /><b className="tnum">2 px 墨色</b><span>描边按钮、输入框</span></div>
          <div><i style={{ height: 1, background: 'var(--line)' }} /><b className="tnum">1 px #D9D5E6</b><span>表格和列表的行线</span></div>
        </div>
        <div className="rules">
          {rule('用线分段，不用框', '同级内容之间画一条线。不给每段套卡片，不加阴影。')}
          {rule('一处只用一种分隔', '已经换了底色，就不再画线。')}
        </div>
      </Section>

      <Section id="plates" title="平涂">
        <ul className="plates">
          {PLATES.map(([id, name]) => (
            <li key={id} style={{ background: WORLDS[id].plate }}>
              <b className="display">{name}</b>
              <span className="tnum">{WORLDS[id].plate}</span>
              <small className="tnum">{contrast(WORLDS[id].plate, '#0b0820').toFixed(1)}:1</small>
            </li>
          ))}
        </ul>
        <div className="rules">
          {rule('一段一色', '平涂里只放墨色字。相邻两段颜色要跳开，中间可以隔一段白。')}
          {rule('跟着画面走', '平涂色取自上一幅画面，换皮肤时一起换。')}
        </div>
      </Section>

      <Section id="density" title="疏密">
        <DoDont
          previewClassName="p-4 bg-white"
          do={<Specks bg={p.dawn.sky[1]!} inks={p.main.slice(1)} />}
          dont={<Specks dense bg={p.dawn.sky[1]!} inks={p.main.slice(1)} />}
          doCaption="一个大的，三五个中的，十来个小的。至少一半是空的。"
          dontCaption="同样大小的东西铺满画面。"
        />
      </Section>

      <Section id="phone" title="手机竖屏">
        <div className="phone-rules">
          <MiniPoster skin={skin} size={0.36} y={0.27} className="phone-frame" label="手机首屏" barStyle={{ bottom: '3.4%' }} logo={false} />
          <dl className="specs">
            <div><dt>边距</dt><dd>20 px，左右一样</dd></div>
            <div><dt>标题</dt><dd>两行，字号占屏宽 36%–40%，在上三分之一</dd></div>
            <div><dt>主角</dt><dd>居中，在屏幕下半，不被信息条盖住</dd></div>
            <div><dt>信息条</dt><dd>离底 28 px，避开系统手势条</dd></div>
            <div><dt>点按</dt><dd>最小 48×48，两个之间隔 10</dd></div>
            <div><dt>正文</dt><dd>16 px 起，行高 1.7，一行二十来个字</dd></div>
            <div><dt>画面</dt><dd>竖版单独构图，不从横版裁</dd></div>
          </dl>
        </div>
      </Section>
    </>
  );
}
