import type { ReactNode } from 'react';
import { Link as LinkIcon } from 'lucide-react';
import { Phrases } from '@/components/docs/Phrases';
import { cn } from '@/lib/cn';

interface AnchorHeadingProps {
  id: string;
  as: 'h2' | 'h3';
  title: ReactNode;
  /** English name, not shown; kept so pages can carry both. */
  en?: ReactNode;
  className?: string;
}

/** Heading with an anchor link; `id` is what the table of contents and `#hash` links target. */
export function AnchorHeading({ id, as: Tag, title, className }: AnchorHeadingProps) {
  return (
    <Tag
      id={id}
      data-toc-label={typeof title === 'string' ? title : undefined}
      className={cn('group flex scroll-mt-28 items-start gap-2 text-fg-primary', Tag === 'h2' ? 'doc-section-title' : 'text-[1.25rem] leading-snug font-semibold', className)}
    >
      <span>{Tag === 'h2' && typeof title === 'string' ? <Phrases text={title} /> : title}</span>
      <a
        href={`#${id}`}
        aria-label={`跳转到${typeof title === 'string' ? title : '本节'}`}
        className={cn(
          'ml-auto hidden size-10 shrink-0 items-center justify-center rounded-[10px] text-fg-muted transition-opacity duration-200 hover:bg-[var(--ice)] hover:text-fg-primary opacity-0 group-hover:opacity-100 focus-visible:opacity-100 sm:inline-flex',
          Tag === 'h3' && '-my-1.5',
        )}
      >
        <LinkIcon className="size-4" aria-hidden />
      </a>
    </Tag>
  );
}

export interface SectionProps {
  /** Anchor id (kebab-case, unique per page) */
  id: string;
  title: ReactNode;
  en?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Top-level page section under a 3px ink rule — renders an `h2` (listed in the TOC). */
export function Section({ id, title, description, children, className }: SectionProps) {
  return (
    <section aria-labelledby={id} className={cn('doc-section', className)}>
      <div className="mb-7">
        <AnchorHeading id={id} as="h2" title={title} />
        {description && <p className="doc-lead">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export interface SubSectionProps extends Omit<SectionProps, 'id'> {
  /** Optional anchor id — when given the heading appears in the TOC. */
  id?: string;
}

/** Nested section — renders an `h3`. */
export function SubSection({ id, title, description, children, className }: SubSectionProps) {
  return (
    <div className={cn('mt-10 mb-10', className)}>
      <div className="mb-4">
        {id ? <AnchorHeading id={id} as="h3" title={title} /> : <h3 className="text-[1.25rem] leading-snug font-semibold text-fg-primary">{title}</h3>}
        {description && <p className="mt-1.5 max-w-[44em] text-[16px] leading-[1.7] text-fg-secondary">{description}</p>}
      </div>
      {children}
    </div>
  );
}
