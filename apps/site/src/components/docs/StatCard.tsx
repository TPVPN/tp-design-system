import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

/** One figure: label · large value · optional hint. */
export function StatCard({ label, value, hint, className }: StatCardProps) {
  return (
    <div className={cn('ice-tile min-w-0 px-5 py-4.5', className)}>
      <p className="text-[15px] text-fg-secondary">{label}</p>
      <p className="display mt-2 text-[2.25rem] text-fg-primary tnum">{value}</p>
      {hint && <p className="mt-1.5 text-[14px] leading-snug text-fg-secondary">{hint}</p>}
    </div>
  );
}
