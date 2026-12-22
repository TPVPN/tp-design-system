import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDownToLine, X } from 'lucide-react';
import { DocTable, PageHeader, Section } from '@/components/docs';
import { ButtonAnchor } from '@/components/docs/ButtonLink';
import { formatBytes } from '@/lib/assets';
import { Film } from '@/components/press/Film';
import { FILM_SECONDS } from '@/components/press/live';
import { LiveWorld } from '@/components/press/LiveWorld';
import { loadBird, PixelStage } from '@/components/press/PixelStage';
import { ACTS, develop, dotMask, giveWay, Plate, readStill, type Still } from '@/components/press/pixels';
import { SkinTabs, Tabs } from '@/components/press/ui';
import { fileUrl, inkOn, kitOf, paletteOf, skinOf, skinOn, SKINS, stillOf, useToday } from '@/components/press/data';
import './campaign.css';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (k: number) => clamp(k) ** 2 * (3 - 2 * clamp(k));

function useStills(...srcs: (string | undefined)[]) {
  const [all, setAll] = useState<(Still | null)[]>([]);
  const key = srcs.join('|');
  useEffect(() => {
    let on = true;
    void Promise.all(key.split('|').map((s) => (s ? readStill(s).catch(() => null) : null))).then((r) => on && setAll(r));
    return () => void (on = false);
  }, [key]);
  return all;
}
function useBird() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => void loadBird().then(setImg), []);
  return img;
}

/* ---- five shared actions ------------------------------------------------------------------------------------- */
const STILL = { width: 480, height: 288 };
function Develop({ skin }: { skin: string }) {
  const [a] = useStills(stillOf(skin));
  return (
    <PixelStage {...STILL} rest={2} label="画面从白纸上一点点印出来" draw={(ctx, t) => a && develop(ctx, a, clamp(((t + 1.4) % 4.4) / 1.3))} />
  );
}
function GiveWay({ skin }: { skin: string }) {
  const [a, b] = useStills(stillOf(skin), stillOf(skin, 'china'));
  return (
    <PixelStage
      {...STILL}
      rest={2.2}
      label="下一幅画面沿着松散的网点边缘盖上来"
      draw={(ctx, t) => {
        if (!a || !b) return;
        const u = t % 8, up = u < 4;
        giveWay(ctx, a, b, up ? 1 - ease((u - 0.6) / 2.8) : ease((u - 4.6) / 2.8), t);
      }}
    />
  );
}
/** The swallow flies to whichever mark is current: spring 26, damping 0.82, as on the site. */
function Bird({ skin }: { skin: string }) {
  const [a] = useStills(stillOf(skin, 'night'));
  const img = useBird();
  const s = useRef({ x: 60, y: 150, vx: 0, vy: 0, t: 0, face: 1 });
  const marks = [[96, 92], [252, 178], [398, 78]] as const;
  return (
    <PixelStage
      {...STILL}
      rest={1}
      label="燕子飞向正在读的段落"
      draw={(ctx, t) => {
        if (!a) return;
        develop(ctx, a, 1);
        const n = Math.floor(t / 2.4) % 3, [mx, my] = marks[n]!, b = s.current, c = 2 * Math.sqrt(26) * 0.82;
        const dt = Math.min(0.05, Math.max(0, t - b.t));
        b.t = t;
        b.vx += ((mx - b.x) * 26 - b.vx * c) * dt;
        b.vy += ((my - 26 + Math.sin(t * 1.7) * 4 - b.y) * 26 - b.vy * c) * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (Math.abs(b.vx) > 20) b.face = Math.sign(b.vx);
        marks.forEach(([x, y], i) => {
          ctx.fillStyle = '#0b0820';
          ctx.fillRect(x - 24, y - 9, 48, 18);
          ctx.fillStyle = i === n ? '#ffd84d' : '#ffffff';
          ctx.fillRect(x - 22, y - 7, 44, 14);
          ctx.fillStyle = '#0b0820';
          ctx.fillRect(x - 16, y - 3, i === n ? 32 : 24, 6);
        });
        if (!img) return;
        ctx.imageSmoothingEnabled = false;
        ctx.save();
        ctx.translate(Math.round(b.x), Math.round(b.y));
        ctx.scale(b.face, 1);
        ctx.drawImage(img, (Math.floor(t * 9) % 6) * 48, 0, 48, 40, -24, -20, 48, 40);
        ctx.restore();
      }}
    />
  );
}
function Fade({ skin }: { skin: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const p = paletteOf(skin);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let on = false;
    const io = new IntersectionObserver(([e]) => (on = e!.isIntersecting));
    io.observe(el);
    const from = performance.now();
    const timer = setInterval(() => {
      if (!on) return;
      const u = ((performance.now() - from) / 1000) % 5, k = u < 3.4 ? ease((u - 0.2) / 1.4) : 1 - ease((u - 3.4) / 1);
      const m = dotMask(k);
      el.style.maskImage = m;
      el.style.webkitMaskImage = m;
      el.style.opacity = k <= 0.03 ? '0' : '1';
    }, 50);
    return () => (clearInterval(timer), io.disconnect());
  }, []);
  return (
    <div className="fade-stage" style={{ background: p.dawn.sky[1], color: p.type }}>
      <p ref={ref} className="display">
        {skinOf(skin).slogan.map((r) => (
          <span key={r}>{r}</span>
        ))}
      </p>
    </div>
  );
}

