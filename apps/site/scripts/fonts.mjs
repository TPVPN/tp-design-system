#!/usr/bin/env node
/**
 * Site fonts, cut to the characters this site actually uses.
 *
 *   TP Display  WDXL Lubrifont SC (SIL OFL 1.1) — every heading. Source: packages/campaign/fonts.
 *               core = navigation + home page (preloaded), rest = everything else in the sources (fetched on use).
 *               Output is committed: src/assets/fonts/display-{core,rest}.woff2 + display.json (coverage).
 *   TP Text     MiSans (Xiaomi licence, public/licenses) — Chinese body text, variable weight.
 *               Source: the `misans` npm package. Output is generated at build time and not committed.
 *
 *   node scripts/fonts.mjs          build what is out of date (runs before `dev` and `build`)
 *   node scripts/fonts.mjs --write  rebuild everything
 *   node scripts/fonts.mjs --check  exit 1 when a character on the site is missing from the committed display font
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(SITE, '..', '..');
const OUT = path.join(SITE, 'src/assets/fonts');
const TEXT_OUT = path.join(OUT, 'misans');
const TTF = path.join(ROOT, 'packages/campaign/fonts/WDXLLubrifontSC-Regular.ttf');
const VERSION = 2;

const LATIN = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '¡¿ÁÉÍÑÓÚÜáéíñóúüç–—‘’“”…©×→←↑↓';
/** Han, kana-free CJK punctuation and full-width forms. */
const isCjk = (ch) => /\p{Script=Han}|[、-〿︰-﹏＀-￯]/u.test(ch);

async function filesUnder(dir, pattern) {
  if (!existsSync(dir)) return [];
  return (await readdir(dir, { withFileTypes: true, recursive: true }))
    .filter((e) => e.isFile() && pattern.test(e.name) && !e.parentPath.includes('node_modules'))
    .map((e) => path.join(e.parentPath, e.name))
    .sort();
}
/** `titles`: skip descriptions, which are never set in the display face. */
async function cjkOf(files, titles = false) {
  const set = new Set();
  for (const file of files) {
    if (!existsSync(file)) continue;
    let source = await readFile(file, 'utf8');
    if (titles) source = source.replace(/description: '[^']*'/g, '').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    for (const ch of source) if (isCjk(ch)) set.add(ch);
  }
  return set;
}

export async function corpus() {
  const src = path.join(SITE, 'src');
  const core = await cjkOf([
    path.join(src, 'app/routes.tsx'),
    path.join(src, 'pages/Home.tsx'),
    ...(await filesUnder(path.join(src, 'components/home'), /\.tsx?$/)),
    ...(await filesUnder(path.join(src, 'components/layout'), /\.tsx?$/)),
    ...(await filesUnder(path.join(src, 'generated'), /\.json$/)),
  ], true);
  const all = await cjkOf([
    path.join(SITE, 'index.html'),
    path.join(ROOT, 'CHANGELOG.md'),
    ...(await filesUnder(src, /\.(tsx?|css|json|md)$/)).filter((f) => !f.startsWith(OUT)),
    ...(await filesUnder(path.join(SITE, 'public/reference'), /\.(json|md)$/)),
    ...(await filesUnder(path.join(ROOT, 'packages/ui/src'), /\.tsx?$/)),
    ...(await filesUnder(path.join(ROOT, 'packages/press'), /\.(tsx?|m?js|json)$/)),
    ...(await filesUnder(path.join(ROOT, 'packages/campaign/copy'), /\.json$/)),
  ]);
  const sorted = (set) => [...set].sort().join('');
  return { core: sorted(core), rest: sorted([...all].filter((ch) => !core.has(ch))) };
}

const range = (text) => {
  const points = [...text].map((c) => c.codePointAt(0)).sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < points.length; i++) {
    let j = i;
    while (points[j + 1] === points[j] + 1) j++;
    out.push(i === j ? `U+${points[i].toString(16)}` : `U+${points[i].toString(16)}-${points[j].toString(16)}`);
    i = j;
  }
  return out.join(',');
};
const read = async (file) => (existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : null);
const log = (msg) => console.log(`[fonts] ${msg}`);

async function display({ core, rest }, { force, check }) {
  const metaFile = path.join(OUT, 'display.json');
  const have = await read(metaFile);
  const covered = new Set((have?.core ?? '') + (have?.rest ?? '') + (have?.absent ?? ''));
  const missing = [...core, ...rest].filter((ch) => !covered.has(ch));
  if (check) {
    if (missing.length) {
      console.error(`[fonts] ${missing.length} character(s) missing from the display font: ${missing.join('')}\nRun: pnpm --filter @tpvpn/site fonts`);
      process.exit(1);
    }
    return log(`display font covers all ${core.length + rest.length} characters`);
  }
  if (!force && !missing.length) return log('display font is up to date');
  if (!existsSync(TTF)) throw new Error(`${missing.join('')} missing from the display font and ${path.relative(ROOT, TTF)} not found`);
  const { default: subsetFont } = await import('subset-font');
  const ttf = await readFile(TTF);
  const cmap = await covers(ttf, core + rest);
  const absent = [...core, ...rest].filter((ch) => !cmap.has(ch)).join('');
  const keep = (text) => [...text].filter((ch) => cmap.has(ch)).join('');
  const parts = { core: keep(core), rest: keep(rest) };
  for (const [name, text] of Object.entries(parts)) {
    const buffer = await subsetFont(ttf, name === 'core' ? LATIN + text : text, { targetFormat: 'woff2' });
    await writeFile(path.join(OUT, `display-${name}.woff2`), buffer);
    log(`display-${name}: ${[...text].length} characters, ${(buffer.length / 1024).toFixed(0)} KB`);
  }
  await writeFile(metaFile, JSON.stringify({ font: 'WDXL Lubrifont SC', license: 'SIL OFL 1.1', ...parts, absent }, null, 1) + '\n');
  await writeFile(
    path.join(OUT, 'display.css'),
    `/* Generated by scripts/fonts.mjs — do not edit. */\n` +
      Object.entries(parts)
        .map(
          ([name, text]) =>
            `@font-face { font-family: 'TP Display'; src: url('./display-${name}.woff2') format('woff2'); font-weight: 100 900; font-display: swap; unicode-range: ${range(name === 'core' ? LATIN + text : text)}; }`,
        )
        .join('\n') +
      '\n',
  );
  if (absent) log(`not in the face, falls back to MiSans: ${absent}`);
}

