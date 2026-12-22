#!/usr/bin/env node
/**
 * sync-campaign — turns the printed campaign kit into what the site shows and hands out.
 *
 *   packages/campaign/dist/<skin>/*.png      → public/campaign/<skin>/<format>.webp   (full size; the smaller of lossless and lossy)
 *   packages/campaign/dist/<skin>-<lang>/…   → public/campaign/<skin>/<lang>/…
 *   packages/campaign/dist/<skin>/film-*.mp4 → public/campaign/<skin>/film-*.mp4      (re-encoded when ffmpeg is there)
 *   packages/campaign/dist/<skin>/*          → public/campaign/<skin>/tp-<skin>.zip   (original PNG, GIF, article; films stay separate)
 *                                            → public/campaign/manifest.json and src/components/press/campaign.json
 *
 * Skins come from packages/press/skins.json; a folder that is not there is skipped and earlier output is kept, so a
 * build without the originals still works. Files whose source has not changed are not made again.
 *   --force  make everything again
 */
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { createWriteStream, existsSync } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(SITE, '..', '..');
const KIT = path.join(ROOT, 'packages', 'campaign');
const DIST = path.join(KIT, 'dist');
const OUT = path.join(SITE, 'public', 'campaign');
const COPY = path.join(SITE, 'src', 'components', 'press', 'campaign.json');
const FORCE = process.argv.includes('--force');
const VERSION = 2;

