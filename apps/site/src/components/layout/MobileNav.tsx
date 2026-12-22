import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { Link, useLocation } from 'react-router';
import { NAV } from '@/app/routes';
import { Brand } from '@/components/brand/Brand';
import { WORLDS } from '@/lib/worlds';

/** Full-screen menu (< xl): one flat plate per section, the current one open. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const close = () => setOpen(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button type="button" aria-label="打开菜单" className="shell-icon shell-menu">
          <Menu className="size-6" strokeWidth={2.25} aria-hidden />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content className="site fixed inset-0 z-50 flex flex-col overflow-hidden" aria-describedby={undefined}>
          <Dialog.Title className="sr-only">全部页面</Dialog.Title>
          <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between px-[var(--gut)]">
            <Link to="/" onClick={close} className="flex items-center gap-2.5">
              <Brand />
            </Link>
            <Dialog.Close className="shell-icon -mr-2" aria-label="关闭菜单">
              <X className="size-6" strokeWidth={2.25} aria-hidden />
            </Dialog.Close>
          </div>
          <nav aria-label="全部页面" className="flex-1 overflow-y-auto overscroll-contain px-3 pb-8">
            {NAV.map((section) => {
              const plate = { background: WORLDS[section.world].plate };
              if (section.items.length === 1)
                return (
                  <Link key={section.id} to={section.path} onClick={close} className="display mt-2 flex min-h-16 items-center justify-between rounded-[18px] px-5 text-[1.75rem]" style={plate}>
                    {section.title}
                    <ArrowRight className="size-6" aria-hidden />
                  </Link>
                );
              return (
                <details key={section.id} className="group mt-2 rounded-[18px]" style={plate} open={section.items.some((i) => i.path === pathname) || (pathname === '/' && section.id === 'brand')}>
                  <summary className="display flex min-h-16 cursor-pointer list-none items-center justify-between px-5 text-[1.75rem] [&::-webkit-details-marker]:hidden">
                    {section.title}
                    <span aria-hidden className="relative size-5 before:absolute before:inset-x-0 before:top-[8.5px] before:h-[3px] before:bg-current after:absolute after:inset-y-0 after:left-[8.5px] after:w-[3px] after:bg-current group-open:after:hidden" />
                  </summary>
                  <ul className="grid grid-cols-2 gap-x-2 px-3 pb-3 sm:grid-cols-3">
                    {section.items.map((item) => (
                      <li key={item.path}>
                        <Link
                          to={item.path}
                          onClick={close}
                          aria-current={pathname === item.path ? 'page' : undefined}
                          className="flex min-h-12 items-center rounded-[10px] px-2 text-[16px] font-medium aria-[current=page]:bg-[var(--ink)] aria-[current=page]:px-3 aria-[current=page]:text-white"
                        >
                          {item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
