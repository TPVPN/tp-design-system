/** Shown while a page's code loads; the height keeps the footer out of sight until the page is there. */
export function PageSkeleton() {
  return (
    <div className="min-h-[120dvh]" aria-busy="true" aria-label="加载中">
      <div className="h-[340px] rounded-[24px] bg-[var(--ice)]" />
    </div>
  );
}
