import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { Manifest, Plugin, ResolvedConfig } from 'vite';
import { HERO_PLATFORM_IMAGE_SIZES, heroLayerImageSizes } from '../src/config/heroPlatformImage.ts';
import { PRODUCT_HERO_IMAGE_SIZES, ABOUT_HERO_IMAGE_SIZES, SOLUTIONS_LAB_HERO_IMAGE_SIZES } from '../src/config/routeHeroImages.ts';
import { readBootScripts } from '../src/config/bootScripts.ts';
import { getSiteMetadata } from '../src/config/siteMetadata.ts';
import { getRouteSummary, serializeSiteStructuredData, SITE_JSON_LD_ID } from '../src/config/siteSearch.ts';
import { getSitePagePath, SITE_PAGE_IDS, type SitePageId } from '../src/config/sitePages.ts';

export const MANIFEST = '.vite/manifest.json';

const ROUTE_ENTRY: Record<SitePageId, string> = {
  home: 'src/pages/HomePage.tsx',
  products: 'src/components/ProductsPage.tsx',
  solutions: 'src/components/SolutionsPage.tsx',
  about: 'src/components/AboutPage.tsx',
  contact: 'src/components/ContactPage.tsx',
  privacy: 'src/components/LegalPage.tsx',
  terms: 'src/components/LegalPage.tsx',
  cookies: 'src/components/LegalPage.tsx',
  notfound: 'src/components/NotFoundPage.tsx',
};

const escapeAttr = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function routePreloads(html: string, manifest: Manifest, page: SitePageId, base: string): string {
  const links: string[] = [];
  const seen = new Set<string>();
  const add = (file: string, type: 'script' | 'style') => {
    const href = `${base}${file}`;
    if (html.includes(`href="${href}"`)) return;
    if (type === 'script') links.push(`<link rel="modulepreload" crossorigin href="${escapeAttr(href)}">`);
    else links.push(`<link rel="preload" as="style" crossorigin href="${escapeAttr(href)}">`);
  };
  const walk = (key: string) => {
    if (seen.has(key)) return;
    seen.add(key);
    const chunk = manifest[key];
    if (!chunk) throw new Error(`Missing Vite manifest import: ${key}`);
    if (!chunk.isEntry && chunk.file.endsWith('.js')) add(chunk.file, 'script');
    for (const css of chunk.css ?? []) add(css, 'style');
    for (const dep of chunk.imports ?? []) walk(dep);
  };
  walk(ROUTE_ENTRY[page]);
  return [...new Set(links)].join('\n    ');
}

const ARABIC_FONT_SOURCE =
  'node_modules/@fontsource-variable/vazirmatn/files/vazirmatn-arabic-wght-normal.woff2';

function arabicFontPreload(manifest: Manifest, base: string) {
  // Vite can use a relative realpath when node_modules is linked in a
  // reproducible build workspace. Resolve the same pinned font asset, not
  // a different font/subset or a speculative filename.
  const font = manifest[ARABIC_FONT_SOURCE]
    ?? Object.entries(manifest).find(([key]) => key.endsWith('/' + ARABIC_FONT_SOURCE))?.[1];
  if (!font) throw new Error(`Missing Vite manifest font: ${ARABIC_FONT_SOURCE}`);
  return `<link rel="preload" as="font" type="font/woff2" crossorigin href="${escapeAttr(`${base}${font.file}`)}">`;
}

type ResponsivePreload = { sizes: string; sources: readonly (readonly [string, number])[] };
const HERO_PRELOADS: Partial<Record<SitePageId, ResponsivePreload>> = {
  home: { sizes: HERO_PLATFORM_IMAGE_SIZES, sources: [
    ['src/assets/hero/hero-platform-600w.webp', 600],
    ['src/assets/hero/hero-platform-900w.webp', 900],
    ['src/assets/hero/hero-platform.webp', 1500],
  ] },
  products: { sizes: PRODUCT_HERO_IMAGE_SIZES, sources: [
    ['src/assets/products/lab-orbit/orbit-hero-800.webp', 800],
    ['src/assets/products/lab-orbit/orbit-hero-1300.webp', 1300],
    ['src/assets/products/lab-orbit/orbit-hero-1676.webp', 1676],
  ] },
  about: { sizes: ABOUT_HERO_IMAGE_SIZES, sources: [
    ['src/assets/about/lab-from-above/dish-hero-640.webp', 639],
    ['src/assets/about/lab-from-above/dish-hero-1152.webp', 1152],
    ['src/assets/about/lab-from-above/dish-hero-1800.webp', 1800],
  ] },
  solutions: { sizes: SOLUTIONS_LAB_HERO_IMAGE_SIZES, sources: [
    ['src/assets/solutions/islands/island-lab-420.webp', 420],
    ['src/assets/solutions/islands/island-lab-1100.webp', 1100],
  ] },
};

function routeHeroPreload(manifest: Manifest, base: string, page: SitePageId) {
  const hero = HERO_PRELOADS[page];
  if (!hero) return '';
  const render = (art: ResponsivePreload, priority: 'high' | 'auto') => {
    const srcset = art.sources.map(([key, width]) => {
      const asset = manifest[key];
      if (!asset) throw new Error(`Missing Vite manifest image: ${key}`);
      return `${base}${asset.file} ${width}w`;
    }).join(', ');
    return `<link rel="preload" as="image" imagesrcset="${escapeAttr(srcset)}" imagesizes="${escapeAttr(art.sizes)}" fetchpriority="${priority}">`;
  };
  const preloads = [render(hero, 'high')];
  // The three independent mascot files used to start only after the React
  // route committed. Discover the same responsive candidates in the HTML.
  if (page === 'home') {
    for (const [color, width] of [['blue',232],['green',188],['purple',217]] as const) {
      preloads.push(render({sizes: heroLayerImageSizes(width), sources: [
        [`src/assets/hero/mascot-${color}-320w.webp`, 320],
        [`src/assets/hero/mascot-${color}-560.webp`, 560],
      ]}, 'auto'));
    }
  }
  return preloads.join('\n    ');
}

