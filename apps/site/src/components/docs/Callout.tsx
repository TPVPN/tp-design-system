import type { ReactNode } from 'react';
import { CircleCheck, CircleX, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export type CalloutTone = 'info' | 'success' | 'warning' | 'error';

export interface CalloutProps {
  tone?: CalloutTone;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}

const TONES: Record<CalloutTone, { icon: LucideIcon; plate: string }> = {
  info: { icon: Info, plate: 'bg-[var(--ice)]' },
  success: { icon: CircleCheck, plate: 'bg-[#b8f2d6]' },
  warning: { icon: TriangleAlert, plate: 'bg-[#ffd84d]' },
  error: { icon: CircleX, plate: 'bg-[#ffc6d5]' },
};

/** Note on a flat plate, ink text. */
export function Callout({ tone = 'info', title, children, className }: CalloutProps) {
  const { icon: Icon, plate } = TONES[tone];
  return (
    <div className={cn('my-6 flex gap-3.5 rounded-[16px] px-5 py-4.5 text-[16px] leading-[1.7] text-fg-primary', plate, className)}>
      <Icon className="mt-[5px] size-[18px] shrink-0" strokeWidth={2.25} aria-hidden />
      <div className="min-w-0 flex-1 [&_a]:font-semibold [&_a]:underline [&_a]:decoration-2 [&_a]:underline-offset-4 [&_code]:rounded-[6px] [&_code]:bg-white/70 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em] [&_p+p]:mt-2">
        {title && <p className="font-semibold">{title}</p>}
        {children}
      </div>
    </div>
  );
}
