import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useCopy } from '@/lib/copy';
import { FORMATS } from './source';
import { fileUrl, inkOn, kitOf, paletteOf, skinOf, SKINS, type SkinInfo } from './data';
import './press.css';

/** Row of skins; the chip shows four of the inks. */
export function SkinTabs({ value, onChange, skins = SKINS, label = '皮肤', className }: { value: string; onChange: (id: string) => void; skins?: SkinInfo[]; label?: string; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('skin-tabs', className)}>
      {skins.map((s) => (
        <button key={s.id} type="button" role="radio" aria-checked={value === s.id} onClick={() => onChange(s.id)}>
          <i aria-hidden>
            {paletteOf(s.id).main.slice(0, 4).map((c) => (
              <b key={c} style={{ background: c }} />
            ))}
          </i>
          {s.zh}
        </button>
      ))}
    </div>
  );
}

/** Row of plain choices. */
export function Tabs<T extends string>({ value, onChange, items, label, className }: { value: T; onChange: (v: T) => void; items: readonly { value: T; name: ReactNode }[]; label: string; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('skin-tabs', className)}>
      {items.map((i) => (
        <button key={i.value} type="button" role="radio" data-plain aria-checked={value === i.value} onClick={() => onChange(i.value)}>
          {i.name}
        </button>
      ))}
    </div>
  );
}

function InkSwatch({ hex }: { hex: string }) {
  const { copied, copy } = useCopy();
  return (
    <button type="button" onClick={() => void copy(hex.toUpperCase())} style={{ background: hex, color: inkOn(hex) }} aria-label={`${hex}，复制`}>
      <span aria-live="polite">{copied ? '已复制' : hex}</span>
    </button>
  );
}
export function Inks({ colors, className }: { colors: string[]; className?: string }) {
  return (
    <div className={cn('inks', className)}>
      {colors.map((c) => (
        <InkSwatch key={c} hex={c} />
      ))}
    </div>
  );
}

/** A printed picture of the kit, or nothing when this skin does not have it. */
export function Print({ skin, format, className, style, eager }: { skin: string; format: string; className?: string; style?: CSSProperties; eager?: boolean }) {
  const f = kitOf(skin).files[format], F = FORMATS[format], s = skinOf(skin);
  if (!f || !F) return null;
  return <img src={fileUrl(f)} width={F.w} height={F.h} alt={`${s.zh}${F.name}：${s.slogan.join('，')}`} loading={eager ? undefined : 'lazy'} decoding="async" className={cn('print', className)} style={style} />;
}
