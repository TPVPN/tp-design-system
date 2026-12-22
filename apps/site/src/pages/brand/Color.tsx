import { useState } from 'react';
import { ButtonLink, Callout, CodeBlock, ColorSwatch, CopyButton, DocTable, Grid, PageHeader, Pill, Section, SubSection } from '@/components/docs';
import { ACCENTS, BANDS, INKS, PRESS_PLATES } from '@/data/press';
import { cn } from '@/lib/cn';
import { contrastGrade, contrastRatio, formatOklch, hexToRgb } from '@/lib/contrast';
import { useCopy } from '@/lib/copy';
import { WORLDS, worldStill, type WorldName } from '@/lib/worlds';

const BLUE = '#1677FF';
const DEEP = '#0B57DC';
const INK = '#0B0820';
const PAPER = '#FFFFFF';

/** One flat plate per picture family; `relief` shares the plate of `dawn`. */
const FLATS: { name: string; token: string; worlds: WorldName }[] = [
  { name: '粉', token: 'site-plate-dawn', worlds: 'dawn' },
  { name: '玫瑰', token: 'site-plate-rose', worlds: 'stele' },
  { name: '橙黄', token: 'site-plate-ember', worlds: 'route' },
  { name: '橘', token: 'site-plate-china', worlds: 'china' },
  { name: '金', token: 'site-plate-noon', worlds: 'devices' },
  { name: '嫩绿', token: 'site-plate-game', worlds: 'game' },
  { name: '薄荷', token: 'site-plate-mint', worlds: 'frame' },
  { name: '青', token: 'site-plate-tide', worlds: 'moons' },
  { name: '天蓝', token: 'site-plate-globe', worlds: 'network' },
  { name: '浅蓝紫', token: 'site-plate-night', worlds: 'night' },
  { name: '雾蓝', token: 'site-plate-harbor', worlds: 'lighthouse' },
  { name: '浅紫', token: 'site-plate-ai', worlds: 'ai' },
  { name: '藤紫', token: 'site-plate-violet', worlds: 'tunnel' },
];

const SWATCHES = 'grid grid-cols-2 gap-x-3 gap-y-5 @min-[620px]:grid-cols-3 @min-[620px]:gap-x-4';

const PAIRS: { use: string; fg: string; bg: string; large?: boolean }[] = [
  { use: '正文', fg: INK, bg: PAPER },
  { use: '说明文字', fg: '#45415A', bg: PAPER },
  { use: '说明文字，冰底', fg: '#45415A', bg: '#F1EEF9' },
  { use: '链接', fg: DEEP, bg: PAPER },
  { use: '主按钮', fg: PAPER, bg: INK },
  { use: '主按钮悬停', fg: PAPER, bg: DEEP },
  { use: '品牌蓝上的白字', fg: PAPER, bg: BLUE, large: true },
  { use: '晨的标题，压在纸白天空', fg: '#FF4326', bg: PAPER, large: true },
  { use: '夜的标题，压在深天', fg: '#FF5C7A', bg: '#0A0F45', large: true },
];

const USAGE = `:root {
  --ink:   #0b0820;   /* 文字、按钮、3px 粗线 */
  --paper: #ffffff;
  --ice:   #f1eef9;   /* 卡片 */
  --blue:  #1677ff;   /* Logo、焦点 */
  --deep:  #0b57dc;   /* 链接、悬停 */
}

[data-world='china'] { --plate: #ffb347; --type: #ffffff; }

.section       { background: var(--plate); color: var(--ink); }
.picture-title { color: var(--type); }
.picture       { image-rendering: pixelated; }`;

function Ramp({ inks }: { inks: readonly string[] }) {
  const { copied, copy } = useCopy();
  return (
    <div className="flex min-w-0 flex-1 overflow-hidden rounded-[12px] shadow-[0_0_0_1.5px_rgb(11_8_32/0.12)]">
      {inks.map((ink, i) => (
        <button key={i} type="button" onClick={() => void copy(ink)} aria-label={`复制 ${ink}`} className="flex h-16 min-w-0 flex-1 items-end justify-center pb-1.5" style={{ background: ink }}>
          <span className="hidden rounded-[5px] bg-white px-1 font-mono text-[11px] leading-4 text-fg-primary @min-[720px]:inline">{ink.slice(1)}</span>
        </button>
      ))}
      <span className="sr-only" aria-live="polite">
        {copied ? '已复制' : ''}
      </span>
    </div>
  );
}