function renderShell(template: string, manifest: Manifest, page: SitePageId, base: string) {
  const meta = getSiteMetadata(page);
  // The boot screen has its own inline CSS. Preload the application CSS
  // without blocking the loader's first paint; main.tsx waits before mounting.
  let html = template.replace(/<link rel="stylesheet"([^>]*?)href="([^"]+)"([^>]*?)>/,
    (_tag, before, href, after) => `<link rel="preload" as="style" crossorigin href="${href}" fetchpriority="high">\n    <link rel="stylesheet"${before}href="${href}"${after} media="print" data-arvica-entry-style>`);
  if (page !== 'home') html = html.replace(/<link\b[^>]*\bdata-home-only\b[^>]*>\s*/g, '');
  // A 404 must be excluded before the app executes. Don't issue a competing
  // canonical signal for the error page.
  const canonical = meta.noIndex ? '' : `<link rel="canonical" href="${escapeAttr(meta.url)}" />`;
  html = html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeAttr(meta.title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/, () => `<meta name="description" content="${escapeAttr(meta.description)}" />`)
    .replace(/<meta\s+property="og:(title|description|url)"\s+content="[^"]*"\s*\/?\s*>/g, (_tag, field: 'title' | 'description' | 'url') => `<meta property="og:${field}" content="${escapeAttr(meta[field])}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?\s*>/, () => canonical);
  // The same honest page-specific summary is available to every visitor when
  // scripts are disabled or delivery fails. React replaces it after mounting.
  const content = getRouteSummary(page);
  const summary = `<div class="arvica-route-summary"><h1>${escapeAttr(meta.title.split(' | ')[0])}</h1>
      <p>${escapeAttr(meta.description)}</p>
      ${content.sections.map(section => `<h2>${escapeAttr(section.title)}</h2><p>${escapeAttr(section.text)}</p>`).join('\n      ')}
      <nav aria-label="صفحات مرتبط">${content.links.map(link => `<a href="${escapeAttr(link.href)}">${escapeAttr(link.label)}</a>`).join(' · ')}</nav></div>`;
  html = html.replace('<div id="root" inert></div>', () => `<div id="root">${summary}</div>`);
  // Link unfurlers may stop reading before the inline loader CSS ends.
  const preview = [
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
  ].join('\n    ');
  html = html.replace('<meta name="twitter:card"', () => `${preview}\n    <meta name="twitter:card"`);
  const extra = [
    meta.noIndex ? '<meta name="robots" content="noindex" />' : '',
    arabicFontPreload(manifest, base),
    routeHeroPreload(manifest, base, page),
    routePreloads(html, manifest, page, base),
  ].filter(Boolean);
  html = html.replace('</head>', () => `  ${extra.join('\n    ')}\n  </head>`);
  // Hash exact emitted early-boot scripts. No unsafe-inline/eval script
  // exemptions; the allowlisted analytics host is the existing CDN beacon.
  const scriptHashes = readBootScripts(html)
    .map((body) => `'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  const structuredData = serializeSiteStructuredData(page);
  // Insert the non-executable JSON-LD only after exact boot-script validation.
  if (structuredData) html = html.replace('</head>', () => `<script type="application/ld+json" id="${SITE_JSON_LD_ID}">${structuredData}</script>\n  </head>`);
  const policy = [
    "default-src 'none'",
    `script-src 'self' ${scriptHashes.join(' ')} https://static.cloudflareinsights.com`,
    "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https://arvicahealth.ir", "font-src 'self'",
    "connect-src 'self' https://cloudflareinsights.com https://inquiries.arvicahealth.ir https://us.i.posthog.com",
    "object-src 'none'", "base-uri 'none'", "form-action 'none'",
    "frame-src 'none'", "worker-src 'none'", "manifest-src 'self'",
  ].join('; ');
  return html.replace(/<meta charset="UTF-8"\s*\/?>/, (tag) =>
    `${tag}\n    <meta http-equiv="Content-Security-Policy" content="${escapeAttr(policy)}">`);
}

export function staticRouteShells(): Plugin {
  let config: ResolvedConfig;
  let bundleWritten = false;
  return {
    name: 'arvica-static-route-shells',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    writeBundle() {
      bundleWritten = true;
    },
    async closeBundle() {
      if (!bundleWritten || config.build.ssr) return;
      const outDir = resolve(config.root, config.build.outDir);
      const html = await readFile(resolve(outDir, 'index.html'), 'utf8');
      const manifest: Manifest = JSON.parse(await readFile(resolve(outDir, MANIFEST), 'utf8'));
      await Promise.all([...SITE_PAGE_IDS, 'notfound' as const].map(async (page) => {
        const path = getSitePagePath(page);
        const destination = resolve(outDir, page === 'notfound' ? '404.html' : `.${path}index.html`);
        await mkdir(dirname(destination), { recursive: true });
        await writeFile(destination, renderShell(html, manifest, page, config.base));
      }));
    },
  };
}