const require = createRequire(path.join(ROOT, 'packages', 'brand', 'package.json'));
const log = (m) => console.log(`[sync-campaign] ${m}`);
const kb = (n) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`);
const sha = (...parts) => {
  const h = createHash('sha1').update(String(VERSION));
  for (const p of parts) h.update(p);
  return h.digest('hex').slice(0, 12);
};
const size = async (f) => (await stat(f)).size;

const { skins } = JSON.parse(await readFile(path.join(ROOT, 'packages', 'press', 'skins.json'), 'utf8'));
const { FORMATS, FILMS } = await import(pathToFileURL(path.join(KIT, 'formats.js')).href);
const { buildArticles } = await import(pathToFileURL(path.join(KIT, 'wechat', 'build.mjs')).href);
const old = existsSync(COPY) ? JSON.parse(await readFile(COPY, 'utf8')) : { skins: {} };
const hasFfmpeg = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0;
await mkdir(OUT, { recursive: true });
await buildArticles();

/** One still. Halftone pictures are usually smallest without loss. */
async function picture(from, to) {
  const sharp = require('sharp');
  const [a, b] = await Promise.all([
    sharp(from).webp({ lossless: true, effort: 6 }).toBuffer(),
    sharp(from).webp({ quality: 86, effort: 5 }).toBuffer(),
  ]);
  await writeFile(to, a.length <= b.length ? a : b);
}
async function film(from, to) {
  if (!hasFfmpeg) return copyFile(from, to);
  const tmp = `${to}.tmp.mp4`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', from, '-an', '-c:v', 'libx264', '-crf', '31', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp], { stdio: ['ignore', 'ignore', 'ignore'] });
  await copyFile((await size(tmp)) < (await size(from)) ? tmp : from, to);
  await rm(tmp, { force: true });
}
/** Fixed dates, so an unchanged kit gives the same archive. */
async function archive(files, to) {
  const archiver = require('archiver');
  await new Promise((done, fail) => {
    const zip = archiver('zip', { zlib: { level: 9 } }), out = createWriteStream(to);
    out.on('close', done);
    zip.on('error', fail);
    zip.pipe(out);
    for (const [name, data] of files) zip.append(data, { name, date: new Date('2026-12-22T00:00:00Z') });
    zip.finalize();
  });
}

const manifest = { skins: {} };
for (const skin of skins) {
  const { id } = skin;
  const dir = path.join(DIST, id);
  const out = path.join(OUT, id);
  const was = old.skins[id] ?? { files: {}, films: {} };
  const now = { files: {}, films: {} };
  const packed = [];
  /** Makes `to` from `from` when it is new; returns what the manifest says about it. */
  const make = async (from, rel, before, fn, extra) => {
    const to = path.join(out, rel);
    if (!existsSync(from)) return before && existsSync(to) ? before : null;
    const src = sha(await readFile(from));
    if (!FORCE && before?.src === src && existsSync(to)) return before;
    await mkdir(path.dirname(to), { recursive: true });
    try {
      await fn(from, to);
    } catch {
      // Still being written by the renderer, or broken: the next run picks it up.
      console.warn(`[sync-campaign] ⚠ ${id}/${rel}: could not read ${path.relative(ROOT, from)}, skipped`);
      await rm(`${to}.tmp.mp4`, { force: true });
      return before && existsSync(to) ? before : null;
    }
    log(`${id}/${rel} ${kb(await size(from))} → ${kb(await size(to))}`);
    return { href: `campaign/${id}/${rel}`, ...extra, bytes: await size(to), src };
  };
  const stills = async (folder, sub, before) => {
    const files = {};
    for (const [name, f] of Object.entries(FORMATS)) {
      const from = path.join(folder, `${name}.png`);
      const item = await make(from, `${sub}${name}.webp`, before?.[name], picture, { w: f.w, h: f.h });
      if (item) files[name] = item;
      if (existsSync(from)) packed.push([`tp-${id}/${sub}${name}.png`, from]);
    }
    return files;
  };
  now.files = await stills(dir, '', was.files);
  for (const [name, f] of Object.entries(FILMS)) {
    const item = await make(path.join(dir, `${name}.mp4`), `${name}.mp4`, was.films[name], film, { w: f.w, h: f.h });
    if (item) now.films[name] = item;
  }
  const article = await make(path.join(dir, 'wechat-article.html'), 'wechat-article.html', was.article, copyFile, {});
  if (article) now.article = article;
  for (const f of ['wechat-article.html', 'wechat-motion.gif']) if (existsSync(path.join(dir, f))) packed.push([`tp-${id}/${f}`, path.join(dir, f)]);
  // Other languages: dist/<skin>-<lang>
  const langs = existsSync(DIST) ? (await readdir(DIST)).filter((d) => d.startsWith(`${id}-`)).map((d) => d.slice(id.length + 1)) : [];
  for (const lang of new Set([...langs, ...Object.keys(was.langs ?? {})])) {
    const files = await stills(path.join(DIST, `${id}-${lang}`), `${lang}/`, was.langs?.[lang]);
    if (Object.keys(files).length) (now.langs ??= {})[lang] = files;
  }
  const zipName = `tp-${id}.zip`, zipTo = path.join(out, zipName);
  if (packed.some(([name]) => name.endsWith('.png'))) {
    const files = [];
    for (const [name, from] of packed) files.push([name, await readFile(from)]);
    const src = sha(...files.flat());
    if (!FORCE && was.zip?.src === src && existsSync(zipTo)) now.zip = was.zip;
    else {
      await mkdir(out, { recursive: true });
      await archive(files, zipTo);
      now.zip = { href: `campaign/${id}/${zipName}`, bytes: await size(zipTo), count: files.length, src };
      log(`${id}/${zipName} ${files.length} files, ${kb(now.zip.bytes)}`);
    }
  } else if (was.zip && existsSync(zipTo)) now.zip = was.zip;
  if (Object.keys(now.files).length || now.article) manifest.skins[id] = now;
}
const text = JSON.stringify(manifest, null, 1) + '\n';
await writeFile(path.join(OUT, 'manifest.json'), text);
await writeFile(COPY, text);
let total = 0;
for (const e of await readdir(OUT, { withFileTypes: true, recursive: true })) if (e.isFile()) total += await size(path.join(e.parentPath, e.name));
log(`${Object.keys(manifest.skins).length} skin(s): ${Object.keys(manifest.skins).join(', ')} — ${kb(total)} in public/campaign`);
