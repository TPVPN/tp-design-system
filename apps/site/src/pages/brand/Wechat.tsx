import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowDownToLine, Check, Copy } from 'lucide-react';
import { DocTable, PageHeader, Section, SubSection } from '@/components/docs';
import { ButtonAnchor } from '@/components/docs/ButtonLink';
import { asset, formatBytes } from '@/lib/assets';
import { FORMATS } from '@/components/press/source';
import { Print, SkinTabs, Tabs } from '@/components/press/ui';
import { fileUrl, inkOn, kitOf, paletteOf, printedIn, skinOf, skinOn, SKINS, useToday, wordsOf } from '@/components/press/data';
import './campaign.css';

const DOC = 'https://developers.weixin.qq.com/doc/subscription/api/draftbox/draftmanage/api_draft_add.html';

/* ---- cover --------------------------------------------------------------------------------------------------- */
function Cover({ skin }: { skin: string }) {
  const kit = kitOf(skin).files, words = wordsOf(skin);
  const cover = kit['wechat-cover'], thumb = kit['wechat-thumb'];
  if (!cover) return null;
  const name = `${words?.lead ?? skinOf(skin).slogan.join('，')}`;
  return (
    <>
      <div className="cover">
        <Print skin={skin} format="wechat-cover" eager />
        <div className="cover-cut" style={{ left: 0 }}><span>转发时裁掉</span></div>
        <div className="cover-cut" style={{ right: 0 }}><span>转发时裁掉</span></div>
        <div className="cover-square"><span className="tnum">383×383</span></div>
        <div className="cover-size tnum"><span>900×383</span></div>
      </div>
      <div className="uses">
        <figure>
          <div className="chat-list">
            <div className="chat-head">
              <Print skin={skin} format="wechat-cover" />
              <p>{name}</p>
            </div>
            {[0, 1].map((i) => (
              <div key={i} className="chat-item">
                <p>{['三步连上家里的网', '一个账号能用几台设备'][i]}</p>
                {thumb && <img src={fileUrl(thumb)} alt="" loading="lazy" />}
              </div>
            ))}
          </div>
          <figcaption>消息列表：头条 2.35:1，次条 1:1</figcaption>
        </figure>
        <figure>
          <div className="chat-room">
            <div className="chat-card">
              <b>{name}</b>
              <div>
                <p>{words?.body.split('\n')[0]}</p>
                {thumb && <img src={fileUrl(thumb)} alt="" loading="lazy" />}
              </div>
              <small>TP 加速器</small>
            </div>
            <div className="chat-card" data-crop>
              <b>{name}</b>
              <div>
                <p>{words?.body.split('\n')[0]}</p>
                <img src={fileUrl(cover)} alt="" loading="lazy" className="object-cover" />
              </div>
              <small>TP 加速器</small>
            </div>
          </div>
          <figcaption>转发卡片：上面单独设了 1:1 封面，下面用头图中间裁出来的</figcaption>
        </figure>
      </div>
    </>
  );
}

/* ---- title check --------------------------------------------------------------------------------------------- */
const LOUD = ['最', '第一', '唯一', '永久', '100%', '百分百', '零延迟', '秒开', '无限速', '必看', '速看', '震惊', '揭秘', '绝了', '解锁', '全网', '免费', '！！', '!!'];
function TitleCheck() {
  const [text, setText] = useState('平安夜，给家里报个平安');
  const n = [...text].length, loud = LOUD.filter((w) => text.includes(w));
  const verdict = !n ? '写一个标题' : n > 32 ? '超过 32 字，后台存不进去' : loud.length ? `去掉「${loud.join('」「')}」` : n > 20 ? '超过 20 字，列表里会折行或截断' : n < 6 ? '太短，再说清楚一点' : '可以用';
  const ok = verdict === '可以用';
  return (
    <div className="title-check">
      <label htmlFor="wx-title" className="cap-title">试一个标题</label>
      <input id="wx-title" value={text} onChange={(e) => setText(e.target.value)} maxLength={80} autoComplete="off" />
      <p aria-live="polite" data-ok={ok || undefined}>
        <span className="tnum">{n} 字</span>
        {verdict}
      </p>
    </div>
  );
}

