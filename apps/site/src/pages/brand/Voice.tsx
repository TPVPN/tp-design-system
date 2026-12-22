import { useState } from 'react';
import { Check, Globe, House, User, X } from 'lucide-react';
import { Button, ConnectionButton, SearchBar, TabBar, ToggleGroup, ToggleGroupItem } from '@tpvpn/ui';
import { ButtonLink, Callout, DocTable, Grid, PageHeader, Preview, Section, SubSection } from '@/components/docs';

/* ---- Slogan and names --------------------------------------------------- */

const SLOGANS: { lang: string; name: string; lines: [string, string]; plate: string }[] = [
  { lang: 'zh-CN', name: '简体中文', lines: ['隔山海，', '不隔网。'], plate: '#ffd3df' },
  { lang: 'zh-HK', name: '繁體中文', lines: ['隔山海，', '不隔網。'], plate: '#ffc24d' },
  { lang: 'en', name: 'English', lines: ['Oceans away,', 'still connected.'], plate: '#bfe0ff' },
  { lang: 'es', name: 'Español', lines: ['Lejos en el mapa,', 'cerca en la red.'], plate: '#c3f59a' },
  { lang: 'hi', name: 'हिन्दी', lines: ['समुद्र पार भी', 'कनेक्टेड रहें'], plate: '#e2d1ff' },
];

const NAMES: [string, string, string][] = [
  ['产品名，中文', 'TP 加速器', 'TP加速器、TP 加速 VPN、TP VPN 加速器'],
  ['产品名，其他语言', 'TP VPN', 'TPVPN、Tp Vpn、TP Accelerator'],
  ['第二次提到', 'TP', '小 TP、TP 君'],
  ['网址', 'tpvpn.com', 'www.TPVPN.com、https://tpvpn.com/'],
  ['称呼用户', '你', '您、亲、小伙伴'],
];

/* ---- Sentences ----------------------------------------------------------- */

const REWRITES: { bad: string; good: string; rule: string }[] = [
  { bad: '我们致力于为海外华人提供高速稳定的一站式网络解决方案。', good: '人在海外，用 TP。', rule: '谁，做什么。' },
  { bad: '一键开启极致流畅的追剧体验，让精彩永不掉线！', good: '在海外追剧、听歌、购物。', rule: '写动作，不写感受。' },
  { bad: '采用先进的智能算法，为您匹配全球最快节点。', good: '智能选路，自动连接。', rule: '一句一件事。' },
  { bad: '不只是加速器，更是您与家的桥梁。', good: '离家再远，一连就到。', rule: '不写「不只是……更是……」。' },
  { bad: '我们非常重视您的隐私安全。', good: '不记录上网内容。', rule: '直接写做法。' },
];

const BANNED: { group: string; words: string[] }[] = [
  { group: '空话', words: ['赋能', '极致', '无缝', '守护', '一站式', '全方位', '生态', '闭环', '解锁新体验', '重新定义'] },
  { group: '绝对化', words: ['最快', '最稳', '100%', '永不', '零延迟', '绝对安全', '军事级', '完全匿名'] },
  { group: '套话', words: ['致力于', '不仅……更……', '无论……都……', '想象一下', '在这个时代', '让……成为可能'] },
  { group: '客服腔', words: ['亲', '小伙伴', '家人们', '哦～', '啦', '！！！'] },
];

/* ---- Claims -------------------------------------------------------------- */

const CAN: [string, string][] = [
  ['节点', '自有节点覆盖亚洲、欧洲与美洲。'],
  ['选路', '综合延迟、负载与丢包，自动选出最优线路。'],
  ['加密', '设备密钥在本机生成，私钥不离开你的设备。'],
  ['隐私', '浏览内容、DNS 查询与目的地址，一律不收集。'],
  ['设备', '标准会员 2 台，高级会员 6 台。'],
  ['试用', '符合条件的新账号可免费试用 3 天。'],
  ['平台', 'Android、iPhone 与 iPad。'],
];

const CANNOT: [string, string][] = [
  ['速度', '不写提速倍数、延迟数字、「最快」。'],
  ['可用率', '不写 99.9%、「永不掉线」。'],
  ['解锁', '不写能看某个平台、某部剧、某个地区的内容。'],
  ['平台关系', '不写与应用、游戏、支付方合作，除非有书面授权。'],
  ['隐私', '不写「零日志」「完全匿名」。连接时间、节点与流量按公开期限保留。'],
  ['审计', '独立审计完成前，不写「已通过审计」。'],
  ['未上线', '不写电脑版、路由器和电视。'],
  ['地区', '不面向中国内地用户宣传。'],
];