/** Characters of `text` that a TrueType file maps (format 4 / 12 cmap). */
async function covers(ttf, text) {
  const view = new DataView(ttf.buffer, ttf.byteOffset, ttf.byteLength);
  let cmap = 0;
  for (let i = 0; i < view.getUint16(4); i++) if (view.getUint32(12 + i * 16) === 0x636d6170) cmap = view.getUint32(12 + i * 16 + 8);
  const found = new Set();
  for (let i = 0; i < view.getUint16(cmap + 2); i++) {
    const t = cmap + view.getUint32(cmap + 4 + i * 8 + 4);
    const format = view.getUint16(t);
    if (format === 4) {
      const n = view.getUint16(t + 6) / 2;
      for (const ch of text) {
        const c = ch.codePointAt(0);
        for (let s = 0; s < n; s++) {
          const end = view.getUint16(t + 14 + s * 2);
          if (c > end) continue;
          const start = view.getUint16(t + 16 + n * 2 + s * 2);
          if (c >= start) {
            const delta = view.getUint16(t + 16 + n * 4 + s * 2);
            const ro = t + 16 + n * 6 + s * 2;
            const offset = view.getUint16(ro);
            const glyph = offset ? view.getUint16(ro + offset + (c - start) * 2) : (c + delta) & 0xffff;
            if (glyph) found.add(ch);
          }
          break;
        }
      }
    } else if (format === 12) {
      const n = view.getUint32(t + 12);
      const groups = Array.from({ length: n }, (_, g) => [view.getUint32(t + 16 + g * 12), view.getUint32(t + 20 + g * 12)]);
      for (const ch of text) if (groups.some(([a, b]) => ch.codePointAt(0) >= a && ch.codePointAt(0) <= b)) found.add(ch);
    }
  }
  return found;
}

async function text({ core, rest }, { force }) {
  const chars = core + rest;
  const hash = createHash('sha256').update(`${VERSION}:${chars}`).digest('hex').slice(0, 16);
  const stamp = path.join(TEXT_OUT, 'stamp.json');
  if (!force && (await read(stamp))?.hash === hash) return log('text font is up to date');
  const { default: subsetFont } = await import('subset-font');
  const dir = path.join(path.dirname(createRequire(import.meta.url).resolve('misans')));
  const css = await readFile(path.join(dir, 'MiSansVF.min.css'), 'utf8');
  await rm(TEXT_OUT, { recursive: true, force: true });
  await mkdir(TEXT_OUT, { recursive: true });
  const faces = [];
  let bytes = 0;
  const left = new Set(chars);
  for (const [, body] of css.matchAll(/@font-face\{(.*?)\}/g)) {
    const file = /url\('([^']+)'\)/.exec(body)[1];
    const ranges = /unicode-range:([^;}]+)/.exec(body)[1].split(',').map((r) => r.trim().slice(2).split('-').map((x) => parseInt(x, 16)));
    const mine = [...left].filter((ch) => ranges.some(([a, b = a]) => ch.codePointAt(0) >= a && ch.codePointAt(0) <= b)).join('');
    if (!mine) continue;
    for (const ch of mine) left.delete(ch);
    const buffer = await subsetFont(await readFile(path.join(dir, file)), mine, { targetFormat: 'woff2' });
    const name = `text-${faces.length}.woff2`;
    await writeFile(path.join(TEXT_OUT, name), buffer);
    bytes += buffer.length;
    faces.push(`@font-face { font-family: 'TP Text'; src: url('./${name}') format('woff2'); font-weight: 150 700; font-display: swap; unicode-range: ${range(mine)}; }`);
  }
  await writeFile(path.join(TEXT_OUT, 'text.css'), `/* Generated by scripts/fonts.mjs — MiSans, licence: public/licenses/MiSans-Font-License-Agreement.pdf */\n${faces.join('\n')}\n`);
  await writeFile(stamp, JSON.stringify({ hash }));
  log(`text font: ${[...chars].length - left.size} characters in ${faces.length} files, ${(bytes / 1024).toFixed(0)} KB${left.size ? `; not in MiSans: ${[...left].join('')}` : ''}`);
}

const flags = { force: process.argv.includes('--write'), check: process.argv.includes('--check') };
await mkdir(OUT, { recursive: true });
const chars = await corpus();
await display(chars, flags);
if (!flags.check) await text(chars, flags);
