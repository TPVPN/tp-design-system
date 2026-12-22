#!/usr/bin/env node
/**
 * Copies the print engine and the seasonal skins of the product site into this package.
 *
 *   node packages/press/sync.mjs <path to tp-web>     (or TP_PRESS=<path>)
 *
 * Writes (generated, do not edit by hand):
 *   engine/{scene,shots,plates,river}.js   the engine
 *   engine/skins/<id>.js                   every skin listed in skins.json that exists there, with the files it imports
 *   media/*                                globe texture, swallow, and the everyday stills (stills.py draws those of the seasons)
 *   palettes.json                          inks of each skin, five of them picked as its main colours, and its poster adjustments
 * A skin whose file is not there yet is left out; the pages show it as soon as it is synced.
 */
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(process.argv[2] ?? process.env.TP_PRESS ?? '');
const SRC = path.join(WEB, 'components', 'press');
if (!existsSync(path.join(SRC, 'scene.js'))) {
  console.error(`[press] ${SRC}/scene.js not found. Usage: node packages/press/sync.mjs <path to tp-web>`);
  process.exit(1);
}
const { skins } = JSON.parse(await readFile(path.join(HERE, 'skins.json'), 'utf8'));
const ENGINE = path.join(HERE, 'engine');
const MEDIA = path.join(HERE, 'media');
const banner = (from) => `// Synced from tp-web/components/press/${from} by packages/press/sync.mjs. Do not edit here.\n`;

/** Copies a module and whatever it imports by relative path. */
const done = new Set();
async function take(rel) {
  if (done.has(rel)) return;
  done.add(rel);
  const code = await readFile(path.join(SRC, rel), 'utf8');
  const to = path.join(ENGINE, rel);
  await mkdir(path.dirname(to), { recursive: true });
  await writeFile(to, banner(rel) + code);
  for (const [, dep] of code.matchAll(/from\s+['"](\.{1,2}\/[^'"]+)['"]/g))
    await take(path.normalize(path.join(path.dirname(rel), dep.endsWith('.js') ? dep : `${dep}.js`)));
}

await rm(ENGINE, { recursive: true, force: true });
await take('scene.js');
await take('shots.js');
const ready = [];
for (const { id } of skins)
  if (id !== 'base' && existsSync(path.join(SRC, 'skins', `${id}.js`))) {
    await take(path.join('skins', `${id}.js`));
    ready.push(id);
  }

// Media: the newest dated folder.
const root = path.join(WEB, 'public', 'media', 'press');
const day = (await readdir(root)).filter((d) => /^\d{4}-/.test(d)).sort().at(-1);
await mkdir(MEDIA, { recursive: true });
const wanted = new Set(['earth.webp', 'swallow.png']);
const WORLDS = ['dawn', 'network', 'china', 'ai', 'game', 'bridge', 'night'].flatMap((n) => [`${n}.webp`, `${n}-m.webp`]);
/** The everyday stills come from the product site; those of a season are drawn here by stills.py. */
async function stills(id) {
  const from = path.join(root, day);
  const to = path.join(MEDIA, 'skins', id);
  await mkdir(to, { recursive: true });
  let n = 0;
  for (const f of WORLDS) {
    if (id === 'base' && existsSync(path.join(from, f))) await copyFile(path.join(from, f), path.join(to, f));
    n += existsSync(path.join(to, f)) ? 1 : 0;
  }
  if (n < WORLDS.length) console.warn(`[press] ${id}: ${n}/${WORLDS.length} stills. Draw them: python3 packages/press/stills.py ${path.relative(process.cwd(), WEB) || '.'} ${id}`);
}

// ---- five main inks ------------------------------------------------------------------------------------------
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
function lab(hex) {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0815 * b),
    m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b),
    s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
}
const chroma = (h) => Math.hypot(...lab(h).slice(1));
const apart = (a, b) => {
  const A = lab(a), B = lab(b);
  return Math.hypot((A[0] - B[0]) * 0.7, (A[1] - B[1]) * 1.6, (A[2] - B[2]) * 1.6);
};
/** Starts from the strongest ink of the sky, then adds the ink that is furthest from those already taken. */
function pick(plate) {
  const all = [...new Set(['sky', 'land', 'obj', 'sea', 'moon'].flatMap((k) => plate[k]).map((c) => c.toLowerCase()))];
  const vivid = all.filter((c) => chroma(c) > 0.07);
  const pool = vivid.length >= 5 ? vivid : all;
  const sky = plate.sky.map((c) => c.toLowerCase());
  const out = [[...sky].sort((a, b) => chroma(b) - chroma(a))[0]];
  while (out.length < 5) {
    const next = pool
      .filter((c) => !out.includes(c))
      .map((c) => [Math.min(...out.map((o) => apart(o, c))) * (0.6 + 2 * chroma(c)), c])
      .sort((a, b) => b[0] - a[0])[0];
    if (!next) break;
    out.push(next[1]);
  }
  return out;
}

const { PLATES } = await import(pathToFileURL(path.join(ENGINE, 'plates.js')).href);
const palettes = {};
for (const skin of skins) {
  let plates = PLATES, formats = {};
  if (skin.id !== 'base') {
    if (!ready.includes(skin.id)) continue;
    // Read from the source: `three` is only a peer there and skins do not import it.
    const mod = (await import(pathToFileURL(path.join(ENGINE, 'skins', `${skin.id}.js`)).href)).default;
    plates = { ...PLATES, ...mod.plates };
    formats = mod.formats ?? {};
    if (mod.bird) wanted.add(mod.bird);
  }
  const main = skin.colors ?? pick(plates.dawn);
  palettes[skin.id] = {
    main,
    type: plates.dawn.type,
    dawn: plates.dawn,
    night: plates.night,
    // Skies of the two pictures without a landscape, and what the skin moves on its posters
    current: plates.route.sky,
    ink: plates.ink.sky,
    formats,
  };
}
await writeFile(path.join(HERE, 'palettes.json'), JSON.stringify(palettes, null, 2) + '\n');

for (const f of wanted) {
  const from = path.join(root, day, f);
  if (!existsSync(from)) { console.warn(`[press] media ${f} not found in ${day}`); continue; }
  await mkdir(path.dirname(path.join(MEDIA, f)), { recursive: true });
  await copyFile(from, path.join(MEDIA, f));
}
for (const id of ['base', ...ready]) await stills(id);
const missing = skins.map((s) => s.id).filter((id) => id !== 'base' && !ready.includes(id));
console.log(`[press] engine + ${ready.length} skin(s): ${ready.join(', ') || 'none'}${missing.length ? `; not there yet: ${missing.join(', ')}` : ''}`);
for (const [id, p] of Object.entries(palettes)) console.log(`  ${id.padEnd(8)} ${p.main.join(' ')}  title ${p.type}`);
