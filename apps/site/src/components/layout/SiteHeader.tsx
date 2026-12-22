import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Search } from 'lucide-react';
import { TOP_NAV, findSection, preloadPage } from '@/app/routes';
import { Brand } from '@/components/brand/Brand';
import { CommandMenu, useCommandMenu } from '@/components/layout/CommandMenu';
import { MobileNav } from '@/components/layout/MobileNav';

/** Sticky bar under a 3px rule; on the home page white tiles float over the picture instead. */
export function SiteHeader({ over = false }: { over?: boolean }) {
  const { pathname } = useLocation();
  const current = findSection(pathname);
  const palette = useCommandMenu();
  const [past, setPast] = useState(false);

  // Once the picture has scrolled away, the floating tiles need a ground of their own on white.
  useEffect(() => {
    if (!over) return;
    const update = () => setPast(window.scrollY > window.innerHeight * 0.85);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [over]);

  return (
    <header className="shell-header" data-over={over ? (past ? 'sheet' : 'picture') : undefined}>
      <a href="#main" className="btn sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50">
        跳到主内容
      </a>
      <div className="shell-header-row">
        <Link to="/" className="shell-tile shell-logo gap-2.5">
          <Brand />
          <span className="sr-only">首页</span>
        </Link>
        <nav aria-label="主导航" className="shell-tile shell-nav ml-auto">
          {TOP_NAV.map((section) => (
            <Link key={section.id} to={section.path} aria-current={current?.id === section.id ? 'page' : undefined} onMouseEnter={() => preloadPage(section.path)}>
              {section.title}
            </Link>
          ))}
        </nav>
        <div className="shell-tile ml-auto shrink-0 xl:ml-0">
          <button type="button" onClick={() => palette.setOpen(true)} aria-label="搜索（⌘K）" className="shell-icon px-2.5">
            <Search className="size-5" strokeWidth={2.25} aria-hidden />
            <span className="hidden text-[14px] font-medium text-fg-secondary xl:inline">⌘K</span>
          </button>
          <MobileNav />
        </div>
      </div>
      <CommandMenu open={palette.open} onOpenChange={palette.setOpen} />
    </header>
  );
}
