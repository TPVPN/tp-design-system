import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface DoDontProps {
  do: ReactNode;
  dont: ReactNode;
  doCaption?: ReactNode;
  dontCaption?: ReactNode;
  /** Extra classes for the two preview areas (e.g. `p-0`, `bg-bg-canvas`). */
  previewClassName?: string;
  className?: string;
}

function Card({
  kind,
  children,
  caption,
  previewClassName,
}: {
  kind: 'do' | 'dont';
  children: ReactNode;
  caption?: ReactNode;
  previewClassName?: string;
}) {
  const ok = kind === 'do';
  return (
    <figure className="overflow-hidden rounded-[20px] bg-[var(--ice)]">
      <div
        className={cn(
          'flex items-center gap-2 px-4 py-2.5 text-[15px] font-semibold text-fg-primary',
          ok
            ? 'bg-[#b8f2d6]'
            : 'bg-[#ffc6d5]',
        )}
      >
        <span
          className={cn(
            'flex size-5 items-center justify-center rounded-full text-white',
            'bg-[var(--ink)]',
          )}
          aria-hidden
        >
          {ok ? <Check className="size-3" strokeWidth={3} /> : <X className="size-3" strokeWidth={3} />}
        </span>
        {ok ? '推荐' : '避免'}
      </div>
      <div className={cn('app-scope m-3 flex min-h-40 items-center justify-center rounded-[12px] bg-bg-canvas p-6', previewClassName)}>{children}</div>
      {caption && (
        <figcaption className="px-4 pt-0.5 pb-4 text-[15px] leading-[1.65] text-fg-secondary">{caption}</figcaption>
      )}
    </figure>
  );
}

/** Side-by-side “Do / Don't” comparison. */
export function DoDont({ do: doNode, dont, doCaption, dontCaption, previewClassName, className }: DoDontProps) {
  return (
    <div className={cn('my-6 grid gap-4 md:grid-cols-2', className)}>
      <Card kind="do" caption={doCaption} previewClassName={previewClassName}>
        {doNode}
      </Card>
      <Card kind="dont" caption={dontCaption} previewClassName={previewClassName}>
        {dont}
      </Card>
    </div>
  );
}
