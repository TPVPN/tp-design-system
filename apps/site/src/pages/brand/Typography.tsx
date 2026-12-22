import { ButtonLink, ButtonAnchor, Callout, CodeBlock, DocTable, Grid, PageHeader, Section, SubSection } from '@/components/docs';
import { asset } from '@/lib/assets';

const FACES: { role: string; name: string; sample: string; lang: string; family: string; weight: number; note: string; plate: string; ink: string; license: string; source: string }[] = [
  { role: '标题', name: 'WDXL Lubrifont SC', sample: '隔山海', lang: 'zh-CN', family: 'var(--font-heading)', weight: 400, note: '只有一个字重。22px 以上使用，不加粗、不描边、不倾斜。', plate: '#ff4326', ink: '#ffffff', license: 'licenses/WDXLLubrifont-OFL.txt', source: 'https://github.com/NightFurySL2001/WD-XL-font' },
  { role: '中文正文', name: 'MiSans', sample: '人在海外', lang: 'zh-CN', family: "'TP Text'", weight: 500, note: '正文 400，强调 600。卡片标题和表头也用它。', plate: '#ffd84d', ink: '#0b0820', license: 'licenses/MiSans-Font-License-Agreement.pdf', source: 'https://hyperos.mi.com/font' },
  { role: '拉丁字母与数字', name: 'Allo', sample: 'Aa 0123', lang: 'en', family: "'TP Latin'", weight: 500, note: '英文、西班牙文、价格与数据。表格里用等宽数字。', plate: '#bfe0ff', ink: '#0b0820', license: 'licenses/Allo-OFL.txt', source: 'https://allo.joshpuckett.me' },
  { role: '印地语', name: 'Noto Sans Devanagari', sample: 'नमस्ते', lang: 'hi', family: 'var(--font-devanagari)', weight: 500, note: '标题和正文都用它，标题 500，行高不小于 1.35。', plate: '#b8f2d6', ink: '#0b0820', license: 'licenses/NotoSansDevanagari-OFL.txt', source: 'https://github.com/notofonts/devanagari' },
];

const SCALE: { role: string; web: string; phone: string; line: string; face: string; px: string }[] = [
  { role: '首屏标题', web: '按字数算，最大 15vw', phone: '最大 25vw', line: '1.08', face: '标题', px: 'clamp(3.5rem, 15cqi, 8rem)' },
  { role: '画面标题', web: '7.6vw，最大 140', phone: '44', line: '1.06', face: '标题', px: 'clamp(2.75rem, 11cqi, 6rem)' },
  { role: '区块标题', web: '5vw，最大 80', phone: '32', line: '1.15', face: '标题', px: 'clamp(2rem, 8cqi, 4.25rem)' },
  { role: '信息条标题', web: '3.1vw，最大 56', phone: '28', line: '1.16', face: '标题', px: 'clamp(1.75rem, 6cqi, 3.25rem)' },
  { role: '小标题', web: '24', phone: '22', line: '1.4', face: '正文 600', px: '1.5rem' },
  { role: '导语', web: '最大 24', phone: '17', line: '1.6', face: '正文 500', px: '1.25rem' },
  { role: '正文', web: '17', phone: '17', line: '1.75', face: '正文 400', px: '1.0625rem' },
  { role: '表格、标签', web: '15–16', phone: '15', line: '1.6', face: '正文 400 / 600', px: '0.9375rem' },
  { role: '页脚、日期', web: '14', phone: '14', line: '1.6', face: '正文 400', px: '0.875rem' },
];

const BREAKS: { good: string[]; bad: string[]; rule: string }[] = [
  { good: ['离开设备，', '即刻加密。'], bad: ['离开设备，即', '刻加密。'], rule: '在逗号处断，不在词中间断。' },
  { good: ['平安夜', '报平安'], bad: ['平安夜报', '平安'], rule: '两行字数相等，标点省掉。' },
  { good: ['全球节点，', '一张网络。'], bad: ['全球节点，一张网', '络。'], rule: '最后一行不留一个字。' },
];

const SUBSET = `# 字体文件只含本站用到的字
pnpm --filter @tpvpn/site fonts         # 改了标题后重新生成
pnpm --filter @tpvpn/site fonts:check   # 缺字时报错并列出来`;

const STACK = `--font-heading: 'WDXL Lubrifont SC', MiSans, 'PingFang SC', sans-serif;
--font-text:    Allo, MiSans, 'PingFang SC', 'Microsoft YaHei', sans-serif;

:lang(hi) { font-family: 'Noto Sans Devanagari', sans-serif; }`;

