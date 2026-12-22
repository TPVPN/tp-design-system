import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { ButtonAnchor, ButtonLink, Callout, DocTable, PageHeader, Section } from '@/components/docs';
import seasons from '@/generated/skins.json';
import { asset, brandUrl } from '@/lib/assets';

const ENTRIES: { to: string; title: string; text: string; plate: string }[] = [
  { to: '/brand/posters', title: '海报标准', text: '竖版、小红书、方图、横版、印刷。', plate: '#ffb347' },
  { to: '/brand/wechat', title: '公众号标准', text: '头图、次图、分隔条、关注卡、转发图。', plate: '#c3f59a' },
  { to: '/brand/skins', title: '节日皮肤库', text: '每个节日一套画面和标语。', plate: '#c9d0ff' },
  { to: '/brand/motion', title: '动效标准', text: '竖版和横版短片。', plate: '#ffc6d5' },
];

const PROFILE: { place: string; use: string; file?: string }[] = [
  { place: '头像', use: 'Logo 图形居中，白底。全年不换，节日也不加帽子、灯笼。', file: 'avatar-1024.png' },
  { place: '封面', use: '当季皮肤的横版画面，标题在左。' },
  { place: '名称', use: '中文 TP 加速器，其他语言 TP VPN。' },
  { place: '简介', use: '隔山海，不隔网。人在海外，用 TP。' },
  { place: '链接', use: 'tpvpn.com' },
];

const OLD: { key: string; title: string }[] = [
  { key: 'connection', title: '连接' },
  { key: 'global', title: '全球' },
  { key: 'protection', title: '保护' },
  { key: 'flow', title: '专注' },
];

export default function SocialPage() {
  return (
    <>
      <PageHeader title="社媒素材" en="Social" description="社媒素材按海报标准出图。1.0 的四张主视觉已归档。" actions={<ButtonLink to="/brand/posters">海报标准</ButtonLink>} />

      <Section id="entries" title="按用途找">
        <div className="grid gap-3 @min-[560px]:grid-cols-2">
          {ENTRIES.map((e) => (
            <Link key={e.to} to={e.to} className="group flex min-h-44 flex-col justify-between rounded-[20px] p-6 transition-shadow hover:shadow-[0_0_0_3px_var(--ink)]" style={{ background: e.plate }}>
              <span className="flex items-start justify-between gap-4">
                <span className="display text-[2.25rem]">{e.title}</span>
                <ArrowRight className="mt-1.5 size-7 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
              <span className="text-[16px]">{e.text}</span>
            </Link>
          ))}
        </div>
        {seasons.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-3">
            {seasons.slice(0, 3).map((s) => (
              <img key={s.id} src={asset(`media/skins/${s.id}.webp`)} alt={`${s.title.join('，')}，竖版海报`} width={1080} height={1920} loading="lazy" className="w-full rounded-[clamp(10px,2cqi,20px)]" />
            ))}
          </div>
        )}
      </Section>

      <Section id="profile" title="账号装扮">
        <DocTable
          caption="账号装扮"
          head={
            <>
              <th className="w-28">位置</th>
              <th>用法</th>
              <th className="w-28">文件</th>
            </>
          }
        >
          {PROFILE.map((p) => (
            <tr key={p.place}>
              <td className="font-semibold">{p.place}</td>
              <td>{p.use}</td>
              <td>
                {p.file ? (
                  <ButtonAnchor href={brandUrl.social(p.file)} download size="sm" variant="outline">
                    PNG
                  </ButtonAnchor>
                ) : (
                  '—'
                )}
              </td>
            </tr>
          ))}
        </DocTable>
      </Section>

      <Section id="archive" title="旧版 KV 归档" description="2026 年 9 月到 12 月使用的四张浅色 3D 主视觉。从 2026-12-22 起不再用于新素材。">
        <div className="grid grid-cols-2 gap-3 @min-[720px]:grid-cols-4">
          {OLD.map((k) => (
            <figure key={k.key} className="ice-tile overflow-hidden p-2">
              <img src={asset(`reference/social/${k.key}.png`)} alt={`1.0 主视觉：${k.title}`} width={1536} height={1024} loading="lazy" className="w-full rounded-[13px]" />
              <figcaption className="flex items-center justify-between gap-2 py-2 pr-1 pl-2 text-[15px] font-medium">
                {k.title}
                <ButtonAnchor href={asset(`reference/social/${k.key}.png`)} download size="sm" variant="ghost" aria-label={`下载旧版 KV：${k.title}`}>
                  PNG
                </ButtonAnchor>
              </figcaption>
            </figure>
          ))}
        </div>
        <Callout tone="warning">已经发布的旧图不用撤。要更新时换成当季皮肤，不在旧图上改字。旧提示词停用，新提示词见「AI 设计标准」。</Callout>
      </Section>
    </>
  );
}
