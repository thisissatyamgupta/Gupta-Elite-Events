// Build ke baad chalta hai (npm run build). Har public page ko asli HTML mein likh deta hai,
// taaki Google aur AI crawlers (jo aksar JavaScript nahi chalate) poora text padh saken.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const dist = path.resolve('dist');
const ssr = await import(pathToFileURL(path.resolve('dist-server/entry-server.js')).href);
const { render, allRoutes, metaFor, jsonLdFor, abs, buildSitemap, buildRobots, buildLlms } = ssr;
const { site } = await import(pathToFileURL(path.resolve('src/data/site.js')).href);

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function pageHtml(route) {
  const m = metaFor(route.path);
  const url = abs(route.path === '/' ? '/' : route.path);
  const ld = jsonLdFor(route.path)
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`)
    .join('\n    ');
  const extra = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.name)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(abs('/og-image.jpg'))}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}" />` : '',
    ld,
  ].filter(Boolean).join('\n    ');

  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(m.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(m.description)}" />`)
    .replace('</head>', `    ${extra}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${render(route.path)}</div>`);
}

// Jo pages prerender nahi hote (admin, gallery/:id) unke liye khaali shell
fs.writeFileSync(path.join(dist, '_shell.html'), template);

const routes = allRoutes();
for (const r of routes) {
  const file = r.path === '/' ? path.join(dist, 'index.html') : path.join(dist, r.path, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, pageHtml(r));
}

fs.writeFileSync(path.join(dist, 'sitemap.xml'), buildSitemap());
fs.writeFileSync(path.join(dist, 'robots.txt'), buildRobots());
fs.writeFileSync(path.join(dist, 'llms.txt'), buildLlms());
fs.rmSync(path.resolve('dist-server'), { recursive: true, force: true });

console.log(`Prerendered ${routes.length} pages + sitemap.xml, robots.txt, llms.txt`);
console.log(`Site address used: ${abs('/')}   (badalna ho to src/data/site.js mein url change karo)`);
