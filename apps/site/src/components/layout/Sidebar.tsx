import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { NAV, preloadPage } from '@/app/routes';
import { cn } from '@/lib/cn';

export interface SidebarNavProps {
  /** Called after a link is activated (used to close the mobile drawer). */
  onNavigate?: () => void;
  className?: string;
}

/** Grouped navigation list — shared by the desktop sidebar and the mobile drawer. */
export function SidebarNav({ onNavigate, className }: SidebarNavProps) {
  const { pathname } = useLocation();
  const ref = useRef<HTMLElement>(null);

  // Bring the current page into view inside the rail (never scrolls the page itself).
  useEffect(() => {
    const link = ref.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const rail = link?.closest<HTMLElement>('[data-rail]');
    if (!link || !rail) return;
    const top = link.getBoundingClientRect().top - rail.getBoundingClientRect().top;
    if (top < 0 || top > rail.clientHeight - 60) rail.scrollTop += top - rail.clientHeight / 3;
  }, [pathname]);

  return (
    <nav ref={ref} aria-label="全部页面" className={cn('side-nav flex flex-col gap-7', className)}>
      {NAV.map((section) => (
        <div key={section.id}>
          <p className="side-title">{section.title}</p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  aria-current={pathname === item.path ? 'page' : undefined}
                  onClick={onNavigate}
                  onMouseEnter={() => preloadPage(item.path)}
                  onFocus={() => preloadPage(item.path)}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Desktop rail (≥ lg). */
export function Sidebar() {
  return (
    <aside data-rail className="sticky top-[var(--header-h)] hidden h-[calc(100dvh-var(--header-h))] w-[212px] shrink-0 overflow-y-auto overscroll-contain py-9 pr-4 lg:block">
      <SidebarNav />
    </aside>
  );
}