/* ---- Dates --------------------------------------------------------------- */

const SEASONS: [string, string, string, string][] = [
  ['圣诞', '12.24', '平安夜，报平安', 'Merry Christmas'],
  ['元旦', '01.01', '跨时区，跨新年', 'Happy New Year'],
  ['春节', '正月初一', '隔万里，也团圆', 'Lunar New Year'],
  ['元宵', '正月十五', '灯万盏，月一轮', 'Lantern Festival'],
  ['春日', '不写日期', '春风度，万重山', 'Spring'],
  ['广交会', '04.15', '通四海，达五洲', 'Canton Fair'],
];

const NUMBERS: [string, string][] = [
  ['日期', '海报写 12.24、01.01，正文写 12 月 24 日，不写 12/24。'],
  ['农历', '写正月初一、正月十五，不写成 1.1、1.15。'],
  ['时区', '活动截止时间写明城市：香港时间 1 月 5 日 24:00。'],
  ['数字', '用阿拉伯数字：2 台、3 天、30 天。'],
  ['单位', '数字和单位之间留一个空格：38 ms、12.4 GB。'],
  ['空格', '中文和英文、数字之间留一个空格：用 TP、支持 iPhone。'],
  ['标点', '中文用全角标点。省略号用一个「…」。标语不用感叹号。'],
];

/* ---- Interface strings ---------------------------------------------------- */

type Locale = 'zh-CN' | 'en' | 'zh-HK' | 'es' | 'hi';
const LOCALES: { id: Locale; label: string; name: string }[] = [
  { id: 'zh-CN', label: '简', name: '简体中文' },
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'zh-HK', label: '繁', name: '繁體中文（香港）' },
  { id: 'es', label: 'ES', name: 'Español' },
  { id: 'hi', label: 'HI', name: 'हिन्दी' },
];

interface CopyRow {
  key: string;
  label: string;
  strings: Record<Locale, string>;
}

/** Source: docs/12-voice-and-i18n.md §6. */
const COPY_ROWS: CopyRow[] = [
  { key: 'connect', label: '连接', strings: { 'zh-CN': '连接', en: 'Connect', 'zh-HK': '連線', es: 'Conectar', hi: 'कनेक्ट करें' } },
  { key: 'connecting', label: '连接中', strings: { 'zh-CN': '连接中…', en: 'Connecting…', 'zh-HK': '連線中…', es: 'Conectando…', hi: 'कनेक्ट हो रहा है…' } },
  { key: 'connected', label: '已连接', strings: { 'zh-CN': '已连接', en: 'Connected', 'zh-HK': '已連線', es: 'Conectado', hi: 'कनेक्टेड' } },
  { key: 'disconnect', label: '断开连接', strings: { 'zh-CN': '断开连接', en: 'Disconnect', 'zh-HK': '中斷連線', es: 'Desconectar', hi: 'डिस्कनेक्ट करें' } },
  { key: 'nodes', label: '节点', strings: { 'zh-CN': '节点', en: 'Nodes', 'zh-HK': '節點', es: 'Nodos', hi: 'नोड' } },
  { key: 'me', label: '我的', strings: { 'zh-CN': '我的', en: 'Me', 'zh-HK': '我的', es: 'Perfil', hi: 'मेरा' } },
  { key: 'search.placeholder', label: '搜索占位', strings: { 'zh-CN': '搜索国家、城市或节点', en: 'Search countries, cities or nodes', 'zh-HK': '搜尋國家、城市或節點', es: 'Buscar países, ciudades o nodos', hi: 'देश, शहर या नोड खोजें' } },
  { key: 'error.retry', label: '连接失败重试', strings: { 'zh-CN': '连接失败，请重试', en: "Couldn't connect. Try again.", 'zh-HK': '連線失敗，請重試', es: 'No se pudo conectar. Inténtalo de nuevo.', hi: 'कनेक्ट नहीं हो सका। फिर से कोशिश करें।' } },
  { key: 'plans', label: '套餐', strings: { 'zh-CN': '套餐', en: 'Plans', 'zh-HK': '套餐', es: 'Planes', hi: 'प्लान' } },
  { key: 'redeem.code', label: '兑换码', strings: { 'zh-CN': '兑换码', en: 'Redeem code', 'zh-HK': '兌換碼', es: 'Código de canje', hi: 'रिडीम कोड' } },
  { key: 'invite', label: '邀请好友', strings: { 'zh-CN': '邀请好友', en: 'Invite friends', 'zh-HK': '邀請好友', es: 'Invitar amigos', hi: 'दोस्तों को आमंत्रित करें' } },
];

