import { cn } from '@/lib/cn';

/** The pixel swallow: six frames of 48×40 dots, shown at three times their size. */
export function Swallow({ className }: { className?: string }) {
  return <i className={cn('swallow', className)} aria-hidden />;
}
