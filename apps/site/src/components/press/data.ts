/** Skins, their colours and their printed kit, as the pages use them. Everything is read from lists: a new skin shows up by itself. */
import { useEffect, useState } from 'react';
import { asset } from '@/lib/assets';
import kitData from './campaign.json';
import { copyData, FORMATS, hasSkin, mediaUrl, palettesData, skinsData, type PressFormat } from './source';

export interface SkinInfo {
  id: string;
  zh: string;
  en: string;
  window: [string, string] | null;
  day: string | null;
  slogan: [string, string];
  verb: string;
  verbEn: string;
  scene?: string;
  note?: string;
}
export interface Palette {
  main: string[];
  type: string;
  current: string[];
  ink: string[];
  /** Poster adjustments of the skin, by format */
  formats: Record<string, Partial<PressFormat>>;
  dawn: Record<'sky' | 'moon' | 'land' | 'sea' | 'obj', string[]> & { type: string };
  night: Record<'sky' | 'moon' | 'land' | 'sea' | 'obj', string[]> & { type: string };
}
export interface KitFile {
  href: string;
  bytes: number;
  w?: number;
  h?: number;
  count?: number;
}
export interface KitWords {
  brand: string;
  date?: string;
  title: [string, string];
  lead: string;
  body: string;
  url: string;
  follow?: string;
}
export interface Kit {
  files: Record<string, KitFile>;
  films: Record<string, KitFile>;
  zip?: KitFile;
  article?: KitFile;
  langs?: Record<string, Record<string, KitFile>>;
}

export const ALL_SKINS = skinsData.skins as unknown as SkinInfo[];
const palettes = palettesData as unknown as Record<string, Palette>;
const kits = (kitData as unknown as { skins: Record<string, Kit> }).skins;

/** Skins that can be shown: engine file and colours are here. */
export const SKINS = ALL_SKINS.filter((s) => hasSkin(s.id) && palettes[s.id]);
export const SEASONS = ALL_SKINS.filter((s) => s.window).sort((a, b) => a.window![0].localeCompare(b.window![0]));
export const paletteOf = (id: string): Palette => palettes[id] ?? palettes.base!;
export const kitOf = (id: string): Kit => kits[id] ?? { files: {}, films: {} };
/** Words on the printed kit: title, lead, body, date. */
export const wordsOf = (id: string): KitWords | undefined => copyData[id]?.zh;
export const skinOf = (id: string): SkinInfo => ALL_SKINS.find((s) => s.id === id) ?? ALL_SKINS[0]!;
export const fileUrl = (f: KitFile): string => asset(f.href);
/** Skins with a printed picture of this format. */
export const printedIn = (format: string): SkinInfo[] => SKINS.filter((s) => kitOf(s.id).files[format]);
export const FORMAT_NAMES = Object.keys(FORMATS);

/** Still of a world, one image pixel per dot. Falls back to the skin's first world. */
export function stillOf(id: string, shot = 'dawn', tall = false): string | undefined {
  if (shot === 'current' || shot === 'ink') return undefined;
  const m = tall ? '-m' : '';
  return mediaUrl(`skins/${id}/${shot}${m}.webp`) ?? mediaUrl(`skins/${id}/dawn${m}.webp`);
}

/** Worlds of the home page, in reading order. */
export const WORLDS: { shot: string; name: string }[] = [
  { shot: 'dawn', name: '首屏' },
  { shot: 'network', name: '节点' },
  { shot: 'current', name: '选路' },
  { shot: 'ink', name: '加密' },
  { shot: 'china', name: '回国' },
  { shot: 'ai', name: 'AI' },
  { shot: 'game', name: '游戏' },
  { shot: 'bridge', name: '企业' },
  { shot: 'night', name: '结尾' },
];

// ---- calendar ----------------------------------------------------------------------------------------------
export const TZ = skinsData.timezone;
export const dayOf = (date: Date): string => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
export const skinOn = (day: string): SkinInfo => SEASONS.find((s) => day >= s.window![0] && day <= s.window![1]) ?? skinOf('base');
/** Today in the calendar's time zone; null until the page runs, so prerendered pages carry no date. */
export function useToday(): string | null {
  const [day, setDay] = useState<string | null>(null);
  useEffect(() => setDay(dayOf(new Date())), []);
  return day;
}
export const short = (day: string): string => day.slice(5).split('-').map(Number).join('/');
export const range = (s: SkinInfo): string => (s.window ? `${short(s.window[0])} – ${short(s.window[1])}` : '其余日子');

// ---- colour ------------------------------------------------------------------------------------------------
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string): number => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** Ink or white, whichever reads better on a colour. */
export const inkOn = (hex: string): string => (contrast('#0b0820', hex) >= contrast('#ffffff', hex) ? '#0b0820' : '#ffffff');
