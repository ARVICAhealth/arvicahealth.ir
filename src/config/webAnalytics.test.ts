import assert from 'node:assert/strict';
import test from 'node:test';
import { analyticsToken, CLOUDFLARE_BEACON, installWebAnalytics } from './webAnalytics';

const apex = { protocol: 'https:', hostname: 'arvicahealth.ir', pathname: '/' };
const www = { ...apex, hostname: 'www.arvicahealth.ir', pathname: '/products/' };

test('manual Cloudflare sites use one distinct public token per production hostname', () => {
  const a = analyticsToken(apex, {});
  const b = analyticsToken(www, {});
  assert.match(a ?? '', /^[0-9a-f]{32}$/);
  assert.match(b ?? '', /^[0-9a-f]{32}$/);
  assert.notEqual(a, b);
  for (const pathname of ['/about/', '/contact/', '/solutions/', '/privacy/', '/terms/', '/cookies/']) assert.equal(analyticsToken({ ...apex, pathname }, {}), a);
});
test('preview, unknown routes, unrelated domains and privacy preference signals disable analytics', () => {
  for (const location of [{ ...apex, protocol: 'http:' }, { ...apex, hostname: 'localhost' }, { ...apex, hostname: 'arvicahealth.com' }, { ...apex, hostname: 'inquiries.arvicahealth.ir' }, { ...apex, hostname: 'arvicahealth.ir.evil.test' }, { ...apex, pathname: '/private/unrecognized-path' }]) assert.equal(analyticsToken(location, {}), null);
  assert.equal(analyticsToken(apex, { globalPrivacyControl: true }), null);
  assert.equal(analyticsToken(apex, { doNotTrack: '1' }), null);
  assert.equal(analyticsToken(apex, { doNotTrack: 'yes' }), null);
});
test('script is asynchronous, low-priority, idempotent and contains only the public site token', () => {
  let script: Record<string, unknown> | undefined;
  const doc = { getElementById: () => script, querySelector: () => null, createElement: () => ({ dataset: {} }), head: { append: (element: Record<string, unknown>) => { script = element; } } } as unknown as Document;
  assert.equal(installWebAnalytics(doc, apex, {}), true);
  assert.equal(script?.src, CLOUDFLARE_BEACON);
  assert.equal(script?.type, 'module');
  assert.equal(script?.async, true);
  assert.equal(script?.fetchPriority, 'low');
  assert.deepEqual(JSON.parse((script?.dataset as Record<string, string>).cfBeacon), { token: analyticsToken(apex, {}) });
  assert.equal(installWebAnalytics(doc, apex, {}), false);
});

test('existing Cloudflare injection and opt-out prevent any duplicate or new script', () => {
  let appendCount = 0;
  const existing = { getElementById: () => null, querySelector: () => ({}), head: { append: () => { appendCount++; } } } as unknown as Document;
  assert.equal(installWebAnalytics(existing, apex, {}), false);
  const noExisting = { getElementById: () => null, querySelector: () => null, head: { append: () => { appendCount++; } } } as unknown as Document;
  assert.equal(installWebAnalytics(noExisting, www, { globalPrivacyControl: true }), false);
  assert.equal(appendCount, 0);
});
