// Entry of the synced print engine (sync.mjs). `three` and the terrain code load only when a picture is played.
export { FORMATS, FILMS } from '../campaign/formats.js';
export { river } from './engine/river.js';
export const loadEngine = () => import('./engine/scene.js').then((m) => m.Press);
export const loadShots = () => import('./engine/shots.js').then(({ SHOTS, partsOf }) => ({ SHOTS, partsOf }));
