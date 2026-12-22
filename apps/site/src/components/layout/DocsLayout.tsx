import { Suspense, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import { PageNav } from '@/components/docs/PageNav';
import { PageSkeleton } from '@/components/layout/PageSkeleton';
import { Sidebar } from '@/components/layout/Sidebar';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Toc } from '@/components/layout/Toc';

/** Every route but the home page: rail (≥ 1024) · article · contents (≥ 1280); a full-screen menu below that. */
export function DocsLayout() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  const first = useRef(pathname);

  return (
    <div className="site flex min-h-dvh flex-col">
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-[1560px] flex-1 px-3 sm:px-[var(--gut)]">
        <Sidebar />
        <main ref={mainRef} id="main" tabIndex={-1} className="min-w-0 flex-1 pt-3 pb-16 outline-none sm:pt-9 lg:pl-8 xl:pr-8">
          <div className="doc-content mx-auto w-full max-w-[56rem]">
            <Suspense fallback={<PageSkeleton />}>
              <div key={pathname} className={pathname === first.current ? undefined : 'page-enter'}>
                <Outlet />
                <PageNav />
              </div>
            </Suspense>
          </div>
        </main>
        <Toc containerRef={mainRef} />
      </div>
      <SiteFooter />
    </div>
  );
}