/* ---- article template ---------------------------------------------------------------------------------------- */
const inner = (html: string) => html.match(/<!--article-->([\s\S]*)<!--\/article-->/)?.[1] ?? html;
/** Puts the skin's own pictures in the marked places, for the preview only. */
function filled(html: string, skin: string) {
  const files = kitOf(skin).files;
  const src: Record<string, string | undefined> = {
    'wechat-motion.gif': files.wide && fileUrl(files.wide),
    'wechat-divider.png': files['wechat-divider'] && fileUrl(files['wechat-divider']),
    'wechat-follow.png': files['wechat-follow'] && fileUrl(files['wechat-follow']),
    '正文配图.png': files['wechat-cover'] && fileUrl(files['wechat-cover']),
  };
  return html.replace(/<!--slot:(.+?)-->([\s\S]*?)<!--\/slot-->/g, (whole, name: string, box: string) => {
    const at = src[name];
    const margin = box.match(/margin:([^;"]+)/)?.[1] ?? '0 0 24px';
    return at ? `<img src="${location.origin}${at}" alt="" style="display:block;width:100%;height:auto;margin:${margin};border-radius:12px">` : whole;
  });
}
async function copyRich(html: string): Promise<boolean> {
  const plain = html.replace(/<\/(p|section)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\n{2,}/g, '\n').trim();
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([plain], { type: 'text/plain' }) })]);
    return true;
  } catch {
    // Older browsers: select a copy of it on the page.
    const box = document.createElement('div');
    box.innerHTML = html;
    box.style.cssText = 'position:fixed;left:-9999px;top:0;width:640px;background:#fff';
    document.body.append(box);
    const range = document.createRange(), sel = getSelection()!;
    range.selectNodeContents(box);
    sel.removeAllRanges();
    sel.addRange(range);
    const ok = document.execCommand('copy');
    sel.removeAllRanges();
    box.remove();
    return ok;
  }
}
function Template({ skin, onSkin }: { skin: string; onSkin: (id: string) => void }) {
  const [html, setHtml] = useState('');
  const [view, setView] = useState<'done' | 'blank'>('done');
  const [said, setSaid] = useState<'' | 'rich' | 'code' | 'no'>('');
  const timer = useRef(0);
  const file = kitOf(skin).article;
  useEffect(() => {
    if (!file) return;
    let on = true;
    fetch(fileUrl(file))
      .then((r) => (r.ok ? r.text() : ''))
      .then((t) => on && setHtml(t))
      .catch(() => on && setHtml(''));
    return () => void (on = false);
  }, [file]);
  const doc = useMemo(() => {
    if (!html) return '';
    const body = view === 'done' ? filled(inner(html), skin) : inner(html);
    return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="margin:0;padding:18px 16px 40px;background:#fff;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei','Noto Sans SC',sans-serif">${body}</body>`;
  }, [html, view, skin]);
  const say = (s: typeof said) => {
    setSaid(s);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid(''), 2200);
  };
  const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? '', digest = html.match(/name="description" content="(.*?)"/)?.[1] ?? '';
  return (
    <>
      <SkinTabs value={skin} onChange={onSkin} skins={SKINS.filter((s) => kitOf(s.id).article)} />
      <div className="tpl">
        <div className="phone">
          <div className="phone-bar">
            <span className="tnum">9:41</span>
            <span>TP 加速器</span>
          </div>
          <div className="phone-title">
            <h3>{title}</h3>
            <p>TP 加速器</p>
          </div>
          <iframe title={`${skinOf(skin).zh}文章预览`} srcDoc={doc} sandbox="" />
        </div>
        <div className="tpl-side">
          <Tabs label="预览" value={view} onChange={setView} items={[{ value: 'done', name: '看成品' }, { value: 'blank', name: '看占位' }]} />
          <dl className="specs mt-5">
            <div><dt>标题</dt><dd>{title}</dd></div>
            <div><dt>摘要</dt><dd>{digest}</dd></div>
          </dl>
          <ol className="numbered">
            <li>点「复制全文」，到公众号编辑器里粘贴。</li>
            <li>选中占位块，删掉，换成上传后的图。</li>
            <li>改字，手机预览，再群发。</li>
          </ol>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button type="button" className="btn" disabled={!html} onClick={() => void copyRich(inner(html)).then((ok) => say(ok ? 'rich' : 'no'))}>
              {said === 'rich' ? <Check aria-hidden /> : <Copy aria-hidden />}
              {said === 'rich' ? '已复制，去粘贴' : '复制全文'}
            </button>
            {file && (
              <ButtonAnchor href={fileUrl(file)} download={`tp-${skin}-wechat-article.html`} variant="outline">
                <ArrowDownToLine aria-hidden />
                HTML
              </ButtonAnchor>
            )}
          </div>
          <p className="note mt-3" aria-live="polite">{said === 'no' ? '浏览器没有放行剪贴板。下载 HTML，用浏览器打开，全选后复制。' : '\u00a0'}</p>
        </div>
      </div>
    </>
  );
}

/* ---- page ---------------------------------------------------------------------------------------------------- */
const COLUMNS: { name: string; title: string; digest: string }[] = [
  { name: '节日', title: '平安夜，给家里报个平安', digest: '圣诞假期，和家里连着过。' },
  { name: '上手', title: '三步连上家里的网', digest: '下载，登录，点连接。' },
  { name: '更新', title: '这次更新改了三处', digest: '节点列表加了国旗，另外修了两个问题。' },
  { name: '问答', title: '一个账号能用几台设备', digest: '标准会员 2 台，高级会员 6 台。' },
  { name: '通知', title: '东京节点周三凌晨维护', digest: '北京时间两点到四点，换其他城市照常用。' },
];
const PAIRS: [string, string, string][] = [
  ['人没到家，拜年先到', '震惊！海外华人过年竟然都在用它', '不吊胃口，直接说事'],
  ['一个账号能用几台设备', '史上最强多设备方案，速看', '不用「最」，不催人'],
  ['东京节点周三凌晨维护', '重要通知！！请所有用户务必查看', '标题里写清楚什么事、什么时候'],
  ['回国追剧，选「回国」场景', '全网影视一键解锁，永久零卡顿', '不承诺速度，不承诺能看什么'],
];

export default function WechatPage() {
  const today = useToday();
  const [skin, setSkin] = useState('xmas');
  useEffect(() => {
    if (today) setSkin(kitOf(skinOn(today).id).files['wechat-cover'] ? skinOn(today).id : 'base');
  }, [today]);
  const accent = paletteOf(skin).main[0]!;
  const covers = printedIn('wechat-cover');
  return (
    <>
      <PageHeader title="公众号标准" en="WeChat" description="头图、次图、正文、文末卡。模板可以直接粘贴进公众号编辑器。" />

      <Section id="cover" title="封面">
        <SkinTabs value={skin} onChange={setSkin} skins={covers} className="mb-5" />
        <Cover skin={skin} />
        <div className="rules">
          <div><h3 className="cap-title">两张封面都设</h3><p className="cap">头图用 wechat-cover，1:1 用 wechat-thumb。只传一张，转发时标题会被切断。</p></div>
          <div><h3 className="cap-title">封面里不放标识</h3><p className="cap">列表里已经有公众号头像和名字。封面只留标题和主角。</p></div>
        </div>
      </Section>

      <Section id="specs" title="规格">
        <DocTable
          caption="公众号规格"
          head={<><th>项目</th><th>平台限制</th><th>本套标准</th><th>依据</th></>}
        >
          <tr><td className="font-semibold whitespace-nowrap">头条封面</td><td>2.35:1</td><td className="tnum">1800×766，两倍图</td><td><a href={DOC} target="_blank" rel="noreferrer" className="doc-link">官方文档</a></td></tr>
          <tr><td className="font-semibold whitespace-nowrap">次条、转发小图</td><td>1:1</td><td className="tnum">800×800</td><td><a href={DOC} target="_blank" rel="noreferrer" className="doc-link">官方文档</a></td></tr>
          <tr><td className="font-semibold whitespace-nowrap">标题</td><td>32 字以内</td><td>20 字以内</td><td><a href={DOC} target="_blank" rel="noreferrer" className="doc-link">官方文档</a></td></tr>
          <tr><td className="font-semibold whitespace-nowrap">摘要</td><td>120 字以内；不填，取正文前 54 字</td><td>30 字以内，每篇都填</td><td><a href={DOC} target="_blank" rel="noreferrer" className="doc-link">官方文档</a></td></tr>
          <tr><td className="font-semibold whitespace-nowrap">正文</td><td>少于 2 万字符，小于 1 MB，脚本会去掉</td><td>800 字上下，模板约 10 KB</td><td><a href={DOC} target="_blank" rel="noreferrer" className="doc-link">官方文档</a></td></tr>
          <tr><td className="font-semibold whitespace-nowrap">正文图片</td><td>只认上传到公众号的图，外链会过滤</td><td className="tnum">宽 1080，PNG</td><td><a href={DOC} target="_blank" rel="noreferrer" className="doc-link">官方文档</a></td></tr>
          <tr><td className="font-semibold whitespace-nowrap">单张大小</td><td>10 MB 以内</td><td>静图 300 KB 以内，动图 3 MB 以内</td><td>以后台提示为准</td></tr>
          <tr><td className="font-semibold whitespace-nowrap">动图</td><td>帧数有上限</td><td className="tnum">宽 640，每秒 10 帧，80 帧</td><td>以后台提示为准</td></tr>
          <tr><td className="font-semibold whitespace-nowrap">样式</td><td>class、样式表、外部字体、定位不保留</td><td>只用行内样式</td><td>以后台提示为准</td></tr>
        </DocTable>
        <p className="note">官方文档核对于 2026-12-22。</p>
      </Section>

      <Section id="kit" title="配套图">
        <div className="grid gap-5">
          {['wechat-follow', 'wechat-divider'].map((f) => (
            <figure key={f}>
              <Print skin={skin} format={f} />
              <figcaption className="mt-2 flex justify-between text-[15px]">
                <span className="font-semibold">{FORMATS[f]!.name}</span>
                <span className="text-fg-muted tnum">{FORMATS[f]!.w}×{FORMATS[f]!.h}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section id="text" title="正文版式">
        <div className="sheet" style={{ '--a': accent } as CSSProperties}>
          <div className="sheet-page">
            <div className="sheet-h" data-tag="小标题 22 px，行高 1.4，加粗">
              <i aria-hidden>{paletteOf(skin).main.map((c) => <b key={c} style={{ background: c }} />)}</i>
              <p>和家里视频</p>
            </div>
            <p className="sheet-p" data-tag="正文 16 px，行高 1.75，字距 0.5">窗外的雪、桌上的菜，给爸妈看一眼。先连上，再拨过去。</p>
            <p className="sheet-p" data-tag="段距 20 px，首行不缩进">国内的朋友晚上在线，你这边是早上。约好时间，选「游戏」场景。</p>
            <div className="sheet-img" data-tag="配图圆角 12，宽 100%"><Print skin={skin} format="wechat-cover" /></div>
            <p className="sheet-note" data-tag="图注 13 px，居中">平安夜的江谷</p>
            <div className="sheet-box" data-tag="色块圆角 12，内边距 16"><b>连接</b>选场景，点连接。</div>
          </div>
        </div>
        <DocTable caption="正文字号与间距" head={<><th>元素</th><th>字号</th><th>行高</th><th>颜色</th><th>间距</th></>}>
          <tr><td className="font-semibold">小标题</td><td className="tnum">22</td><td className="tnum">1.4</td><td>墨色 #0B0820</td><td>上 36，下 18，顶上 3 px 墨线</td></tr>
          <tr><td className="font-semibold">正文</td><td className="tnum">16</td><td className="tnum">1.75 – 1.8</td><td>#35314C</td><td>段距 20，字距 0.5，两侧 16</td></tr>
          <tr><td className="font-semibold">引导色块</td><td className="tnum">40 / 16</td><td className="tnum">1.24 / 1.7</td><td>皮肤主色，配标题色</td><td>内边距 30 / 22，圆角 16</td></tr>
          <tr><td className="font-semibold">强调</td><td className="tnum">16</td><td className="tnum">1.75</td><td>皮肤强调色，加粗</td><td>一屏最多一处</td></tr>
          <tr><td className="font-semibold">图注</td><td className="tnum">13</td><td className="tnum">1.6</td><td>#6A667C</td><td>离图 8，离下文 24</td></tr>
        </DocTable>
        <SubSection title="文末顺序">
          <ol className="tail">
            {['分隔条', '三步连上', '会员与网址', '关注卡', '阅读原文'].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </SubSection>
      </Section>

      <Section id="headline" title="标题与摘要">
        <TitleCheck />
        <ul className="pairs">
          {PAIRS.map(([good, bad, why]) => (
            <li key={good}>
              <p data-good>{good}</p>
              <p data-bad>{bad}</p>
              <small>{why}</small>
            </li>
          ))}
        </ul>
        <div className="rules">
          <div><h3 className="cap-title">标题说一件事</h3><p className="cap">十到十六个字最好读。节日文直接用海报上的那句话。</p></div>
          <div><h3 className="cap-title">摘要补一句</h3><p className="cap">标题没说完的放在摘要里，不重复，不设问。</p></div>
        </div>
      </Section>

      <Section id="columns" title="栏目">
        <ul className="columns">
          {COLUMNS.map((c, i) => (
            <li key={c.name}>
              <span className="display" style={{ background: paletteOf(skin).main[i % 5], color: inkOn(paletteOf(skin).main[i % 5]!) }}>
                <b>{c.name}</b>
              </span>
              <div>
                <h3 className="cap-title">{c.title}</h3>
                <p className="cap">{c.digest}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="template" title="文章模板">
        <Template skin={skin} onSkin={setSkin} />
      </Section>

      <Section id="download" title="下载">
        <div className="flex flex-wrap gap-2.5">
          {SKINS.filter((s) => kitOf(s.id).zip).map((s) => (
            <ButtonAnchor key={s.id} href={asset(kitOf(s.id).zip!.href)} download variant="outline">
              <ArrowDownToLine aria-hidden />
              {s.zh}
              <span className="text-[13px] font-medium opacity-80 tnum">{formatBytes(kitOf(s.id).zip!.bytes)}</span>
            </ButtonAnchor>
          ))}
        </div>
      </Section>
    </>
  );
}