function PlateViewer() {
  const [id, setId] = useState('dawn');
  const plate = PRESS_PLATES.find((p) => p.id === id) ?? PRESS_PLATES[0]!;
  const [fx, fy] = WORLDS[plate.world].focus;
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="选择色版">
        {PRESS_PLATES.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === id}
            onClick={() => setId(p.id)}
            className={cn('flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-[15px] font-medium', p.id === id ? 'bg-[var(--ink)] text-white' : 'bg-[var(--ice)] hover:bg-[var(--hover)]')}
          >
            <span className="flex size-4 overflow-hidden rounded-[4px]" aria-hidden>
              <span className="flex-1" style={{ background: p.sky[Math.floor(p.sky.length / 2)] }} />
              <span className="flex-1" style={{ background: p.land[2] ?? p.land[0] }} />
            </span>
            {p.name}
          </button>
        ))}
      </div>
      <div className="relative mt-4 h-72 overflow-hidden rounded-[20px]">
        <img
          src={worldStill(plate.world)}
          alt={`用「${plate.name}」色版印出的画面`}
          width={960}
          height={576}
          className="pix absolute h-[576px] w-[960px] max-w-none"
          style={{ left: `clamp(100% - 960px, 50% - ${fx * 2}px, 0px)`, top: `calc(50% - ${fy * 2}px)` }}
        />
        <p className="display absolute top-5 left-6 text-[clamp(2.75rem,9cqi,5rem)]" style={{ color: plate.type }}>
          {plate.name}
        </p>
      </div>
      <dl className="mt-4 grid gap-2.5">
        {BANDS.map((b) => (
          <div key={b.key} className="flex items-center gap-4">
            <dt className="display w-8 shrink-0 text-[1.5rem]">{b.name}</dt>
            <dd className="flex min-w-0 flex-1">
              <Ramp inks={plate[b.key]} />
            </dd>
          </div>
        ))}
        <div className="flex items-center gap-4">
          <dt className="display w-8 shrink-0 text-[1.5rem]">字</dt>
          <dd className="flex min-w-0 flex-1">
            <Ramp inks={[plate.type]} />
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default function ColorPage() {
  const rgb = hexToRgb(BLUE);
  return (
    <>
      <PageHeader
        title="品牌色彩"
        en="Color"
        description="蓝留给 Logo。画面用五条墨带印出来，页面用平涂。"
        actions={
          <ButtonLink to="/foundations/color" variant="outline">
            App 与后台色彩
          </ButtonLink>
        }
      />

      <Section id="tp-blue" title="品牌蓝">
        <div className="overflow-hidden rounded-[24px] text-white" style={{ background: BLUE }}>
          <div className="flex min-h-64 flex-col justify-between gap-10 p-6 @min-[640px]:p-9">
            <p className="display text-[clamp(3.5rem,14cqi,8rem)]">#1677FF</p>
            <p className="text-[19px] leading-snug font-bold">Logo、燕子、键盘焦点。</p>
          </div>
        </div>
        <Grid cols={3} gap="sm" className="mt-3">
          {[
            ['HEX', BLUE],
            ['RGB', `rgb(${rgb.r} ${rgb.g} ${rgb.b})`],
            ['OKLCH', formatOklch(BLUE)],
          ].map(([label, value]) => (
            <div key={label} className="ice-tile flex items-center justify-between gap-3 px-4 py-3">
              <p className="min-w-0">
                <span className="block text-[13px] text-fg-secondary">{label}</span>
                <span className="block truncate font-mono text-[14px]">{value}</span>
              </p>
              <CopyButton text={value!} size="sm" label="复制" />
            </div>
          ))}
        </Grid>
        <Callout tone="info">
          <p>链接文字和按钮悬停用深一档的 {DEEP}，白底对比度 {contrastRatio(DEEP, PAPER).toFixed(2)}:1。白色小字不放在 {BLUE} 上。</p>
          <p>蓝不随皮肤变。画面可以有蓝，不必每张都有。</p>
        </Callout>
      </Section>

      <Section id="ink" title="墨与纸" description="文字、按钮和粗线只用一种墨，不用纯黑。">
        <div className={SWATCHES}>
          {INKS.map((c) => (
            <div key={c.token}>
              <ColorSwatch name={c.token} label={c.name} hex={c.hex} />
              <p className="px-1 text-[15px] text-fg-secondary">{c.use}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="plates" title="平涂色板" description="画面之间的整块底色。一屏一块，相邻两块颜色跳开，不做渐变。">
        <div className="grid grid-cols-2 gap-3 @min-[620px]:grid-cols-3">
          {FLATS.map((f, i) => {
            const hex = WORLDS[f.worlds].plate;
            return (
              <div key={f.token} className={cn('flex min-h-40 flex-col justify-between rounded-[18px] p-4', i === 0 && 'col-span-full')} style={{ background: hex }}>
                <p className="display text-[2rem]">{f.name}</p>
                <div className="flex items-end justify-between gap-2">
                  <p className="min-w-0 font-mono text-[13px] leading-5">
                    <span className="block uppercase">{hex}</span>
                    <span className="block break-words">{f.token}</span>
                  </p>
                  <CopyButton text={hex} size="sm" />
                </div>
              </div>
            );
          })}
        </div>
        <p className="doc-lead !mt-5">平涂上只放墨色字，每一块都超过 {Math.floor(Math.min(...FLATS.map((f) => contrastRatio(INK, WORLDS[f.worlds].plate))))}:1。</p>
        <SubSection title="点缀色" description="出现在画面、标题和小标记里，不铺底，不做正文。">
          <div className={SWATCHES}>
            {ACCENTS.map((c) => (
              <div key={c.token}>
                <ColorSwatch name={c.token} label={c.name} hex={c.hex} size="sm" />
                <p className="px-1 text-[15px] text-fg-secondary">{c.use}</p>
              </div>
            ))}
          </div>
        </SubSection>
      </Section>

      <Section id="bands" title="五条墨带" description="每幅画面一块色版：天、月、山、水、物各一条墨带，每条 2–6 色，从亮到暗。网点只在同一条带里过渡。">
        <PlateViewer />
      </Section>

      <Section id="skins" title="皮肤配色">
        <DocTable
          caption="皮肤配色规则"
          head={
            <>
              <th className="w-32">项目</th>
              <th>规则</th>
            </>
          }
        >
          {[
            ['数量', '一套 5 种左右主色，一眼认得出是哪个节日。'],
            ['首屏', '每套皮肤的天空颜色不重复。'],
            ['相邻', '上下两屏跳开色相，不连着用同一块天。'],
            ['标题', '每块色版自带标题色，和背后的主要墨色至少 3:1。'],
            ['明度', '明快、干净。墨带两端拉开，中间不发灰。'],
            ['不变', 'Logo 的蓝、燕子的蓝、墨色文字、白色信息条。'],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="font-semibold">{k}</td>
              <td>{v}</td>
            </tr>
          ))}
        </DocTable>
        <ButtonLink to="/brand/skins">看节日皮肤</ButtonLink>
      </Section>

      <Section id="contrast" title="对比度" description="正文至少 4.5:1，24px 以上的标题至少 3:1。">
        <DocTable
          caption="常用配色的对比度"
          head={
            <>
              <th className="w-28">样张</th>
              <th>用途</th>
              <th>文字 / 底</th>
              <th>对比度</th>
              <th>等级</th>
            </>
          }
        >
          {PAIRS.map((p) => {
            const ratio = contrastRatio(p.fg, p.bg);
            const grade = contrastGrade(ratio, { large: p.large });
            return (
              <tr key={p.use}>
                <td>
                  <span className="display inline-flex h-12 w-20 items-center justify-center rounded-[10px] text-[1.5rem] shadow-[inset_0_0_0_1.5px_rgb(11_8_32/0.12)]" style={{ background: p.bg, color: p.fg }}>
                    山海
                  </span>
                </td>
                <td>{p.use}</td>
                <td className="font-mono text-[13px]">
                  {p.fg} / {p.bg}
                </td>
                <td className="font-semibold tnum">{ratio.toFixed(2)}:1</td>
                <td>
                  <Pill tone={grade === 'Fail' ? 'error' : 'success'}>{grade === 'Fail' ? '不合格' : p.large ? '大字合格' : grade}</Pill>
                </td>
              </tr>
            );
          })}
        </DocTable>
        <Callout tone="warning">标题压在画面上时，看它背后面积最大的墨色。读不清就换标题色或挪位置，不加描边、阴影和半透明底。</Callout>
      </Section>

      <Section id="usage" title="代码">
        <CodeBlock code={USAGE} lang="css" filename="press.css" />
      </Section>
    </>
  );
}
