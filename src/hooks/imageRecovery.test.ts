import test from 'node:test';
import assert from 'node:assert/strict';
import { retryAssetUrl, retryAssetSrcSet } from './useImageRecovery';

const origin = 'https://arvicahealth.ir';
test('static artwork retry is same-origin and bounded', () => {
  const first = retryAssetUrl('/assets/hero-platform-a1B2c3D4.webp', origin);
  assert.equal(first, origin + '/assets/hero-platform-a1B2c3D4.webp?arvica-retry=1');
  const second = retryAssetUrl(first!, origin);
  assert.equal(second, origin + '/assets/hero-platform-a1B2c3D4.webp?arvica-retry=2');
  assert.equal(retryAssetUrl(second!, origin), null);
  assert.equal(retryAssetUrl('https://other.example/assets/hero.webp', origin), null);
  assert.equal(retryAssetUrl('/assets/index.js', origin), null);
  assert.equal(retryAssetUrl('data:image/png;base64,AAAA', origin), null);
  assert.equal(retryAssetUrl('/assets/brand/arvica-mark-180.png?theme=dark', origin),
    origin + '/assets/brand/arvica-mark-180.png?theme=dark&arvica-retry=1');
});

test('retry preserves responsive candidates and never retries an external candidate', () => {
  assert.equal(retryAssetSrcSet('/assets/small.webp 600w, /assets/large.webp 1200w', origin),
    origin + '/assets/small.webp?arvica-retry=1 600w, ' + origin + '/assets/large.webp?arvica-retry=1 1200w');
  assert.equal(retryAssetSrcSet('/assets/small.webp 600w, https://other.example/assets/large.webp 1200w', origin), null);
  assert.equal(retryAssetSrcSet('', origin), '');
});

test('CDN artwork falls back only to the canonical first-party origin once', () => {
  const edge = 'https://www.arvicahealth.ir';
  const first = retryAssetUrl('/assets/hero.webp?theme=dark', edge)!;
  assert.equal(first, edge + '/assets/hero.webp?theme=dark&arvica-retry=1');
  const second = retryAssetUrl(first, edge)!;
  assert.equal(second, origin + '/assets/hero.webp?arvica-retry=2');
  assert.equal(retryAssetUrl(second, edge), null);
  assert.equal(retryAssetUrl('https://other.example/assets/hero.webp', edge), null);
  assert.equal(retryAssetUrl('/assets/index.js?arvica-retry=1', edge), null);
  assert.equal(retryAssetUrl('/assets/hero.webp?arvica-retry=bad', edge), null);
  assert.equal(retryAssetSrcSet(edge + '/assets/small.webp?arvica-retry=1 600w, ' + edge + '/assets/large.webp?arvica-retry=1 1200w', edge),
    origin + '/assets/small.webp?arvica-retry=2 600w, ' + origin + '/assets/large.webp?arvica-retry=2 1200w');
});