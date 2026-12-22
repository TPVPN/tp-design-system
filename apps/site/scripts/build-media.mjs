#!/usr/bin/env node
/**
 * Season pictures for the home page.
 *
 *   packages/campaign/dist/<id>/{story,wide}.png + copy/<id>.json
 *     → public/media/skins/<id>.webp, <id>-wide.webp and src/generated/skins.json
 *
 * A season without a story picture is skipped. Results are committed, so a checkout without the campaign renders
 * still builds: seasons whose source is absent keep the files and the entry they already have.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAMPAIGN = path.resolve(SITE, '../../packages/campaign');
const OUT = path.join(SITE, 'public/media/skins');
const LIST = path.join(SITE, 'src/generated/skins.json');
/** Calendar order of a season: Christmas to the Canton Fair. */
const ORDER = ['xmas', 'newyear', 'spring', 'lantern', 'bloom', 'canton'];
const PICTURES = { story: '', wide: '-wide' };

const json = async (file, fallback) => (existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : fallback);
const mtime = async (file) => (existsSync(file) ? (await stat(file)).mtimeMs : 0);

await mkdir(OUT, { recursive: true });
await mkdir(path.dirname(LIST), { recursive: true });
const before = await json(LIST, []);
const entries = new Map(before.filter((s) => existsSync(path.join(OUT, `${s.id}.webp`))).map((s) => [s.id, s]));
const dist = path.join(CAMPAIGN, 'dist');
const ids = existsSync(dist) ? (await readdir(dist, { withFileTypes: true })).filter((e) => e.isDirectory() && e.name !== 'base').map((e) => e.name) : [];

for (const id of ids) {
  const copy = (await json(path.join(CAMPAIGN, 'copy', `${id}.json`), null))?.zh;
  if (!copy?.title || !existsSync(path.join(dist, id, 'story.png'))) continue;
  const entry = { id, title: copy.title, date: copy.date ?? '' };
  for (const [name, suffix] of Object.entries(PICTURES)) {
    const from = path.join(dist, id, `${name}.png`);
    const to = path.join(OUT, `${id}${suffix}.webp`);
    if (!existsSync(from)) continue;
    if ((await mtime(from)) > (await mtime(to))) {
      try {
        // Flat inks: lossless is both sharper and three times smaller than lossy here.
        const { default: sharp } = await import('sharp');
        await sharp(from).webp({ lossless: true, effort: 6 }).toFile(to);
        console.log(`[media] ${path.relative(SITE, to)}`);
      } catch (error) {
        console.warn(`[media] ${id}/${name} skipped: ${error.message}`); // a picture that is still being written
      }
    }
    if (name === 'wide' && existsSync(to)) entry.wide = true;
  }
  if (existsSync(path.join(OUT, `${id}.webp`))) entries.set(id, entry);
}
const rank = (id) => (ORDER.includes(id) ? ORDER.indexOf(id) : ORDER.length);
const list = [...entries.values()].sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
const text = JSON.stringify(list, null, 2) + '\n';
if (!existsSync(LIST) || (await readFile(LIST, 'utf8')) !== text) await writeFile(LIST, text);
console.log(`[media] ${list.length} season(s): ${list.map((s) => s.id).join(', ') || 'none'}`);
