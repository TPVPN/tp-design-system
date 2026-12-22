import type { CSSProperties, ReactNode } from 'react';
import { asset } from '@/lib/assets';
import { cn } from '@/lib/cn';
import { paletteOf, skinOf, stillOf, wordsOf } from './data';
import { QR } from './qr';
import './press.css';

export function QrCode({ className, style, color = '#0b0820' }: { className?: string; style?: CSSProperties; color?: string }) {
  return (
    <svg viewBox={`0 0 ${QR.size} ${QR.size}`} className={className} style={style} shapeRendering="crispEdges" role="img" aria-label="tpvpn.com 二维码">
      <path d={QR.path} fill={color} />
    </svg>
  );
}

export interface MiniPosterProps {
  skin: string;
  title?: string[];
  /** Font size in poster widths and centre in heights */
  size?: number;
  y?: number;
  color?: string;
  lead?: string;
  body?: string;
  bar?: boolean;
  logo?: boolean;
  className?: string;
  pictureStyle?: CSSProperties;
  barStyle?: CSSProperties;
  children?: ReactNode;
  label: string;
}
/** A 9:16 poster laid out in HTML over a clean still: for rules and for showing what goes wrong. Units are poster widths. */
export function MiniPoster({ skin, title, size = 0.35, y = 0.385, color, lead, body, bar = true, logo = true, className, pictureStyle, barStyle, children, label }: MiniPosterProps) {
  const words = wordsOf(skin), rows = title ?? skinOf(skin).slogan;
  return (
    <div className={cn('mp', className)} role="img" aria-label={label}>
      <img src={stillOf(skin, 'dawn', true)} alt="" className="mp-picture" style={pictureStyle} loading="lazy" />
      <div className="mp-title display" style={{ color: color ?? paletteOf(skin).type, fontSize: `${size * 100}cqw`, top: `${y * 100}%` }}>
        {rows.map((r, i) => (
          <span key={i}>{r}</span>
        ))}
      </div>
      {logo && (
        <div className="mp-logo">
          <img src={asset('brand/app-icon/web/icon.svg')} alt="" />
          TP 加速器
        </div>
      )}
      {bar && (
        <div className="mp-bar" style={barStyle}>
          <div>
            <b className="display">{lead ?? words?.lead}</b>
            <p>{body ?? words?.body}</p>
          </div>
          <div className="mp-qr">
            <QrCode />
            <span>tpvpn.com</span>
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
