import type { ReactNode } from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatBytes } from '@/lib/assets';

export interface DownloadCardProps {
  title: ReactNode;
  description?: ReactNode;
  /** Absolute URL (already BASE_URL-prefixed, e.g. from `downloadUrl()` / `brandUrl.*`). */
  href: string;
  /** File size in bytes (shown as “1.2 MB”). */
  bytes?: number;
  /** Formats, e.g. ['SVG', 'PNG'] */
  formats?: string[];
  /** Optional visual above the text. */
  preview?: ReactNode;
  icon?: ReactNode;
  /** Suggested filename for the `download` attribute (defaults to the URL's basename). */
  filename?: string;
  className?: string;
}

/** Tile with a real `<a download>` — every href must point at a file that exists in `public/`. */
export function DownloadCard({ title, description, href, bytes, formats, preview, icon, filename, className }: DownloadCardProps) {
  return (
    <a href={href} download={filename ?? true} className={cn('ice-tile group flex min-w-0 flex-col p-3', className)}>
      {preview && <div className="mb-1 flex h-36 items-center justify-center rounded-[12px] bg-white p-6">{preview}</div>}
      <div className="flex flex-1 gap-4 p-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2.5 text-[17px] leading-snug font-semibold text-fg-primary">
            {icon && <span className="shrink-0 [&_svg]:size-5">{icon}</span>}
            <span className="min-w-0 break-words">{title}</span>
          </p>
          {description && <p className="mt-1.5 text-[15px] leading-[1.65] text-fg-secondary">{description}</p>}
          {(formats?.length || bytes !== undefined) && (
            <p className="mt-3 text-[14px] font-medium text-fg-primary tnum">{[formats?.join(' · '), bytes !== undefined && formatBytes(bytes)].filter(Boolean).join('　')}</p>
          )}
        </div>
        <span className="mt-auto flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[var(--ink)] text-white transition-colors duration-200 group-hover:bg-[var(--deep)]">
          <ArrowDownToLine className="size-5" aria-hidden />
        </span>
      </div>
    </a>
  );
}