function Lines({ text, bad }: { text: string[]; bad?: boolean }) {
  return (
    <p className={`display text-[clamp(1.25rem,6.2cqi,3.25rem)] whitespace-nowrap ${bad ? 'text-[#c80f4c]' : ''}`}>
      {text.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
    </p>
  );
}

export default function TypographyPage() {
  return (
    <>
      <PageHeader
        title="字体"
        en="Typography"
        description="标题用 WDXL Lubrifont SC，正文用 MiSans，拉丁字母用 Allo。"
        actions={
          <ButtonLink to="/foundations/typography" variant="outline">
            App 与后台字阶
          </ButtonLink>
        }
      />

      <Section id="faces" title="四种字体">
        <Grid cols={2}>
          {FACES.map((f) => (
            <article key={f.name} className="flex min-w-0 flex-col overflow-hidden rounded-[24px] bg-[var(--ice)]">
              <div className="flex h-56 items-center px-6" style={{ background: f.plate, color: f.ink }}>
                <p lang={f.lang} className="text-[clamp(3.5rem,11cqi,5.75rem)] leading-[1.2] whitespace-nowrap" style={{ fontFamily: f.family, fontWeight: f.weight }}>
                  {f.sample}
                </p>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-[1.375rem] leading-snug font-semibold">{f.role}</h3>
                <p className="mt-1 text-[16px] font-medium">{f.name}</p>
                <p className="mt-2 mb-5 text-[16px] leading-[1.7] text-fg-secondary">{f.note}</p>
                <div className="mt-auto flex flex-wrap gap-2">
                  <ButtonAnchor href={f.source} target="_blank" rel="noopener noreferrer" size="sm">
                    字体来源
                  </ButtonAnchor>
                  <ButtonAnchor href={asset(f.license)} target="_blank" rel="noopener noreferrer" size="sm" variant="outline">
                    许可
                  </ButtonAnchor>
                </div>
              </div>
            </article>
          ))}
        </Grid>
        <Callout tone="warning">MiSans 按小米的许可协议使用：注明使用了 MiSans，不修改字形，不单独转发字体文件。其余三种是 SIL OFL 1.1。</Callout>
      </Section>

      <Section id="scale" title="字号阶梯" description="标题越短，字越大。画面标题随窗口宽度变，正文固定。">
        <div>
          {SCALE.map((s) => (
            <div key={s.role} className="grid items-center gap-x-6 gap-y-2 border-b border-[var(--line)] py-5 last:border-0 @min-[720px]:grid-cols-[minmax(0,1fr)_15rem]">
              <p className={s.face === '标题' ? 'display min-w-0' : 'min-w-0'} style={{ fontSize: s.px, lineHeight: s.line, fontWeight: s.face.includes('600') ? 600 : s.face.includes('500') ? 500 : 400 }}>
                {s.role}
              </p>
              <dl className="grid grid-cols-[3em_1fr] gap-x-3 text-[14px] leading-6 text-fg-secondary">
                <dt>电脑</dt>
                <dd className="text-fg-primary">{s.web}</dd>
                <dt>手机</dt>
                <dd className="text-fg-primary">{s.phone}</dd>
                <dt>行高</dt>
                <dd className="text-fg-primary">{s.line}</dd>
              </dl>
            </div>
          ))}
        </div>
      </Section>

      <Section id="breaks" title="中文标题断行" description="一行不超过 8 个字，一个标题最多两行。用逗号断，或者手动断。">
        <div className="grid gap-4">
          {BREAKS.map((b) => (
            <div key={b.rule} className="overflow-hidden rounded-[20px] bg-[var(--ice)]">
              <div className="grid grid-cols-2 gap-px">
                <div className="min-w-0 overflow-hidden bg-[#b8f2d6] p-4 @min-[560px]:p-6">
                  <p className="mb-4 text-[15px] font-semibold">这样断</p>
                  <Lines text={b.good} />
                </div>
                <div className="min-w-0 overflow-hidden bg-[#ffc6d5] p-4 @min-[560px]:p-6">
                  <p className="mb-4 text-[15px] font-semibold">不这样断</p>
                  <Lines text={b.bad} />
                </div>
              </div>
              <p className="px-5 py-3.5 text-[16px]">{b.rule}</p>
            </div>
          ))}
        </div>
        <DocTable
          caption="断行规则"
          head={
            <>
              <th className="w-36">场合</th>
              <th>规则</th>
            </>
          }
        >
          {[
            ['皮肤标语', '两行，每行 3 个字，不加标点。'],
            ['常设标语', '横排时两句并排，竖排时一句一行：隔山海 / 不隔网。'],
            ['区块标题', '4–8 个字，一行放得下就不断。'],
            ['中英混排', '中文和英文、数字之间留一个空格，英文单词不拆开。'],
            ['英文标题', '两行长度接近，不把 a、the、of 单独留在行尾。'],
          ].map(([k, v]) => (
            <tr key={k}>
              <td className="font-semibold">{k}</td>
              <td>{v}</td>
            </tr>
          ))}
        </DocTable>
      </Section>

      <Section id="numbers" title="数字">
        <div className="grid gap-4 @min-[640px]:grid-cols-2">
          <div className="rounded-[20px] bg-[#c9d0ff] p-6">
            <p className="display text-[clamp(3.5rem,12cqi,6rem)]">12.24</p>
            <p className="mt-3 text-[16px]">日期、年份、倒计时用标题字体。</p>
          </div>
          <div className="rounded-[20px] bg-[#ffd84d] p-6">
            <p className="text-[clamp(3.5rem,12cqi,6rem)] leading-[1.12] font-medium tnum">38 ms</p>
            <p className="mt-3 text-[16px]">价格、延迟、流量用 Allo，数字和单位之间留一个空格。</p>
          </div>
        </div>
      </Section>

      <Section id="files" title="字体文件">
        <SubSection title="字体栈">
          <CodeBlock code={STACK} lang="css" filename="fonts.css" />
        </SubSection>
        <SubSection title="裁字" description="网页只带用到的字。标题缺字会露出别的字体，发布前要检查。">
          <CodeBlock code={SUBSET} lang="bash" filename="terminal" />
        </SubSection>
      </Section>
    </>
  );
}
