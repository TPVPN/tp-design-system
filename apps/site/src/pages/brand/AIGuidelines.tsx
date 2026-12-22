import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CodeBlock, DownloadCard, Grid, PageHeader, Section } from '@/components/docs';
import { asset } from '@/lib/assets';
import { useCopy } from '@/lib/copy';
import { cn } from '@/lib/cn';
import { WORLDS, worldStill, type WorldName } from '@/lib/worlds';
import standard from '../../../public/reference/ai-design-standard.json';
import library from '../../../public/reference/prompts.json';

type PromptId = keyof typeof library.prompts;
const PROMPTS: { id: PromptId; name: string; world?: WorldName }[] = [
  { id: 'dawn', name: '晨', world: 'dawn' },
  { id: 'bridge', name: '桥', world: 'bridge' },
  { id: 'ring', name: '环', world: 'china' },
  { id: 'lighthouse', name: '灯塔', world: 'lighthouse' },
  { id: 'moons', name: '月相', world: 'moons' },
  { id: 'night', name: '夜', world: 'night' },
  { id: 'season', name: '节日模板' },
];

const STEPS: [string, string][] = [
  ['读约束', '先给模型 JSON 标准，再给提示词。选定一块色版。'],
  ['出底稿', '只要画面。不要文字、Logo、界面和人。'],
  ['印网点', '缩小，有序抖动，五条墨带各用各的墨，整数倍放大。'],
  ['排字', '标题、Logo 底、信息条用活字和矢量。'],
  ['验收', '过一遍下面的清单。'],
];

const MUST = ['一屏一个主角', '方形网点，同一格子', '每套 5 种左右主色', '标题对比度至少 3:1', '标题一行不超过 8 个字', '江山、燕子、Logo 不变'];
const NEVER = ['平滑渐变、模糊、发光、玻璃、投影', '照片和没印成网点的 3D 图', '真人、商标、第三方角色、官方标志', '密集重复的小孔和颗粒', '模型画出来的文字和 Logo', '标题上的小标签、图片旁的备注'];

const CHECKS = [
  '缩略图里认得出主角和标题',
  '没有半格网点和摩尔纹',
  '只用了所选色版的墨色',
  '标题是活字，断行正确，没有缺字',
  '官方 Logo，白色圆角底，只出现一次',
  '每句话都能在 tpvpn.com 找到',
  '竖版躲开状态栏和底部按钮',
];

function CopyPrompt({ text }: { text: string }) {
  const { copied, copy } = useCopy();
  const Icon = copied ? Check : Copy;
  return (
    <button type="button" className="btn btn-primary btn-md" onClick={() => void copy(text)}>
      <Icon aria-hidden />
      <span aria-live="polite">{copied ? '已复制' : '复制提示词'}</span>
    </button>
  );
}

export default function AIGuidelinesPage() {
  const [id, setId] = useState<PromptId>('dawn');
  const active = PROMPTS.find((p) => p.id === id)!;
  const text = `${library.prompts[id].prompt}\n\nComposition (story): ${library.composition.story}\nNegative: ${library.negative}`;
  return (
    <>
      <PageHeader title="AI 设计标准" en="AI Guidelines" description="把约束文件交给模型，画面由模型起稿，字和 Logo 由人排。" />

      <Section id="files" title="下载">
        <Grid cols={3}>
          <DownloadCard title="约束文件" description="规则和全部色值，给 Agent 读。" href={asset('reference/ai-design-standard.json')} formats={['JSON']} />
          <DownloadCard title="提示词" description="七组画面、反向词和构图。" href={asset('reference/prompts.json')} formats={['JSON']} />
          <DownloadCard title="使用指南" description="流程、禁忌和验收清单。" href={asset('reference/AI-DESIGN-GUIDE.md')} formats={['MD']} />
        </Grid>
      </Section>

      <Section id="workflow" title="五步">
        <ol className="grid gap-3 @min-[560px]:grid-cols-2 @min-[800px]:grid-cols-5">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="rounded-[20px] p-5" style={{ background: ['#ffd3df', '#ffc24d', '#c3f59a', '#bfe0ff', '#e2d1ff'][i] }}>
              <p className="display text-[2.25rem]">{i + 1}</p>
              <h3 className="mt-3 text-[1.25rem] font-semibold">{title}</h3>
              <p className="mt-1.5 text-[15px] leading-[1.65]">{body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="constraints" title="约束">
        <div className="grid gap-3 @min-[640px]:grid-cols-2">
          {[
            { title: '必须', items: MUST, plate: '#b8f2d6' },
            { title: '不要', items: NEVER, plate: '#ffc6d5' },
          ].map((group) => (
            <div key={group.title} className="rounded-[20px] p-6" style={{ background: group.plate }}>
              <h3 className="mb-3 text-[1.375rem] font-semibold">{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item} className="border-t border-[rgb(11_8_32/0.18)] py-2.5 text-[16px] leading-[1.6]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="doc-lead">深色、夜景和高饱和颜色都可以用。1.0 的「只用浅色」已停用。</p>
      </Section>

      <Section id="prompts" title="提示词">
        <div className="flex flex-wrap gap-2" role="group" aria-label="选择提示词">
          {PROMPTS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === id}
              onClick={() => setId(p.id)}
              className={cn('min-h-11 rounded-[10px] px-4 text-[15px] font-medium', p.id === id ? 'bg-[var(--ink)] text-white' : 'bg-[var(--ice)] hover:bg-[var(--hover)]')}
            >
              {p.name}
            </button>
          ))}
        </div>
        {active.world && (
          <div className="relative mt-4 h-64 overflow-hidden rounded-[20px]">
            <img src={worldStill(active.world)} alt={`官网画面：${active.name}`} width={960} height={576} className="pix absolute left-1/2 h-[576px] w-[960px] max-w-none -translate-x-1/2" style={{ top: `min(0px, calc(50% - ${WORLDS[active.world].focus[1] * 2}px))` }} />
          </div>
        )}
        <CodeBlock code={text} plain filename={`${id}.prompt`} />
        <CopyPrompt text={text} />
      </Section>

      <Section id="acceptance" title="验收清单">
        <ul className="grid gap-x-8 @min-[640px]:grid-cols-2">
          {CHECKS.map((item) => (
            <li key={item} className="flex items-start gap-3 border-t-2 border-[var(--ink)] py-3.5 text-[17px] leading-[1.55]">
              <span className="mt-1 size-5 shrink-0 rounded-[6px] shadow-[inset_0_0_0_2px_var(--ink)]" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="standard" title="约束文件全文">
        <CodeBlock code={JSON.stringify(standard, null, 2)} lang="json" filename="ai-design-standard.json" maxHeight={560} />
      </Section>
    </>
  );
}