const HOME_LABEL: Record<Locale, string> = { 'zh-CN': '首页', en: 'Home', 'zh-HK': '首頁', es: 'Inicio', hi: 'होम' };

const t = (key: string, locale: Locale) => COPY_ROWS.find((r) => r.key === key)?.strings[locale] ?? '';

/* ---- Pieces --------------------------------------------------------------- */

function LocalizedMock({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('home');
  const [connected, setConnected] = useState(true);
  return (
    <div lang={locale} className="mx-auto flex w-full max-w-[22rem] flex-col overflow-hidden rounded-2xl border border-border-default bg-bg-canvas shadow-level-2">
      <div className="flex flex-col items-center gap-5 px-5 pt-8 pb-6">
        <ConnectionButton
          state={connected ? 'connected' : 'disconnected'}
          label={connected ? t('connected', locale) : t('connect', locale)}
          elapsed={connected ? '00:12:36' : undefined}
          onClick={() => setConnected((c) => !c)}
        />
        <Button variant={connected ? 'secondary' : 'primary'} size="sm" onClick={() => setConnected((c) => !c)}>
          {connected ? t('disconnect', locale) : t('connect', locale)}
        </Button>
        <SearchBar value={query} onChange={setQuery} placeholder={t('search.placeholder', locale)} aria-label={t('search.placeholder', locale)} />
      </div>
      <TabBar
        active={tab}
        onChange={setTab}
        items={[
          { key: 'home', label: HOME_LABEL[locale], icon: House },
          { key: 'nodes', label: t('nodes', locale), icon: Globe },
          { key: 'me', label: t('me', locale), icon: User },
        ]}
      />
    </div>
  );
}

function Pairs({ rows, ok }: { rows: [string, string][]; ok: boolean }) {
  const Icon = ok ? Check : X;
  return (
    <div className="min-w-0 rounded-[20px] p-5 @min-[560px]:p-6" style={{ background: ok ? '#b8f2d6' : '#ffc6d5' }}>
      <h3 className="mb-3 flex items-center gap-2.5 text-[1.25rem] font-semibold">
        <span className="flex size-7 items-center justify-center rounded-[8px] bg-[var(--ink)] text-white" aria-hidden>
          <Icon className="size-4.5" strokeWidth={3} />
        </span>
        {ok ? '可以写' : '不能写'}
      </h3>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[5em_1fr] gap-3 border-t border-[rgb(11_8_32/0.18)] py-3 text-[16px] leading-[1.65]">
            <dt className="font-semibold">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---- Page ----------------------------------------------------------------- */

export default function VoicePage() {
  const [locale, setLocale] = useState<Locale>('zh-CN');

  return (
    <>
      <PageHeader
        title="语调与文案"
        en="Voice"
        description="短句，说人话。只写事实，不解释，不夸自己。"
        actions={
          <ButtonLink to="/patterns/connection" variant="outline">
            连接流程文案
          </ButtonLink>
        }
      />

      <Section id="slogan" title="标语">
        <div className="grid gap-3 @min-[640px]:grid-cols-2">
          {SLOGANS.map((s, i) => (
            <div key={s.lang} className={i === 0 ? 'rounded-[20px] p-6 @min-[640px]:col-span-2 @min-[640px]:p-8' : 'rounded-[20px] p-6'} style={{ background: s.plate }}>
              <p
                lang={s.lang}
                className={i === 0 ? 'display text-[clamp(3.5rem,14cqi,8rem)]' : 'display text-[clamp(1.875rem,5.4cqi,2.75rem)]'}
                style={s.lang === 'hi' ? { fontFamily: 'var(--font-devanagari)', fontWeight: 500, lineHeight: 1.35 } : undefined}
              >
                {s.lines[0]}
                <br />
                {s.lines[1]}
              </p>
              <p lang={s.lang} className="mt-4 text-[15px] font-medium">
                {s.name}
              </p>
            </div>
          ))}
        </div>
        <Callout tone="info">
          <p>海报和首屏上不加标点，两行各 3 个字。写进正文时加逗号和句号。</p>
          <p>节日期间用当季标语，见「节日皮肤库」。不同时出现两句标语。</p>
        </Callout>
      </Section>

      <Section id="names" title="名称">
        <DocTable
          caption="名称写法"
          head={
            <>
              <th className="w-40">场合</th>
              <th className="w-40">写法</th>
              <th>不这样写</th>
            </>
          }
        >
          {NAMES.map(([k, good, bad]) => (
            <tr key={k}>
              <td className="font-semibold">{k}</td>
              <td className="text-[17px] font-semibold">{good}</td>
              <td className="text-fg-secondary">{bad}</td>
            </tr>
          ))}
        </DocTable>
      </Section>

      <Section id="sentences" title="短句" description="标题 4–8 个字。说明一到两句，每句不超过 20 个字。">
        <ul className="grid gap-3">
          {REWRITES.map((r) => (
            <li key={r.good} className="grid gap-x-8 gap-y-2 rounded-[20px] bg-[var(--ice)] p-5 @min-[640px]:grid-cols-[1fr_1fr] @min-[640px]:items-center @min-[640px]:p-6">
              <p className="text-[16px] leading-[1.7] text-fg-secondary line-through decoration-[#c80f4c] decoration-2">{r.bad}</p>
              <div>
                <p className="display text-[clamp(1.625rem,4.6cqi,2.125rem)]">{r.good}</p>
                <p className="mt-1.5 text-[15px] text-fg-secondary">{r.rule}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="banned" title="禁用词">
        <Grid cols={2}>
          {BANNED.map((b) => (
            <div key={b.group} className="ice-tile p-5">
              <h3 className="mb-3 text-[1.25rem] font-semibold">{b.group}</h3>
              <ul className="flex flex-wrap gap-2">
                {b.words.map((w) => (
                  <li key={w} className="rounded-[8px] bg-white px-2.5 py-1 text-[16px] line-through decoration-[#c80f4c] decoration-2">
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Grid>
      </Section>

      <Section id="claims" title="能写和不能写" description="能写的内容以官网当前页面为准。官网没写，海报、公众号和商店页也不写。">
        <div className="grid gap-3 @min-[720px]:grid-cols-2">
          <Pairs rows={CAN} ok />
          <Pairs rows={CANNOT} ok={false} />
        </div>
      </Section>

      <Section id="dates" title="节日与日期">
        <DocTable
          caption="节日说法"
          head={
            <>
              <th>节日</th>
              <th>海报日期</th>
              <th>标语</th>
              <th>英文</th>
            </>
          }
        >
          {SEASONS.map(([a, b, c, d]) => (
            <tr key={a}>
              <td className="font-semibold">{a}</td>
              <td>{b}</td>
              <td>{c}</td>
              <td lang="en">{d}</td>
            </tr>
          ))}
        </DocTable>
        <Callout tone="warning">英文写 Lunar New Year，不写 Chinese New Year。中文不写「祝您」。广交会日期以当届公布为准。</Callout>
        <SubSection title="数字与标点">
          <DocTable
            caption="数字与标点"
            head={
              <>
                <th className="w-24">项目</th>
                <th>写法</th>
              </>
            }
          >
            {NUMBERS.map(([k, v]) => (
              <tr key={k}>
                <td className="font-semibold">{k}</td>
                <td>{v}</td>
              </tr>
            ))}
          </DocTable>
        </SubSection>
      </Section>

      <Section id="ui-copy" title="五语言界面文案" description="繁体用香港说法（連線、搜尋、網絡），西语用 tú，印地语按钮用敬语。">
        <Preview
          background="canvas"
          label="多语言界面预览"
          toolbar={
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              spacing={2}
              value={locale}
              onValueChange={(v) => v && setLocale(v as Locale)}
              aria-label="选择语言"
            >
              {LOCALES.map((l) => (
                <ToggleGroupItem key={l.id} value={l.id} aria-label={l.name}>
                  {l.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          }
        >
          <LocalizedMock key={locale} locale={locale} />
        </Preview>
        <DocTable
          caption="五语言 UI 文案对照"
          head={
            <>
              <th className="w-28">键</th>
              <th>zh-CN</th>
              <th>en</th>
              <th>zh-HK</th>
              <th>es</th>
              <th>hi</th>
            </>
          }
        >
          {COPY_ROWS.map((r) => (
            <tr key={r.key}>
              <td>
                <p className="font-medium text-fg-primary">{r.label}</p>
                <p className="font-mono text-[11px] text-fg-muted">{r.key}</p>
              </td>
              <td className="text-fg-primary" lang="zh-CN">
                {r.strings['zh-CN']}
              </td>
              <td className="text-fg-primary" lang="en">
                {r.strings.en}
              </td>
              <td className="text-fg-primary" lang="zh-HK">
                {r.strings['zh-HK']}
              </td>
              <td className="text-fg-primary" lang="es">
                {r.strings.es}
              </td>
              <td className="text-fg-primary" lang="hi">
                {r.strings.hi}
              </td>
            </tr>
          ))}
        </DocTable>
      </Section>
    </>
  );
}
