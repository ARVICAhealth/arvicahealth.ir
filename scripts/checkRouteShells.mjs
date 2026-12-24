import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const dist = resolve(process.argv[2] ?? 'dist');
const read = (file) => readFile(resolve(dist, file), 'utf8');
const pages = [
  ['', 'HomePage'], ['products', 'ProductsPage'], ['solutions', 'SolutionsPage'],
  ['about', 'AboutPage'], ['contact', 'ContactPage'], ['privacy', 'LegalPage'],
  ['terms', 'LegalPage'], ['cookies', 'LegalPage'], ['404', 'NotFoundPage'],
];
const origin = 'https://arvicahealth.ir';
const titles = new Set();
const descriptions = new Set();

for (const [page, chunk] of pages) {
  const shell = page === '404' ? '404.html' : `${page ? `${page}/` : ''}index.html`;
  const html = await read(shell);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/name="description" content="([^"]+)"/)?.[1];
  const canonical = `${origin}/${page ? `${page}/` : ''}`;
  assert.ok(title && description, `missing metadata: ${shell}`);
  titles.add(title);
  descriptions.add(description);
  assert.ok(html.includes(`property="og:url" content="${canonical}"`), shell);
  assert.ok(html.includes(`property="og:title" content="${title}"`), shell);
  assert.ok(html.includes(`property="og:description" content="${description}"`), shell);
  assert.equal(html.includes('name="robots" content="noindex"'), page === '404', shell);
  assert.equal(html.includes(`rel="canonical" href="${canonical}"`), page !== '404', shell);
  if (page === '404') assert.ok(!html.includes('rel="canonical"'), shell);

  assert.match(html, /id="arvica-boot-loader"[^>]*aria-busy="true"/, `missing boot loader: ${shell}`);
  assert.match(html, /class="arvica-loader-mark" src="\/assets\/arvica-mark-256-[^"]+\.webp"/, `loader must reuse hashed logo: ${shell}`);
  assert.match(html, /(?:arvica-loader-wave\s+3\.4s\s+linear\s+infinite|3\.4s\s+linear\s+infinite\s+arvica-loader-wave)/, `missing loader wave: ${shell}`);
  assert.match(html, /prefers-reduced-motion:\s*reduce/, `missing reduced-motion fallback: ${shell}`);

  const fontPreloads = [...html.matchAll(/<link rel="preload" as="font"[^>]+>/g)].map((match) => match[0]);
  assert.equal(fontPreloads.length, 1, `expected one critical font preload: ${shell}`);
  const font = fontPreloads[0].match(/type="font\/woff2" crossorigin href="\/assets\/(vazirmatn-arabic-wght-normal-[^"]+\.woff2)"/)?.[1];
  assert.ok(font, `expected the variable Arabic subset with CORS: ${shell}`);
  const entryCss = html.match(/<link rel="stylesheet"[^>]+href="\/([^"]+)"/)?.[1];
  assert.ok(entryCss && (await read(entryCss)).includes(font), `preload does not match app CSS: ${shell}`);

  const preloads = [...html.matchAll(/<link rel="modulepreload"[^>]+href="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(preloads.some((href) => href.includes(`/${chunk}-`)), `missing route chunk preload: ${shell}`);
  if (page) {
    assert.ok(!preloads.some((href) => href.includes('/HomePage-')), `home chunk preload leaked to ${shell}`);
    assert.ok(!html.includes('imagesrcset="') || !html.includes('/hero-platform-'), `home image preload leaked to ${shell}`);
  } else {
    assert.match(html, /imagesrcset="[^"]+600w, [^"]+900w, [^"]+1500w"[^>]+fetchpriority="high"/);
  }
  const imagePreloads = [...html.matchAll(/<link rel="preload" as="image"[^>]+>/g)].map(x => x[0]);
  const heroMarker = { '': 'hero-platform-', products: 'orbit-hero-', about: 'dish-hero-', solutions: 'island-lab-' }[page];
  assert.equal(imagePreloads.length, heroMarker ? 1 : 0, `unexpected image preloads: ${shell}`);
  if (heroMarker) assert.ok(imagePreloads[0].includes(heroMarker), `incorrect hero priority: ${shell}`);
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
    assert.ok((await stat(resolve(dist, `.${url}`))).isFile(), `missing emitted file ${url} referenced by ${shell}`);
  }
  for (const [, srcset] of html.matchAll(/imagesrcset="([^"]+)"/g)) {
    for (const candidate of srcset.split(',')) {
      const url = candidate.trim().split(/\s/)[0];
      assert.ok((await stat(resolve(dist, `.${url}`))).isFile(), `missing image candidate ${url} referenced by ${shell}`);
    }
  }
  console.log(`PASS ${shell}`);
}
assert.equal(titles.size, pages.length);
assert.equal(descriptions.size, pages.length);
const sitemap = await read('sitemap.xml');
assert.deepEqual([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]),
  pages.filter(([page]) => page !== '404').map(([page]) => `${origin}/${page ? `${page}/` : ''}`));
assert.ok((await read('robots.txt')).includes(`Sitemap: ${origin}/sitemap.xml`));
console.log('PASS robots and sitemap');
