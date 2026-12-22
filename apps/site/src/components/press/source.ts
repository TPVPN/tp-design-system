/** The only place that reaches into packages/press and packages/campaign. */
import type { KitWords } from './data';
import type { PressSkin } from '../../../../../packages/press/index.js';

export { FORMATS, FILMS, loadEngine, loadShots, river } from '../../../../../packages/press/index.js';
export type * from '../../../../../packages/press/index.js';
export { default as skinsData } from '../../../../../packages/press/skins.json';
export { default as palettesData } from '../../../../../packages/press/palettes.json';

const skinModules = import.meta.glob<{ default: PressSkin }>('../../../../../packages/press/engine/skins/*.js');
const media = import.meta.glob<string>('../../../../../packages/press/media/**/*.{webp,png}', { query: '?url', import: 'default', eager: true });

const at = (path: string) => `../../../../../packages/press/${path}`;
export const mediaUrl = (path: string): string | undefined => media[at(`media/${path}`)];
export const hasSkin = (id: string): boolean => id === 'base' || at(`engine/skins/${id}.js`) in skinModules;
export const loadSkin = async (id: string): Promise<PressSkin | null> => (id === 'base' ? null : ((await skinModules[at(`engine/skins/${id}.js`)]?.())?.default ?? null));

const copies = import.meta.glob<Record<string, KitWords>>('../../../../../packages/campaign/copy/*.json', { import: 'default', eager: true });
export const copyData = Object.fromEntries(Object.entries(copies).map(([k, v]) => [k.split('/').pop()!.replace('.json', ''), v]));
