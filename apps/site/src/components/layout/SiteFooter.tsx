import { Link } from 'react-router';
import { NAV, SITE } from '@/app/routes';
import { LogoMark } from '@/components/brand/LogoMark';
import { asset } from '@/lib/assets';

const REPO = `${SITE.github}/tp-design-system`;
const LEGAL: { label: string; href: string }[] = [
  { label: '品牌资产许可', href: `${REPO}/blob/main/LICENSE-BRAND.md` },
  { label: '代码许可（MIT）', href: `${REPO}/blob/main/LICENSE` },
  { label: 'WDXL Lubrifont（OFL）', href: asset('licenses/WDXLLubrifont-OFL.txt') },
  { label: 'Allo（OFL）', href: asset('licenses/Allo-OFL.txt') },
  { label: 'Noto Sans Devanagari（OFL）', href: asset('licenses/NotoSansDevanagari-OFL.txt') },
  { label: 'MiSans 许可协议', href: asset('licenses/MiSans-Font-License-Agreement.pdf') },
];
const linkClass = 'inline-flex min-h-9 items-center text-[15px] text-fg-secondary hover:text-[var(--deep)]';

export function SiteFooter() {
  const columns = NAV.filter((s) => ['brand', 'visual', 'foundations'].includes(s.id));
  const more = NAV.filter((s) => !columns.includes(s)).flatMap((s) => s.items.filter((i) => i.path === s.path || s.items.length <= 4));
  return (
    <footer className="relative border-t-[3px] border-[var(--ink)] bg-white px-[var(--gut)] pt-14 pb-10">
      <div className="mx-auto max-w-[1500px]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 xl:grid-cols-[1.5fr_repeat(4,minmax(0,1fr))]">
          <div className="col-span-2 md:col-span-4 xl:col-span-1">
            <Link to="/" className="inline-block" aria-label={`${SITE.product} ${SITE.label}，首页`}>
              <LogoMark size={56} title="" />
            </Link>
            <p className="display mt-5 text-[2rem]">
              隔山海，
              <br className="hidden xl:inline" />
              不隔网。
            </p>
          </div>
          {columns.map((section) => (
            <div key={section.id}>
              <p className="display mb-2 text-[1.375rem]">{section.title}</p>
              <ul>
                {section.items.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path} className={linkClass}>
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="display mb-2 text-[1.375rem]">界面与下载</p>
            <ul>
              {more.map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className={linkClass}>
                    {item.title}
                  </Link>
                </li>
              ))}
              <li>
                <a href={REPO} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-x-10 gap-y-3 border-t border-[var(--line)] pt-5 text-[14px] text-fg-muted lg:flex-row lg:items-start lg:justify-between">
          <p className="shrink-0">
            © {SITE.year} TP VPN　v{SITE.version}　{SITE.updated}
          </p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            {LEGAL.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--deep)]">
                {l.label}
              </a>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
