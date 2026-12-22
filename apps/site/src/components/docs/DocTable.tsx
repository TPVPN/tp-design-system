import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Reference table between two ink rules; scrolls sideways on narrow screens. */
export function DocTable({
  head,
  children,
  className,
  caption,
  ...props
}: { head: ReactNode; caption?: ReactNode } & HTMLAttributes<HTMLTableElement>) {
  return (
    <div tabIndex={0} role="region" aria-label={typeof caption === 'string' ? caption : '参考表格'} className={cn('doc-table my-6 min-w-0', className)}>
      <table {...props}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
