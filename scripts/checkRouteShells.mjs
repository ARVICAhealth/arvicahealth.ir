import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
const card = await readFile(resolve(dist, 'assets/social/og-image-cta.jpg'));
assert.equal(card.readUInt16BE(0), 0xffd8, 'expected a JPEG preview');
assert.ok(card.length > 20_000, 'expected the CTA preview image to be present');
const titles = new Set();
const descriptions = new Set();

for (const [page, chunk] of pages) {
  const shell = page === '404' ? '404.html' : `${page ? `${page}/` : ''}index.html`;
  const html = await read(shell);
  const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1];
  assert.ok(csp, `missing CSP: ${shell}`);
  assert.ok(html.indexOf('http-equiv="Content-Security-Policy"') < html.search(/<script\b/i), `CSP must precede scripts: ${shell}`);
  const script = csp.split('; ').find(d => d.startsWith('script-src '));
  assert.ok(script && !script.includes('unsafe-inline') && !script.includes('unsafe-eval'), `unsafe script CSP: ${shell}`);
  const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  assert.equal(inlineScripts.length, 2, `expected exactly two inline boot scripts: ${shell}`);
  assert.equal([...html.matchAll(/<script\b[^>]*>/gi)].length, page === '404' ? 3 : 4, `unexpected additional script tag: ${shell}`);
  for (const [, code] of inlineScripts) {
    assert.ok(script.includes(`'sha256-${createHash('sha256').update(code).digest('base64')}'`), `invalid inline hash: ${shell}`);
  }
  for (const directive of ["default-src 'none'", "object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-src 'none'"]) assert.ok(csp.includes(directive), `missing ${directive}: ${shell}`);
  assert.ok(csp.includes("img-src 'self' data: https://arvicahealth.ir"), "Expected narrowly scoped canonical image recovery");
  assert.doesNotMatch(html, /\son[a-z]+="/i, `inline event handler in emitted shell: ${shell}`);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/name="description" content="([^"]+)"/)?.[1];
  const canonical = `${origin}/${page ? `${page}/` : ''}`;
  assert.ok(title && description, `missing metadata: ${shell}`);
  {
    assert.ok(html.includes(`<h1>${title.split(' | ')[0]}</h1>`), shell);
    assert.ok(html.includes(`<p>${description}</p>`), shell);
    const summary = html.match(/<div class="arvica-route-summary">([\s\S]*?)<\/div>/)?.[1];
    assert.ok(summary, `missing route summary: ${shell}`);
    const links = [...summary.matchAll(/<a href="([^"]+)">[^<]+<\/a>/g)].map(match => match[1]);
    assert.ok(links.length >= 3 && new Set(links).size === links.length, `missing unique contextual links: ${shell}`);
    assert.ok(!links.includes(new URL(canonical).pathname), `self-link in route summary: ${shell}`);
  }
  assert.ok(html.includes(`name="twitter:title" content="${title}"`), shell);
  assert.ok(html.includes(`name="twitter:description" content="${description}"`), shell);
  for (const tag of ['property="og:image"', 'property="og:image:secure_url"', 'name="twitter:image"']) {
    assert.ok(html.includes(`${tag} content="${origin}/assets/social/og-image-cta.jpg"`), shell);
  }
  const prefix = Buffer.from(html).subarray(0, 4096).toString('utf8');
  const tags = new Set([...prefix.matchAll(/<meta (?:property|name)="([^"]+)" content="[^"]+"[^>]*>/g)].map(match => match[1]));
  for (const key of [
    'og:title', 'og:description', 'og:image', 'og:image:secure_url', 'og:image:type', 'og:image:alt',
    'og:image:width', 'og:image:height', 'og:url', 'twitter:card', 'twitter:title', 'twitter:description',
    'twitter:image', 'twitter:image:alt',
  ]) {
    assert.ok(tags.has(key), `late preview tag ${key}: ${shell}`);
  }
  titles.add(title);
  descriptions.add(description);
  assert.ok(html.includes(`property="og:url" content="${canonical}"`), shell);
  assert.ok(html.includes(`property="og:title" content="${title}"`), shell);
  assert.ok(html.includes(`property="og:description" content="${description}"`), shell);
  assert.equal(html.includes('name="robots" content="noindex"'), page === '404', shell);
  assert.equal(html.includes(`rel="canonical" href="${canonical}"`), page !== '404', shell);
  if (page === '404') assert.ok(!html.includes('rel="canonical"'), shell);

  const schemaTags = [...html.matchAll(/<script type="application\/ld\+json" id="arvica-site-structured-data">([\s\S]*?)<\/script>/g)];
  assert.equal(schemaTags.length, page === '404' ? 0 : 1, `invalid JSON-LD count: ${shell}`);
  if (page !== '404') {
    const data = JSON.parse(schemaTags[0][1]);
    assert.equal(data['@context'], 'https://schema.org', shell);
    const webPage = data['@graph'].find(node => node.url === canonical && node['@id'] === canonical + '#webpage');
    assert.ok(webPage, `missing canonical WebPage schema: ${shell}`);
    assert.equal(webPage.name, title, shell);
    assert.equal(webPage.description, description, shell);
    assert.equal(webPage.inLanguage, 'fa-IR', shell);
    const org = data['@graph'].find(node => node['@type'] === 'Organization');
    assert.equal(org.url, origin + '/', shell);
    assert.ok((await stat(resolve(dist, new URL(org.logo).pathname.slice(1)))).isFile(), `missing schema logo: ${shell}`);
    assert.equal(org.founder?.length ?? 0, page === 'about' ? 2 : 0, shell);
  }


  assert.match(html, /id="arvica-boot-loader"[^>]*aria-busy="true"/, `missing boot loader: ${shell}`);
  const inlineMark = html.match(/class="arvica-loader-mark" src="data:image\/png;base64,([^"]+)"/)?.[1];
  const inlineWebp = html.match(/<source type="image\/webp" srcset="data:image\/webp;base64,([^"]+)"/)?.[1];
  assert.ok(inlineMark && inlineWebp, `loader must not depend on a separate image request: ${shell}`);
  assert.deepEqual(Buffer.from(inlineMark, 'base64'), await readFile(resolve(dist, 'assets/brand/arvica-mark-48.png')), `loader fallback must match the original PNG: ${shell}`);
  assert.deepEqual(Buffer.from(inlineWebp, 'base64'), await readFile(resolve('src/assets/brand/arvica-mark-256.webp')), `loader must match the original high-resolution WebP: ${shell}`);
  assert.ok(Buffer.from(inlineWebp, 'base64').length + Buffer.from(inlineMark,'base64').length < 50_000, `loader images exceed embedded byte budget: ${shell}`);
  assert.ok(html.includes('در حال بارگذاری...'), `loading status must include three dots: ${shell}`);
  assert.match(html, /setTimeout\(failBoot, 18000\)/, `missing boot recovery deadline: ${shell}`);
  assert.doesNotMatch(html, /arvica-loader-backup/, `independent fallback removed: ${shell}`);
  assert.match(html, /(?:arvica-loader-wave\s+3\.4s\s+linear\s+infinite|3\.4s\s+linear\s+infinite\s+arvica-loader-wave)/, `missing loader wave: ${shell}`);
  assert.match(html, /prefers-reduced-motion:\s*reduce/, `missing reduced-motion fallback: ${shell}`);

  const fontPreloads = [...html.matchAll(/<link rel="preload" as="font"[^>]+>/g)].map((match) => match[0]);
  assert.equal(fontPreloads.length, 1, `expected one critical font preload: ${shell}`);
  const font = fontPreloads[0].match(/type="font\/woff2" crossorigin href="\/assets\/(vazirmatn-arabic-wght-normal-[^"]+\.woff2)"/)?.[1];
  assert.ok(font, `expected the variable Arabic subset with CORS: ${shell}`);
  const entryCss = html.match(/<link rel="stylesheet"[^>]+href="\/([^"]+)"/)?.[1];
  assert.match(html, /<link rel="stylesheet"[^>]*media="print" data-arvica-entry-style>/, `entry CSS must not delay boot paint: ${shell}`);
  assert.ok(html.includes(`rel="preload" as="style" crossorigin href="/${entryCss}"`), `entry CSS preload missing: ${shell}`);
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
  assert.equal(imagePreloads.length, page === '' ? 4 : heroMarker ? 1 : 0, `unexpected image preloads: ${shell}`);
  if (page === '') for (const color of ['blue','green','purple']) assert.ok(imagePreloads.some(link => link.includes('mascot-'+color+'-320w-') && link.includes('mascot-'+color+'-560-')), 'missing responsive mascot preload: '+color);
  if (heroMarker) assert.ok(imagePreloads[0].includes(heroMarker), `incorrect hero priority: ${shell}`);
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
    const target = url.endsWith('/') ? url + 'index.html' : url;
    assert.ok((await stat(resolve(dist, `.${target}`))).isFile(), `missing emitted file ${url} referenced by ${shell}`);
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

