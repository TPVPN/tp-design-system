import type { WorldName } from '@/lib/worlds';

/**
 * Colour of the public visual (tpvpn.com, posters, WeChat, social). The App and the console keep the design tokens
 * of `@tpvpn/tokens`.
 */

/** Ink, paper and the two blues. */
export const INKS = [
  { name: '墨', token: 'site-ink', hex: '#0b0820', use: '标题、正文、按钮、粗线' },
  { name: '次墨', token: 'site-soft', hex: '#45415a', use: '说明文字' },
  { name: '淡墨', token: 'site-muted', hex: '#5d5a70', use: '日期、页脚' },
  { name: '纸', token: 'site-glaze', hex: '#ffffff', use: '页面、信息条、Logo 底' },
  { name: '冰', token: 'site-ice', hex: '#f1eef9', use: '卡片、代码块、表单底' },
  { name: '细线', token: 'site-line', hex: '#d9d5e6', use: '表格行线' },
] as const;

/** Accents: only on pictures, titles and small marks. */
export const ACCENTS = [
  { name: '朱红', token: 'site-red', hex: '#ff4326', use: '晨的标题' },
  { name: '金', token: 'site-gold', hex: '#ffd23a', use: '标记、省钱标签' },
  { name: '橙', token: 'site-orange', hex: '#ff7a2e', use: '选路' },
  { name: '紫', token: 'site-violet', hex: '#7c4dff', use: '加密' },
  { name: '玫红', token: 'site-rose', hex: '#c80f4c', use: '浅粉底上的强调字' },
  { name: '青绿', token: 'site-aqua', hex: '#12a57a', use: '山色' },
] as const;

export const BANDS = [
  { key: 'sky', name: '天' },
  { key: 'moon', name: '月' },
  { key: 'land', name: '山' },
  { key: 'sea', name: '水' },
  { key: 'obj', name: '物' },
] as const;
export type BandKey = (typeof BANDS)[number]['key'];

export interface PressPlate extends Record<BandKey, readonly string[]> {
  id: string;
  name: string;
  /** The website picture printed with these inks */
  world: WorldName;
  /** Ink of a title set on the picture */
  type: string;
}

