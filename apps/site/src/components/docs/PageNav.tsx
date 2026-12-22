import { Link, useLocation } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { preloadPage, siblings, type NavItem } from '@/app/routes';
import { Phrases } from '@/components/docs/Phrases';
import { cn } from '@/lib/cn';

function Card({ item, dir }: { item: NavItem; dir: 'prev' | 'next' }) {
  const next = dir === 'next';
  const Icon = next ? ArrowRight : ArrowLeft;
  return (
    <Link
      to={item.path}
      onMouseEnter={() => preloadPage(item.path)}
      rel={next ? 'next' : 'prev'}
      aria-label={`${next ? '下一页' : '上一页'}：${item.title}`}
      className={cn('ice-tile flex min-h-20 min-w-0 flex-1 items-center gap-4 px-5 py-4', next && 'flex-row-reverse text-right')}
    >
      <Icon className="size-6 shrink-0" aria-hidden />
      <span className="display min-w-0 text-[1.5rem] text-fg-primary">
        <Phrases text={item.title} />
      </span>
    </Link>
  );
}

/** Previous / next page, from the navigation manifest — added by DocsLayout under every page. */
export function PageNav({ className }: { className?: string }) {
  const { pathname } = useLocation();
  const { prev, next } = siblings(pathname);
  if (!prev && !next) return null;
  return (
    <nav aria-label="分页导航" className={cn('mt-4 flex flex-col gap-3 @min-[480px]:flex-row', className)}>
      {prev && <Card item={prev} dir="prev" />}
      {next && <Card item={next} dir="next" />}
    </nav>
  );
}
