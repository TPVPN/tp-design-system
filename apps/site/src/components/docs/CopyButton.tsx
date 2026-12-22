import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useCopy } from '@/lib/copy';

export interface CopyButtonProps {
  /** Text placed on the clipboard. */
  text: string;
  /** Visible label (defaults to icon-only). */
  label?: string;
  className?: string;
  size?: 'sm' | 'md';
}

/** Icon button with an inline “Copied” confirmation (aria-live). */
export function CopyButton({ text, label, className, size = 'md' }: CopyButtonProps) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => void copy(text)}
      aria-label={copied ? '已复制' : (label ?? '复制')}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-[8px] whitespace-nowrap bg-white font-medium text-fg-primary shadow-[inset_0_0_0_1.5px_var(--ink)] transition-colors duration-200 hover:bg-[var(--ink)] hover:text-white',
        size === 'sm' ? 'h-7 px-2 text-[11px]' : 'h-8 px-2.5 text-xs',
        copied && 'bg-[#b8f2d6] hover:bg-[#b8f2d6] hover:text-fg-primary',
        className,
      )}
    >
      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      <span aria-live="polite">{copied ? '已复制' : label}</span>
    </button>
  );
}
