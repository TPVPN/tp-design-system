import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type PillTone = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'outline';

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: PillTone;
  size?: 'sm' | 'md';
}

const TONES: Record<PillTone, string> = {
  neutral: 'bg-[var(--hover)]',
  brand: 'bg-[#bfe0ff]',
  success: 'bg-[#b8f2d6]',
  warning: 'bg-[#ffd84d]',
  error: 'bg-[#ffc6d5]',
  outline: 'bg-white shadow-[inset_0_0_0_1.5px_var(--ink)]',
};

/** Small label on a flat plate. */
export function Pill({ tone = 'neutral', size = 'md', className, ...props }: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-[7px] font-medium whitespace-nowrap text-fg-primary tnum',
        size === 'sm' ? 'h-[22px] px-1.5 text-[12px]' : 'h-7 px-2.5 text-[13px]',
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