/** Five ink bands per picture, light to dark, plus the title ink. */
export const PRESS_PLATES: readonly PressPlate[] = [
  { id: 'dawn', name: '晨', world: 'dawn', sky: ['#cfe6ff', '#ffffff', '#ffe1ea', '#ffa9c0', '#ff7d9c'], moon: ['#ffe27a', '#ffc21a'], land: ['#ffe9ee', '#bdefd9', '#1db48c', '#1677ff', '#0a2aa0'], sea: ['#fff4f7', '#ffb9cc', '#5ba8ff', '#1677ff', '#1677ff'], obj: ['#ffffff', '#ff4326'], type: '#ff4326' },
  { id: 'night', name: '夜', world: 'night', sky: ['#0a0f45', '#1626a0', '#2f55f5', '#7fb2ff', '#ffc9da'], moon: ['#fff7cf', '#ffd84d'], land: ['#5d8cff', '#2a49e0', '#1424a0', '#0b1360', '#070a33'], sea: ['#ffe9a8', '#6e9bff', '#2236d0', '#101a7c', '#0a0f45'], obj: ['#ffe27a', '#ff7d9c', '#3a1488'], type: '#ff5c7a' },
  { id: 'globe', name: '蓝', world: 'network', sky: ['#1068e6', '#1068e6', '#3f90ff'], moon: ['#ffffff', '#ffffff'], land: ['#0a2aa0', '#0fa587', '#7fe3a8', '#ffe98a', '#ffffff'], sea: ['#0b3fc4', '#1677ff', '#3f90ff'], obj: ['#ffd23a', '#ffd23a'], type: '#ffffff' },
  { id: 'china', name: '朱', world: 'china', sky: ['#e5271e', '#ff4a2b', '#ff8240', '#ffc24a', '#ffe08a'], moon: ['#fff6d6', '#ffe9a0'], land: ['#ffc24a', '#ff7a3a', '#d9201f', '#8e0f2e', '#4a0a2a'], sea: ['#ffd978', '#ff9a45', '#e5271e', '#9e1230', '#6a0d2c'], obj: ['#ffe9b0', '#c2182a', '#5a0a2a'], type: '#ffffff' },
  { id: 'ai', name: '紫', world: 'ai', sky: ['#4a1fd6', '#7343ff', '#a987ff', '#e3c8ff', '#ffe3f3'], moon: ['#ffffff', '#ffd9f2'], land: ['#e3c8ff', '#a06cff', '#5b2be0', '#2c1192', '#160a54'], sea: ['#f3dcff', '#b48cff', '#5b2be0', '#2c1192', '#210d74'], obj: ['#ffffff', '#ff7bc4', '#5b1fc0'], type: '#ffffff' },
  { id: 'game', name: '绿', world: 'game', sky: ['#007a63', '#00a87e', '#4fdba0', '#c6f89a', '#f6ffb8'], moon: ['#ffffff', '#fff27a'], land: ['#c6f89a', '#3ccb92', '#008a6c', '#00554f', '#05302f'], sea: ['#deffb0', '#5fe0a6', '#008a6c', '#00554f', '#05403e'], obj: ['#fff27a', '#ff5a3c', '#7a1238'], type: '#ffffff' },
  { id: 'biz', name: '青', world: 'bridge', sky: ['#0b55d9', '#1677ff', '#63b0ff', '#c5e6ff', '#fff3c4'], moon: ['#ffe27a', '#ffc21a'], land: ['#ddf1ff', '#7cc2ff', '#1a6ff0', '#0a37a8', '#071e66'], sea: ['#fff3c4', '#8fd0ff', '#1677ff', '#0a37a8', '#082b86'], obj: ['#ffe27a', '#ff9a1f', '#a33a08'], type: '#ffffff' },
  { id: 'ember', name: '橙', world: 'route', sky: ['#ff5a1f', '#ff7a2e', '#ffa63d', '#ffd75e', '#fff0b0'], moon: ['#fff6d6', '#ffe9a0'], land: ['#ffe08a', '#ff9a45', '#e0431f', '#8a1240', '#3a0838'], sea: ['#fff0b0', '#ffb04a', '#ff6a28', '#b0204a', '#6a0f44'], obj: ['#ffffff', '#fff3b8', '#1677ff', '#0a2aa0'], type: '#ffffff' },
  { id: 'violet', name: '墨紫', world: 'tunnel', sky: ['#0b0820', '#1b0f5c', '#3a1fb8', '#7c4dff', '#c9b2ff'], moon: ['#ffffff', '#ffd9f2'], land: ['#7c4dff', '#4522c8', '#24107a', '#130a48', '#0b0820'], sea: ['#c9b2ff', '#7c4dff', '#3a1fb8', '#1b0f5c', '#0b0820'], obj: ['#ffffff', '#ff7bc4', '#7c4dff', '#2c1192'], type: '#ffffff' },
  { id: 'rose', name: '玫瑰', world: 'stele', sky: ['#ffffff', '#ffe6ee', '#ffc6d5', '#ff9db8', '#ff7d9c'], moon: ['#ffffff', '#ffe9a0'], land: ['#fff0f4', '#ffb3c7', '#e8557f', '#a01350', '#4a0530'], sea: ['#fff6f8', '#ffc6d5', '#ff8fae', '#d8456f', '#a01350'], obj: ['#ffffff', '#ffb9cb', '#c4285f', '#36051e'], type: '#b80f4a' },
  { id: 'noon', name: '金', world: 'devices', sky: ['#ffc21a', '#ffd23a', '#ffe27a', '#fff2be', '#ffffff'], moon: ['#ffffff', '#fff2be'], land: ['#fff2be', '#8fe0c0', '#12a57a', '#0b57c8', '#0a2a8c'], sea: ['#ffffff', '#bfe0ff', '#5ba8ff', '#1677ff', '#0b4fd0'], obj: ['#ffffff', '#ff8fb8', '#ff4326', '#4a0a3a'], type: '#0b0820' },
  { id: 'tide', name: '潮', world: 'moons', sky: ['#06363a', '#0a5a5c', '#0f8a84', '#5fd0b8', '#d8f7d8'], moon: ['#fffbe0', '#ffd84d', '#0f8a84', '#0a4a4e'], land: ['#a8ecd0', '#38b49c', '#0c7a78', '#074a50', '#042a30'], sea: ['#fff3b8', '#8fe6cc', '#1a9c90', '#07666a', '#064046'], obj: ['#fffbe0', '#ffd84d', '#0a4a4e'], type: '#fff3b8' },
  { id: 'harbor', name: '港', world: 'lighthouse', sky: ['#2a49e0', '#5d7cff', '#a9b8ff', '#ffd3df', '#ffb39a'], moon: ['#fff6d6', '#ffe08a'], land: ['#ffd3df', '#a9a4ff', '#4a55e0', '#1a2390', '#0b1050'], sea: ['#ffe08a', '#ffb8c4', '#8a93ff', '#2f49d8', '#14208c'], obj: ['#ffffff', '#ff5a3c', '#8c0f3a'], type: '#ffffff' },
  { id: 'mint', name: '薄荷', world: 'frame', sky: ['#ffffff', '#e2fbef', '#b8f2d6', '#7fe0bc', '#3ac49a'], moon: ['#fff6c8', '#ffe27a'], land: ['#ecfdf4', '#a8ecd0', '#38b49c', '#0c6e80', '#083a5c'], sea: ['#ffffff', '#c6f6e2', '#6fd8c0', '#1c96a0', '#0c5a78'], obj: ['#ffffff', '#5ba8ff', '#1677ff', '#0a2aa0'], type: '#0a4a5c' },
];
