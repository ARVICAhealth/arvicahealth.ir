import test from 'node:test';
import assert from 'node:assert/strict';
import { cachedChunk, allowsIntentPrefetch, LOADING_TIMEOUT_MS, retryPageUrl, automaticRetryPageUrl } from './routeLoading';
import { FAQ_IDS, PRODUCT_ROUTE_HASHES, resolveFaqParam, resolveProductByHash, getProductPath, legacyProductLocation } from './routeParams';
import { FAQ_ITEMS } from './faqConfig';
import { LAB_PLATFORM_CONTENT, AI_AGENTS_CONTENT } from './ecosystemConfig';

test('prefetch and route render share a single pending and resolved import', async () => {
  let calls = 0;
  const importRoute = cachedChunk(async () => { calls++; return 'page'; });
  assert.equal(importRoute(), importRoute());
  assert.equal(await importRoute(), 'page');
  assert.equal(calls, 1);
});

test('failed speculative import does not poison explicit navigation', async () => {
  let calls = 0;
  const importRoute = cachedChunk(async () => {
    if (++calls === 1) throw new Error('offline');
    return 'page';
  });
  await assert.rejects(importRoute(), /offline/);
  assert.equal(await importRoute(), 'page');
  assert.equal(calls, 2);
});

test('intent prefetch respects slow networks and data-saving preferences', () => {
  assert.equal(allowsIntentPrefetch({ saveData: true }), false);
  assert.equal(allowsIntentPrefetch({ effectiveType: '2g' }), false);
  assert.equal(allowsIntentPrefetch({ effectiveType: '3g' }), false);
  assert.equal(allowsIntentPrefetch({ effectiveType: 'slow-2g' }), false);
  assert.equal(allowsIntentPrefetch({ effectiveType: '4g' }), true);
  assert.equal(allowsIntentPrefetch(), true);
});

test('lightweight route identifiers remain synchronized with complete page data', () => {
  assert.deepEqual(FAQ_IDS, FAQ_ITEMS.map(item => item.id));
  for (const id of FAQ_IDS) assert.equal(resolveFaqParam(id), id);
  assert.equal(resolveFaqParam('none'), null);
  assert.equal(LAB_PLATFORM_CONTENT.routeHash, PRODUCT_ROUTE_HASHES['arvica-lab']);
  assert.equal(AI_AGENTS_CONTENT.routeHash, PRODUCT_ROUTE_HASHES['ai-agents']);
  for (const [id, hash] of Object.entries(PRODUCT_ROUTE_HASHES)) assert.equal(resolveProductByHash(hash), id);
});

test('product links use dedicated sections and legacy popup URLs preserve their query', () => {
  assert.equal(getProductPath('arvica-lab'), '/products/#product-platform');
  assert.equal(getProductPath('ai-agents'), '/products/#product-assistants');
  assert.equal(legacyProductLocation('/', '?theme=dark', '#products/arvica-lab'), '/products/?theme=dark#product-platform');
  assert.equal(legacyProductLocation('/products/', '', '#products/ai-agents'), '/products/#product-assistants');
  assert.equal(legacyProductLocation('/products/', '', '#product-platform'), null);
  assert.equal(legacyProductLocation('/', '', '#products/unknown'), null);
  assert.equal(legacyProductLocation('/about/', '', '#products/arvica-lab'), null);
});


test('stalled-load recovery offers retry after the deadline', () => {
  assert.equal(LOADING_TIMEOUT_MS, 18_000);
});

test('explicit CDN recovery preserves path, theme, fragment and bypasses the failing host', () => {
  assert.equal(retryPageUrl('https://www.arvicahealth.ir/products/?theme=dark#product-platform', 123),
    'https://arvicahealth.ir/products/?theme=dark&arvica-retry=123#product-platform');
  assert.equal(retryPageUrl('https://arvicahealth.ir/about/?arvica-retry=1', 123),
    'https://arvicahealth.ir/about/?arvica-retry=123');
  assert.equal(retryPageUrl('http://127.0.0.1:3000/', 123), 'http://127.0.0.1:3000/?arvica-retry=123');
});
test('automatic recovery alternates the known hosts, preserves URL and stops after two attempts', () => {
  const first = automaticRetryPageUrl('https://www.arvicahealth.ir/products/?theme=dark#product-platform', 100)!;
  assert.equal(first, 'https://arvicahealth.ir/products/?theme=dark&arvica-retry=auto1-100#product-platform');
  const second = automaticRetryPageUrl(first, 200)!;
  assert.equal(second, 'https://www.arvicahealth.ir/products/?theme=dark&arvica-retry=auto2-200#product-platform');
  assert.equal(automaticRetryPageUrl(second, 300), null);
  assert.equal(automaticRetryPageUrl('http://127.0.0.1:3000/about/', 100), 'http://127.0.0.1:3000/about/?arvica-retry=auto1-100');
});