// Exercise emitted bytes: bounded automatic recovery, preserved URL, late
// successful mount, offline and permanent failure, plus user interaction.
const { runInNewContext } = await import('node:vm');
const bootScript = [...(await read('index.html')).matchAll(/<script>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1]).find(script => script.includes('failBoot'));
assert.ok(bootScript, 'missing executable boot recovery');
for (const [hostname, mode, marker, alternate] of [
  ['arvicahealth.ir', 'timeout', '', 'www.arvicahealth.ir'],
  ['www.arvicahealth.ir', 'error', '', 'arvicahealth.ir'],
  ['www.arvicahealth.ir', 'error', '&arvica-retry=auto1-10', 'arvicahealth.ir'],
  ['arvicahealth.ir', 'error', '&arvica-retry=auto2-10', null],
  ['localhost', 'timeout', '', 'localhost'],
  ['arvicahealth.ir', 'mounted', '', null],
  ['arvicahealth.ir', 'late-mount', '', null],
  ['arvicahealth.ir', 'interacted', '', null],
  ['arvicahealth.ir', 'offline', '', null],
]) {
  const handlers = {}, timers = [];
  let failed = false, removed = mode === 'mounted', replaced = null;
  const attributes = { 'aria-busy': 'true' };
  const retry = { href: '' };
  const root = { inert: true, querySelector: () => true };
  const status = { setAttribute: (name, value) => { attributes[name] = value; } };
  class HTMLLinkElement {}
  class HTMLScriptElement {}
  const boot = {
    classList: { add: value => { failed = value === 'arvica-loader-failed'; } },
    setAttribute: (name, value) => { attributes[name] = value; },
    getAttribute: name => attributes[name],
    querySelector: selector => selector === '.arvica-loader-retry' ? retry : status,
  };
  const windowStub = { navigator: { onLine: mode !== 'offline' }, addEventListener: (event, fn) => { handlers[event] = fn; } };
  const href = `https://${hostname}/products/?theme=dark${marker}#product-platform`;
  runInNewContext(bootScript, {
    document: { readyState: 'complete', body: {style: {}}, getElementById: id => id === 'root' ? root : removed ? null : boot },
    URL, HTMLLinkElement, HTMLScriptElement,
    location: { href, hostname, replace: value => { replaced = value; } },
    window: windowStub,
    setTimeout: (fn, ms) => { timers.push({fn,ms}); },
  });
  assert.equal(timers[0].ms,18000);
  if (mode === 'error') {
    const target = new HTMLScriptElement(); target.type = 'module';
    target.src = 'https://' + hostname + '/assets/index-ABCD1234.js?private=secret';
    handlers.error({ target });
  } else timers[0].fn();
  assert.equal(failed, mode !== 'mounted');
  assert.equal(windowStub.__arvicaDeliveryHealth.boot_failed, mode !== 'mounted');
  assert.equal(windowStub.__arvicaDeliveryHealth.asset_failed, mode === 'error');
  assert.deepEqual(Object.keys(windowStub.__arvicaDeliveryHealth).sort(), ['asset_failed', 'boot_failed']);
  if (failed) {
    assert.equal(root.inert, false);
    const link = new URL(retry.href);
    assert.equal(link.hostname, hostname === 'www.arvicahealth.ir' ? 'arvicahealth.ir' : hostname);
    assert.equal(link.searchParams.get('theme'), 'dark');
    assert.ok(link.searchParams.has('arvica-retry'));
    assert.equal(link.hash, '#product-platform');
    assert.equal(attributes['aria-busy'], 'false');
    assert.equal(attributes.role, 'alert');
  }
  if (mode === 'late-mount') attributes['data-recovery-pending'] = '';
  if (mode === 'interacted') handlers.pointerdown();
  for (const t of timers.slice(1)) {assert.equal(t.ms,1200); t.fn();}
  if (alternate) {
    const target = new URL(replaced);
    assert.equal(target.hostname, alternate);
    assert.equal(target.pathname,'/products/');
    assert.equal(target.searchParams.get('theme'),'dark');
    assert.match(target.searchParams.get('arvica-retry'), marker.includes('auto1') ? /^auto2-/ : /^auto1-/);
    assert.equal(target.hash,'#product-platform');
  } else assert.equal(replaced,null);
  if (mode === 'offline') {
    windowStub.navigator.onLine=true;
    handlers.online();
    timers.at(-1).fn();
    assert.match(new URL(replaced).searchParams.get('arvica-retry'), /^auto1-/);
  }
  console.log(`PASS boot recovery ${hostname} (${mode} ${marker})`);
}
