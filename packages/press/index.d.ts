export interface FormatTitle {
  /** Font size in picture widths */
  size: number;
  /** Centre of the title block in picture heights */
  y: number;
  lines: number;
  align?: 'left' | 'center';
  x?: number;
}
export interface PressFormat {
  w: number;
  h: number;
  dot: number;
  name: string;
  title: FormatTitle | null;
  tilt?: number;
  near?: number;
  air?: number;
  side?: boolean;
  print?: boolean;
  /** Parts of the height kept free at the top and bottom */
  safe?: [number, number];
  bird?: [number, number] | null;
  bar: 'stack' | 'row' | 'qr' | 'none';
  logo?: string;
}
export const FORMATS: Record<string, PressFormat>;
export const FILMS: Record<string, { w: number; h: number; dot: number; like: string }>;
export const river: (z: number) => number;

export interface PressEnv {
  tall: boolean;
  side: boolean;
  still: boolean;
  format: string;
  vw: number;
  vh: number;
  mouse: { x: number; y: number };
}
export interface PressView {
  scene: string;
  plate: string;
  pos?: number[];
  look?: number[];
  near?: number;
  air?: number;
  tilt?: number;
  type?: { slot: string; cy: number; s: number; y: number; show: number };
  [key: string]: unknown;
}
export type PressShot = (p: number, t: number, env: PressEnv) => PressView;
export interface PressSkin {
  id: string;
  plates: Record<string, Record<string, string[] | string>>;
  shots: Record<string, PressShot>;
  formats?: Record<string, Partial<PressFormat>>;
  poster?: PressFrame;
  posters?: Record<string, PressFrame>;
  film?: (t: number, T: number, env: PressEnv, base: PressFrame) => PressFrame;
  bird?: string;
}
export interface PressFrame {
  shot?: string;
  p?: number;
  t?: number;
  dev?: number;
  title?: { show?: number; y?: number };
  bird?: number[] | null;
}
export declare class Press {
  constructor(canvas: HTMLCanvasElement, options: { earth: string; still?: boolean; skin?: PressSkin | null });
  dot?: number;
  low?: boolean;
  disposed?: boolean;
  prepare(scenes: string[], still?: boolean): Promise<void>;
  resize(w: number, h: number): void;
  text(slot: string, draw: (x: CanvasRenderingContext2D, w: number, h: number, dpr: number) => void): void;
  render(a: PressView, b: PressView | null, edge: number, t: number, dev?: number): void;
  dispose(): void;
}
export const loadEngine: () => Promise<typeof Press>;
export const loadShots: () => Promise<{ SHOTS: Record<string, PressShot>; partsOf: (names: string[]) => string[] }>;