function Action({ n, title, body, facts, children }: { n: number; title: string; body: string; facts: [string, string][]; children: ReactNode }) {
  return (
    <article className="action">
      <div className="action-stage">{children}</div>
      <div>
        <h3 className="display">
          <span className="tnum">{n}</span>
          {title}
        </h3>
        <p className="cap">{body}</p>
        <dl className="mini-specs">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd className="tnum">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

/* ---- seven verbs --------------------------------------------------------------------------------------------- */
interface Verb {
  body: string;
  /** Distance covered over one move, both 0..1 */
  curve: (k: number) => number;
  facts: [string, string][];
}
const VERBS: Record<string, Verb> = {
  飞: { body: '横穿画面，高低起伏很小。', curve: (k) => k, facts: [['速度', '每秒 20% 画面宽'], ['缓动', '匀速'], ['节奏', '每秒 9 次换帧，6.4 秒一趟']] },
  落: { body: '分远中近三层，各落各的，近处可以压过标题。', curve: (k) => k, facts: [['速度', '每秒 8.5%、5.5%、3.5% 画面高'], ['缓动', '匀速'], ['节奏', '不停，左右轻摆']] },
  绽: { body: '开得快，停一停，一点一点灭。', curve: (k) => 1 - 2 ** (-9 * k), facts: [['速度', '1.1 秒开满'], ['缓动', '先快后慢'], ['节奏', '12 秒一轮，六朵先后开']] },
  涌: { body: '从下往上漫，到位以后轻轻起伏。', curve: (k) => ease(k), facts: [['速度', '2.4 秒到位'], ['缓动', '慢进慢出'], ['节奏', '一次，之后 8 秒一呼吸']] },
  升: { body: '月亮离开山脊，灯跟着往上走。', curve: (k) => ease(Math.min(1, k * 1.15)), facts: [['速度', '月亮 4.6 秒，灯每秒约 1% 画面高'], ['缓动', '慢进慢出'], ['节奏', '月亮升一次，灯不停']] },
  飘: { body: '顺着风横着走，边走边翻。', curve: (k) => k + 0.045 * Math.sin(k * Math.PI * 4), facts: [['速度', '每秒 1%–3% 画面宽'], ['缓动', '匀速，叠一层摆动'], ['节奏', '12 秒摆一个来回']] },
  行: { body: '起步稍快，走稳以后一直往前。', curve: (k) => (1 - Math.exp(-k * 2.2)) / (1 - Math.exp(-2.2)), facts: [['速度', '5 秒走稳'], ['缓动', '指数收束'], ['节奏', '不停，船身 8 秒一起伏']] },
};
function Curve({ f, color }: { f: (k: number) => number; color: string }) {
  const d = Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${(4 + (i / 40) * 92).toFixed(1)} ${(56 - clamp(f(i / 40)) * 48).toFixed(1)}`).join('');
  return (
    <svg viewBox="0 0 100 60" className="curve" aria-hidden>
      <path d="M4 56H96M4 56V6" stroke="var(--line)" strokeWidth="1.5" fill="none" />
      <path d={d} stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
const VW = 200, VH = 120;
function VerbCard({ skin }: { skin: string }) {
  const s = skinOf(skin), v = VERBS[s.verb], act = ACTS[s.verb], palette = paletteOf(skin), img = useBird();
  const plate = useRef<Plate | null>(null);
  if (!act) return null;
  const color = palette.main[0]!;
  return (
    <li className="verb">
      <PixelStage
        width={VW}
        height={VH}
        rest={2.6}
        label={`${s.zh}：${s.verb}`}
        draw={(ctx, t) => {
          plate.current ??= new Plate(VW, VH, palette, { seed: 3 + s.id.length * 1.7 });
          act(ctx, plate.current, t, img);
        }}
      />
      <div className="verb-head">
        <b className="display" style={{ background: color, color: inkOn(color) }}>{s.verb}</b>
        <div>
          <h3 className="cap-title">{s.zh}</h3>
          {v && <p className="cap">{v.body}</p>}
        </div>
        {v && <Curve f={v.curve} color="var(--ink)" />}
      </div>
      {v && (
        <dl className="mini-specs">
          {v.facts.map(([k, x]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd className="tnum">{x}</dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}

/* ---- film timeline ------------------------------------------------------------------------------------------- */
const TRACKS: { name: string; from: number; to: number; note: string; rest?: number }[] = [
  { name: '画面显影', from: 0, to: 1.3, note: '白纸到满幅' },
  { name: '标题印出', from: 0.9, to: 2.3, note: '向上走 2% 画面高' },
  { name: '燕子横穿', from: 1.6, to: 8, note: '左进右出' },
  { name: '信息条', from: 2.2, to: 2.7, note: '淡入，之后不动', rest: 8 },
  { name: '镜头前推', from: 0, to: 8, note: '一路很慢，收尾停稳' },
];
function Timeline({ skin }: { skin: string }) {
  const [wide, setWide] = useState(false);
  const video = useRef<HTMLVideoElement | null>(null);
  const head = useRef<HTMLDivElement>(null);
  const bed = useRef<HTMLDivElement>(null);
  const set = useCallback((v: HTMLVideoElement | null) => void (video.current = v), []);
  const films = kitOf(skin).films;
  const hasWide = !!films['film-wide'], isWide = (wide || !films['film-tall']) && hasWide;
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const v = video.current;
      if (v && head.current) head.current.style.setProperty('--at', String(clamp(v.currentTime / FILM_SECONDS)));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const seek = (clientX: number) => {
    const r = bed.current!.getBoundingClientRect(), v = video.current;
    if (!v) return;
    v.currentTime = clamp((clientX - r.left) / r.width) * (FILM_SECONDS - 0.05);
    if (v.readyState === 0) v.load();
  };
  return (
    <>
      {hasWide && films['film-tall'] && <Tabs label="画幅" value={isWide ? 'w' : 't'} onChange={(v) => setWide(v === 'w')} items={[{ value: 't', name: '竖版' }, { value: 'w', name: '横版' }]} className="mt-2" />}
      <div className="timeline" data-wide={isWide || undefined}>
        <Film skin={skin} wide={isWide} onVideo={set} />
        <div className="tracks">
          <div className="tracks-scale tnum" aria-hidden>
            {Array.from({ length: FILM_SECONDS + 1 }, (_, i) => (
              <span key={i} style={{ left: `${(i / FILM_SECONDS) * 100}%` }}>{i}</span>
            ))}
          </div>
          <div ref={bed} className="tracks-bed" onPointerDown={(e) => seek(e.clientX)}>
            {TRACKS.map((t, i) => (
              <div key={t.name} className="track">
                <p>
                  <b>{t.name}</b>
                  <span className="tnum">{t.from}–{t.to} 秒</span>
                  <small>{t.note}</small>
                </p>
                <div>
                  <i style={{ left: `${(t.from / FILM_SECONDS) * 100}%`, width: `${((t.to - t.from) / FILM_SECONDS) * 100}%`, background: paletteOf(skin).main[i % 5] }} />
                  {t.rest && <i className="track-rest" style={{ left: `${(t.to / FILM_SECONDS) * 100}%`, width: `${((t.rest - t.to) / FILM_SECONDS) * 100}%`, '--c': paletteOf(skin).main[i % 5] } as CSSProperties} />}
                </div>
              </div>
            ))}
            <div ref={head} className="tracks-head" aria-hidden />
          </div>
        </div>
      </div>
    </>
  );
}

const NEVER: [string, string][] = [
  ['不抖', '画面、标题、信息条都不震动'],
  ['不弹', '到位就停，不回弹'],
  ['不闪', '每秒明暗变化不超过一次'],
  ['不转场', '不用推拉、翻页、缩放、模糊'],
  ['不叠动作', '同一时间只有一个主角在动'],
  ['不催', '没有倒计时、跑马灯、闪烁按钮'],
  ['不动正文', '信息条和二维码出来以后不再动'],
  ['不带声音自动播放', '声音由人点开'],
];

export default function MotionPage() {
  const today = useToday();
  const [skin, setSkin] = useState('xmas');
  useEffect(() => {
    if (today) setSkin(SKINS.includes(skinOn(today)) ? skinOn(today).id : 'base');
  }, [today]);
  const filmed = useMemo(() => SKINS.filter((s) => Object.keys(kitOf(s.id).films).length), []);
  const [film, setFilm] = useState(filmed[0]?.id ?? 'base');
  useEffect(() => {
    if (filmed.some((s) => s.id === skin)) setFilm(skin);
  }, [skin, filmed]);
  const travel = useCallback((t: number) => 0.5 - 0.5 * Math.cos((t - 2) * 0.24), []);
  return (
    <>
      <PageHeader title="动效标准" en="Motion" description="五个动作全系列共用，每套皮肤再加一个自己的动词。慢，顺，有重量。" />

      <Section id="shared" title="五个共用动作">
        <SkinTabs value={skin} onChange={setSkin} className="mb-8" />
        <div className="actions">
          <Action n={1} title="网点显影" body="画面从白纸上印出来。先出大片，再补细处。" facts={[['时长', '网页 1.1 秒，短片 1.3 秒'], ['用在', '首次出现，换皮肤']]}>
            <Develop skin={skin} />
          </Action>
          <Action n={2} title="江上推进" body="镜头沿江往前，跟着滚动走。手停下来，它也停。" facts={[['距离', '一屏走 20 米，高度从 7.4 降到 5'], ['跟手', '不加惯性，不自动滚动']]}>
            <LiveWorld skin={skin} travel={travel} label="镜头沿江前推" className="!rounded-none" />
          </Action>
          <Action n={3} title="燕子引路" body="读到哪里，燕子停在哪里。一页只有一只。" facts={[['换帧', '每秒 9 次，共 6 帧'], ['弹簧', '刚度 26，阻尼 0.82']]}>
            <Bird skin={skin} />
          </Action>
          <Action n={4} title="世界交替" body="下一幅画从下面盖上来，边缘是散开的网点。" facts={[['边缘', '高 190 px，左右起伏 35%'], ['驱动', '跟着滚动，不计时']]}>
            <GiveWay skin={skin} />
          </Action>
          <Action n={5} title="文字化成网点" body="标题和段标题逐点出现，逐点消失。" facts={[['层次', '17 级，每点 3 px'], ['时长', '标题 1.4 秒，段标题 0.6 秒']]}>
            <Fade key={skin} skin={skin} />
          </Action>
        </div>
      </Section>

      <Section id="verbs" title="一套皮肤一个动词">
        <ul className="verbs">
          {SKINS.map((s) => (
            <VerbCard key={s.id} skin={s.id} />
          ))}
        </ul>
      </Section>

      {filmed.length > 0 && (
        <Section id="film" title="八秒短片">
          <SkinTabs value={film} onChange={setFilm} skins={filmed} />
          <Timeline skin={film} />
          <p className="note mt-4">各套皮肤可以把主角登场放进前四秒，信息条的时间不变。</p>
        </Section>
      )}

      <Section id="specs" title="规格">
        <DocTable caption="动效规格" head={<><th>用途</th><th>画幅</th><th>帧率</th><th>时长</th><th>格式</th></>}>
          <tr><td className="font-semibold whitespace-nowrap">竖版短片</td><td className="tnum">1080×1920</td><td className="tnum">24</td><td>8 秒，循环</td><td>MP4，H.264，无声</td></tr>
          <tr><td className="font-semibold whitespace-nowrap">横版短片</td><td className="tnum">1920×1080</td><td className="tnum">24</td><td>8 秒，循环</td><td>MP4，H.264，无声</td></tr>
          <tr><td className="font-semibold whitespace-nowrap">公众号动图</td><td className="tnum">640×360</td><td className="tnum">10</td><td>8 秒，循环</td><td>GIF，48 色</td></tr>
          <tr><td className="font-semibold whitespace-nowrap">网页实时画面</td><td>跟随窗口</td><td className="tnum">最高 60</td><td>离开屏幕就停</td><td>WebGL，配一张静帧</td></tr>
        </DocTable>
      </Section>

      <Section id="calm" title="减少动态效果">
        <div className="calm">
          <figure>
            <LiveWorld skin={skin} title className="!rounded-[14px]" />
            <figcaption>默认</figcaption>
          </figure>
          <figure>
            <div className="calm-still" style={{ color: paletteOf(skin).type }}>
              <img src={stillOf(skin)} alt={`${skinOf(skin).zh}静帧`} loading="lazy" />
              <p className="display">{skinOf(skin).slogan.map((r) => <span key={r}>{r}</span>)}</p>
            </div>
            <figcaption>系统打开「减少动态效果」以后</figcaption>
          </figure>
        </div>
        <div className="rules">
          <div><h3 className="cap-title">停在完整的一帧</h3><p className="cap">画面、标题、主角都在，和动的时候同一个构图。</p></div>
          <div><h3 className="cap-title">不跑实时画面的时候</h3><p className="cap">没有 WebGL、显卡太慢、省流量，都用静帧。正文和按钮不变。</p></div>
          <div><h3 className="cap-title">循环超过五秒</h3><p className="cap">给一个暂停按钮，44×44，放右下角。</p></div>
          <div><h3 className="cap-title">短片不自动下载</h3><p className="cap">先放封面图，点了再加载。</p></div>
        </div>
      </Section>

      <Section id="never" title="不做">
        <ul className="never">
          {NEVER.map(([a, b]) => (
            <li key={a}>
              <X aria-hidden strokeWidth={3} />
              <b>{a}</b>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </Section>

      {filmed.length > 0 && (
        <Section id="download" title="下载">
          <ul className="packs packs-film">
            {filmed.map((s) => (
              <li key={s.id}>
                <h3 className="display">{s.zh}</h3>
                <div className="flex flex-wrap gap-2.5">
                  {Object.entries(kitOf(s.id).films).map(([name, f]) => (
                    <ButtonAnchor key={name} href={fileUrl(f)} download={`tp-${s.id}-${name.replace('film-', '')}.mp4`} variant="outline" size="sm">
                      <ArrowDownToLine aria-hidden />
                      {name === 'film-tall' ? '竖版' : '横版'}
                      <span className="opacity-80 tnum">{formatBytes(f.bytes)}</span>
                    </ButtonAnchor>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
