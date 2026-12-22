#!/usr/bin/env node
/**
 * Runs after `vite build` (browser bundle → dist) and `vite build --ssr` (→ .ssr).
 *
 * Writes one HTML file per route with its own title, description, canonical, share tags and the rendered page:
 *   /                → dist/index.html
 *   /brand/color     → dist/brand/color.html      (served at the clean URL, vercel.json `cleanUrls`)
 *   anything else    → dist/404.html              (the host answers with status 404)
 * plus sitemap.xml, robots.txt and .nojekyll.
 */
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(SITE_DIR, 'dist');
const BASE = process.env.BASE_PATH ?? '/';

const { ALL_PATHS, SITE, meta, render } = await import(pathToFileURL(path.join(SITE_DIR, '.ssr/entry-server.js')).href);
const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
const manifestFile = path.join(DIST, '.vite/manifest.json');
const manifest = JSON.parse(await readFile(manifestFile, 'utf8'));
const routes = await readFile(path.join(SITE_DIR, 'src/app/routes.tsx'), 'utf8');
const modules = Object.fromEntries([...routes.matchAll(/^ {2}'(\/[^']*)': \(\) => import\('@\/([^']+)'\)/gm)].map((m) => [m[1], `src/${m[2]}.tsx`]));
const assets = await readdir(path.join(DIST, 'assets'));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hashed = (prefix) => assets.find((f) => f.startsWith(prefix));

/** Script chunks and styles a page needs on top of the entry. */
function chunksOf(route) {
  const seen = new Set();
  const css = new Set();
  const js = new Set();
  const walk = (key) => {
    const chunk = manifest[key];
    if (!chunk || seen.has(key)) return;
    seen.add(key);
    js.add(chunk.file);
    for (const file of chunk.css ?? []) css.add(file);
    for (const next of chunk.imports ?? []) walk(next);
  };
  walk(modules[route]);
  return { css: [...css], js: [...js] };
}

function head(route, { title, description, crumbs }) {
  const url = SITE.origin + route;
  const image = `${SITE.origin}/media/og.png`;
  const found = route !== '/404';
  const { css, js } = found ? chunksOf(route) : { css: [], js: [] };
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    found ? `<link rel="canonical" href="${url}" />` : '<meta name="robots" content="noindex" />',
    `<link rel="preload" as="font" type="font/woff2" href="${BASE}assets/${hashed('display-core-')}" crossorigin />`,
    ...css.filter((f) => !template.includes(f)).map((f) => `<link rel="stylesheet" href="${BASE}${f}" />`),
    ...js.filter((f) => !template.includes(f)).map((f) => `<link rel="modulepreload" href="${BASE}${f}" />`),
    ...(route === '/'
      ? [
          `<link rel="preload" as="image" href="${BASE}media/press/dawn.webp" media="(min-width: 640.1px)" />`,
          `<link rel="preload" as="image" href="${BASE}media/press/dawn-m.webp" media="(max-width: 640px)" />`,
        ]
      : []),
  ];
  if (found) {
    tags.push(
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
      `<meta property="og:locale" content="zh_CN" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(description)}" />`,
      `<meta property="og:image" content="${image}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="隔山海，不隔网。TP 加速器品牌标准" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
    );
    const page = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description, inLanguage: 'zh-CN', dateModified: SITE.updated, isPartOf: { '@id': `${SITE.origin}/#website` } },
        { '@type': 'WebSite', '@id': `${SITE.origin}/#website`, url: `${SITE.origin}/`, name: SITE.name, inLanguage: 'zh-CN' },
        ...(crumbs.length
          ? [
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: SITE.name, item: `${SITE.origin}/` },
                  { '@type': 'ListItem', position: 2, name: crumbs[1], item: url },
                ],
              },
            ]
          : []),
      ],
    };
    tags.push(`<script type="application/ld+json">${JSON.stringify(page).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.map((t) => `    ${t}`).join('\n');
}

async function page(route, file) {
  const info = meta(route);
  const body = await render(route);
  const h1 = (body.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) throw new Error(`${route}: expected one <h1>, found ${h1}`);
  const html = template
    .replace(/ *<!--meta-->[\s\S]*?<!--\/meta-->/, () => head(route, info))
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  const out = path.join(DIST, file);
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, html);
  return info;
}

const seen = new Map();
for (const route of ALL_PATHS) {
  if (!modules[route]) throw new Error(`${route} has no page module in routes.tsx`);
  const { title, description } = await page(route, route === '/' ? 'index.html' : `${route.slice(1)}.html`);
  for (const text of [title, description]) {
    if (seen.has(text)) throw new Error(`${route} and ${seen.get(text)} share the text: ${text}`);
    seen.set(text, route);
  }
}
await page('/404', '404.html');

const urls = ALL_PATHS.map((route) => `  <url><loc>${SITE.origin}${route}</loc><lastmod>${SITE.updated}</lastmod></url>`).join('\n');
await writeFile(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.origin}/sitemap.xml\n`);
await writeFile(path.join(DIST, '.nojekyll'), '');
await rm(path.join(DIST, '.vite'), { recursive: true, force: true });
console.log(`[prerender] ${ALL_PATHS.length} pages, 404.html, sitemap.xml, robots.txt`);
process.exit(0);
