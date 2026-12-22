import { useEffect, useState, type RefObject } from 'react';
import { useLocation } from 'react-router';
import { cn } from '@/lib/cn';

interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

/** Heading label: `data-toc-label` wins; otherwise visible child texts joined with spaces (skips the anchor link). */
function headingLabel(h: HTMLHeadingElement): string {
  if (h.dataset.tocLabel) return h.dataset.tocLabel;
  return Array.from(h.childNodes)
    .filter((n) => !(n instanceof HTMLAnchorElement))
    .map((n) => n.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ');
}

function collectHeadings(root: HTMLElement | null): Heading[] {
  if (!root) return [];
  const nodes = root.querySelectorAll<HTMLHeadingElement>('h2[id], h3[id]');
  return Array.from(nodes)
    .filter((h) => h.id && !h.dataset.tocIgnore)
    .map((h) => ({ id: h.id, text: headingLabel(h), level: h.tagName === 'H2' ? 2 : 3 }));
}

/** Right rail (≥ xl): builds from h2/h3 in the article and tracks the active one. */
export function Toc({ containerRef }: { containerRef: RefObject<HTMLElement | null> }) {
  const { pathname } = useLocation();
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Collect headings once the (lazy) page has rendered, and again on DOM changes.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setHeadings(collectHeadings(root)), 80);
    };
    update();
    const mo = new MutationObserver(update);
    mo.observe(root, { childList: true, subtree: true, characterData: true });
    return () => {
      mo.disconnect();
      window.clearTimeout(timer);
    };
  }, [containerRef, pathname]);

  // Track the active heading.
  useEffect(() => {
    if (headings.length === 0) {
      setActiveId(null);
      return;
    }
    const visible = new Map<string, boolean>();
    const pick = () => {
      const first = headings.find((h) => visible.get(h.id));
      if (first) {
        setActiveId(first.id);
        return;
      }
      // none in view → the last heading that scrolled above the fold
      let last: string | null = null;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top < 120) last = h.id;
      }
      if (last) setActiveId(last);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        pick();
      },
      { rootMargin: '-72px 0px -60% 0px', threshold: [0, 1] },
    );
    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) io.observe(el);
    }
    pick();
    return () => io.disconnect();
  }, [headings]);

  return (
    <aside className="sticky top-[var(--header-h)] hidden h-[calc(100dvh-var(--header-h))] w-[196px] shrink-0 overflow-y-auto overscroll-contain py-9 pl-4 xl:block">
      {headings.length > 1 && (
        <nav aria-label="本页目录">
          <ul className="flex flex-col">
            {headings.map((h) => {
              const active = h.id === activeId;
              return (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    aria-current={active ? 'location' : undefined}
                    className={cn(
                      'relative block py-1.5 text-[14px] leading-snug transition-colors duration-200',
                      h.level === 3 ? 'pl-8' : 'pl-5',
                      active
                        ? 'font-semibold text-fg-primary before:absolute before:top-[11px] before:left-0 before:size-2.5 before:bg-[var(--blue)]'
                        : 'text-fg-secondary hover:text-fg-primary',
                    )}
                  >
                    {h.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </aside>
  );
}
