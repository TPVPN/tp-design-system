#!/usr/bin/env node
/**
 * WeChat article templates: one HTML per skin, ready to paste into the official account editor.
 *
 *   node packages/campaign/wechat/build.mjs [skin ...]   → packages/campaign/dist/<skin>/wechat-article.html
 *
 * The editor keeps inline styles only, so there is no class, no <style>, no web font, no position and no script.
 * Pictures are placeholders between <!--slot:NAME--> marks: the editor accepts only pictures uploaded to the account.
 * Words: articles.json. Colours: packages/press/palettes.json.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KIT = path.resolve(HERE, '..');
const PRESS = path.resolve(KIT, '..', 'press');
const json = async (f) => JSON.parse(await readFile(f, 'utf8'));

// ---- colours -------------------------------------------------------------------------------------------------
const INK = '#0b0820', TEXT = '#35314c', NOTE = '#6a667c';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, k) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k));
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const vivid = (h) => Math.max(...rgb(h)) - Math.min(...rgb(h));
/** What an article needs from a skin: a strong plate, its title ink, an accent that reads on white, a pale ground. */
export function theme({ main, type }) {
  const bright = main.filter((c) => vivid(c) > 90 && lum(c) < 0.32);
  let accent = [...(bright.length ? bright : main)].sort((a, b) => Math.min(4.5, contrast(b, '#ffffff')) - Math.min(4.5, contrast(a, '#ffffff')) || vivid(b) - vivid(a))[0];
  while (contrast(accent, '#ffffff') < 4.5) accent = mix(accent, '#000000', 0.04);
  // The title ink of the skin on its plate; the plate may go a little deeper for it.
  let plate = main[0], on = type.toLowerCase();
  for (let i = 0; i < 5 && contrast(on, plate) < 4.5; i++) plate = mix(plate, '#000000', 0.05);
  if (contrast(on, plate) < 4.5) {
    plate = main[0];
    on = contrast('#ffffff', plate) >= 4.5 ? '#ffffff' : INK;
  }
  return { plate, on, accent, pale: mix('#ffffff', main[0], 0.1), chips: main };
}

// ---- parts ---------------------------------------------------------------------------------------------------
const P = `margin:0 0 20px;font-size:16px;line-height:1.75;letter-spacing:0.5px;color:${TEXT};text-align:left`;
const p = (text, style = '') => `<p style="${P}${style}"><span>${text}</span></p>`;
const slot = (name, w, h, t) =>
  `<!--slot:${name}--><section style="margin:0 0 24px;padding:${Math.max(18, Math.round((h / w) * 130))}px 12px;border-radius:12px;background-color:${t.pale};border:2px dashed ${t.accent};text-align:center"><p style="margin:0;font-size:13px;line-height:1.6;color:${t.accent}"><span>${name} · ${w}×${h}</span></p><p style="margin:0;font-size:13px;line-height:1.6;color:${NOTE}"><span>上传后替换</span></p></section><!--/slot-->`;
const chips = (t) =>
  t.chips.map((c) => `<section style="display:inline-block;width:10px;height:10px;margin:0 4px 0 0;background-color:${c};font-size:0;line-height:0"><span>&nbsp;</span></section>`).join('');
const heading = (text, t) =>
  `<section style="margin:36px 0 18px;border-top:3px solid ${INK};padding:14px 0 0"><section style="font-size:0;line-height:10px;margin:0 0 8px">${chips(t)}</section><p style="margin:0;font-size:22px;line-height:1.4;font-weight:bold;color:${INK};text-align:left"><span>${text}</span></p></section>`;

export function article(id, words, shared, copy, palette) {
  const t = theme(palette);
  const body = [
    slot('wechat-motion.gif', 640, 360, t),
    `<section style="margin:0 0 26px;padding:30px 22px 28px;border-radius:16px;background-color:${t.plate}">${copy.date ? `<p style="margin:0 0 10px;font-size:15px;line-height:1.4;letter-spacing:1px;color:${t.on}"><span>${copy.date}</span></p>` : ''}${copy.title.map((l) => `<p style="margin:0;font-size:40px;line-height:1.24;font-weight:bold;letter-spacing:2px;color:${t.on}"><span>${l}</span></p>`).join('')}<p style="margin:14px 0 0;font-size:16px;line-height:1.7;color:${t.on}"><span>${copy.lead}</span></p></section>`,
    ...words.open.map((x) => p(x)),
    ...words.parts.flatMap(([h, x], i) => [heading(h, t), p(x), ...(i === 1 ? [slot('正文配图.png', 1080, 608, t).replace('margin:0 0 24px', 'margin:0 0 8px'), `<p style="margin:0 0 24px;font-size:13px;line-height:1.6;color:${NOTE};text-align:center"><span>图注写一行，说清画面里是什么</span></p>`] : [])]),
    slot('wechat-divider.png', 1080, 160, t).replace('margin:0 0 24px', 'margin:36px 0 0'),
    heading('三步连上', t),
    `<section style="margin:0 0 26px">${shared.steps
      .map(([h, x], i) => `<section style="margin:0 0 14px;padding:16px 18px;border-radius:12px;background-color:${t.pale}"><p style="margin:0 0 2px;font-size:17px;line-height:1.6;font-weight:bold;color:${INK}"><span style="color:${t.accent}">${i + 1}</span><span>&nbsp;&nbsp;${h}</span></p><p style="margin:0;font-size:15px;line-height:1.7;color:${TEXT}"><span>${x}</span></p></section>`)
      .join('')}</section>`,
    `<section style="margin:0 0 30px;padding:18px 18px 16px;border-radius:12px;border:3px solid ${INK}">${shared.plans
      .map(([h, x]) => `<p style="margin:0 0 4px;font-size:15px;line-height:1.8;color:${TEXT}"><span style="font-weight:bold;color:${INK}">${h}</span><span>&nbsp;&nbsp;${x}</span></p>`)
      .join('')}<p style="margin:8px 0 0;font-size:15px;line-height:1.8;color:${TEXT}"><span>价格和下载：</span><span style="font-weight:bold;color:${t.accent}">tpvpn.com</span></p></section>`,
    slot('wechat-follow.png', 1080, 480, t).replace('margin:0 0 24px', 'margin:0 0 18px'),
    `<p style="margin:0;font-size:14px;line-height:1.7;color:${NOTE};text-align:center"><span>点「阅读原文」打开 tpvpn.com</span></p>`,
  ].join('\n');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${words.title}</title>
<meta name="description" content="${words.digest}">
</head>
<body style="margin:0 auto;max-width:677px;padding:16px;background:#ffffff">
<!--article--><section style="margin:0;padding:0;font-size:16px;line-height:1.75;color:${TEXT}">
${body}
</section><!--/article-->
</body>
</html>
`;
}

export async function buildArticles(only = []) {
  const file = path.join(PRESS, 'palettes.json');
  if (!existsSync(file)) return [];
  const palettes = await json(file);
  const { skins, ...shared } = await json(path.join(HERE, 'articles.json'));
  const made = [];
  for (const [id, words] of Object.entries(skins)) {
    const copy = path.join(KIT, 'copy', `${id}.json`);
    if ((only.length && !only.includes(id)) || !palettes[id] || !existsSync(copy)) continue;
    const html = article(id, words, shared, (await json(copy)).zh, palettes[id]);
    const out = path.join(KIT, 'dist', id, 'wechat-article.html');
    if (existsSync(out) && (await readFile(out, 'utf8')) === html) { made.push(id); continue; }
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, html);
    made.push(id);
  }
  return made;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log('[wechat] articles:', (await buildArticles(process.argv.slice(2))).join(', ') || 'none');
