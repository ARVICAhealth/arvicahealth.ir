import assert from 'node:assert/strict';
import test from 'node:test';
import { FOUNDERS } from './founders.ts';
import { getSiteMetadata, SITE_ORIGIN } from './siteMetadata.ts';
import { SITE_PAGE_IDS, getSitePagePath } from './sitePages.ts';
import { getRouteSummary, getSiteStructuredData, serializeSiteStructuredData } from './siteSearch.ts';

test('public metadata is localized, canonical and unique, with noindex for errors', () => {
  const metadata = SITE_PAGE_IDS.map(getSiteMetadata);
  assert.equal(new Set(metadata.map(meta => meta.title)).size, SITE_PAGE_IDS.length);
  assert.equal(new Set(metadata.map(meta => meta.description)).size, SITE_PAGE_IDS.length);
  SITE_PAGE_IDS.forEach((id, i) => {
    assert.equal(metadata[i].url, SITE_ORIGIN + getSitePagePath(id));
    assert.match(metadata[i].title, /[\u0600-\u06ff]/u);
    assert.equal(metadata[i].noIndex, false);
  });
  assert.equal(getSiteMetadata('notfound').noIndex, true);
});

test('static summaries provide useful canonical links without broken or circular self links', () => {
  const valid = new Set(SITE_PAGE_IDS.map(getSitePagePath));
  for (const id of [...SITE_PAGE_IDS, 'notfound' as const]) {
    const { links, sections } = getRouteSummary(id);
    assert.ok(links.length >= 3);
    assert.equal(new Set(links.map(link => link.href)).size, links.length);
    for (const link of links) {
      assert.ok(valid.has(link.href));
      assert.notEqual(link.href, getSitePagePath(id));
      assert.ok(link.label.trim());
    }
    if (['home', 'products', 'solutions', 'about'].includes(id)) {
      assert.ok(sections.length >= 2 && sections.every(section => section.title && section.text));
    }
  }
});

test('JSON-LD has exactly one canonical page for each public route and no error-page markup', () => {
  for (const id of SITE_PAGE_IDS) {
    const data = getSiteStructuredData(id);
    assert.ok(data);
    assert.equal(data['@context'], 'https://schema.org');
    const page = data['@graph'].find(node => node['@id'] === getSiteMetadata(id).url + '#webpage');
    assert.ok(page);
    assert.equal(page.url, getSiteMetadata(id).url);
    assert.equal(page.name, getSiteMetadata(id).title);
    assert.deepEqual(JSON.parse(serializeSiteStructuredData(id)!), data);
    assert.doesNotMatch(serializeSiteStructuredData(id)!, /<\/script|aggregateRating|priceCurrency|reviewCount/);
  }
  assert.equal(serializeSiteStructuredData('notfound'), null);
});

test('About founder data preserves the approved person, roles and study fields', () => {
  assert.deepEqual(FOUNDERS.map(founder => [founder.name, founder.education]), [
    ['پارسا خسروانی', 'دانشجوی علوم آزمایشگاهی'],
    ['عرشیا فرمهینی فراهانی', 'دانشجوی میکروبیولوژی'],
  ]);
  const about = serializeSiteStructuredData('about')!;
  for (const founder of FOUNDERS) {
    assert.ok(about.includes(founder.name));
    assert.ok(about.includes(founder.role));
    assert.ok(getRouteSummary('about').sections.some(section => section.text.includes(founder.education)));
  }
  assert.ok(!serializeSiteStructuredData('home')!.includes('عرشیا فرمهینی فراهانی'));
});

