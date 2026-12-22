import type { CSSProperties, ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { findSection, worldFor } from '@/app/routes';
import { Phrases } from '@/components/docs/Phrases';
import { cn } from '@/lib/cn';
import { WORLDS, worldStill, type WorldName } from '@/lib/worlds';

export interface PageHeaderProps {
  /** Accepted for older pages; not shown — page titles stand without a label above them. */
  eyebrow?: ReactNode;
  title: ReactNode;
  /** English name, kept for assistive technology and search. */
  en?: ReactNode;
  description?: ReactNode;
  /** Buttons / links under the description. */
  actions?: ReactNode;
  /** Printed picture beside the title (defaults to the page's own, see routes.tsx). */
  world?: WorldName;
  className?: string;
}

/** Sections whose rules belong to the App and the console, not to the public visual. */
const APP_SECTIONS = new Set(['foundations', 'components', 'patterns', 'platforms']);

/** Page title on the flat colour of its picture. */
export function PageHeader({ title, en, description, actions, world, className }: PageHeaderProps) {
  const { pathname } = useLocation();
  const name = world ?? worldFor(pathname);
  const { plate, focus } = WORLDS[name];
  return (
    <>
      <header className={cn('plate-head', className)} style={{ '--plate': plate, '--fx': focus[0], '--fy': focus[1] } as CSSProperties}>
        <div className="plate-head-art">
          <img src={worldStill(name)} alt="" width={960} height={576} className="pix" />
        </div>
        <div className="plate-head-copy">
          <h1>{typeof title === 'string' ? <Phrases text={title} /> : title}</h1>
          {en && en !== title && (
            <p lang="en" className="sr-only">
              {en}
            </p>
          )}
          {description && <p className="plate-head-lead">{description}</p>}
          {actions && <div className="mt-6 flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
      </header>
      {APP_SECTIONS.has(findSection(pathname)?.id ?? '') && (
        <div className="scope-note">
          <p>适用于 App 与后台界面。</p>
          <p>
            官网、海报、社媒：<Link to="/brand/color">品牌色彩</Link>
            <span aria-hidden> · </span>
            <Link to="/brand/typography">字体</Link>
            <span aria-hidden> · </span>
            <Link to="/brand/layout">版式</Link>
            <span aria-hidden> · </span>
            <Link to="/brand/motion">动效</Link>
          </p>
        </div>
      )}
    </>
  );
}
