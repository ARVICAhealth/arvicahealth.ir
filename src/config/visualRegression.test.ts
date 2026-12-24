import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('comparison scenes use complementary hard clipping with fully opaque layers', () => {
  const code = source('components/solutions/TransformationComparison.tsx');
  assert.match(code, /data-testid="solutions-after-layer"\s+className="absolute inset-0 opacity-100"\s+style=\{\{\s+clipPath: 'inset\(0 0 0 var\(--split-pct, 42%\)\)'/);
  assert.match(code, /data-testid="solutions-before-layer"\s+className="absolute inset-0 opacity-100"\s+style=\{\{\s+clipPath: 'inset\(0 calc\(100% - var\(--split-pct, 42%\)\) 0 0\)'/);
  assert.doesNotMatch(code, /isCrossfading/);
});

test('horizon text has its own visible area before the responsive artwork', () => {
  const code = source('components/ProductsPage.tsx').split('id="product-horizon"')[1].split('</section>')[0];
  assert.ok(code.indexOf('horizon-title') < code.indexOf('prod-orbit__night'));
  assert.match(code, /<div className="prod-orbit__horizon-copy">/);
  assert.doesNotMatch(code, /prod-reveal/);
  assert.match(source('components/ProductsPage.css'), /\.prod-orbit__night\s*\{[^}]*object-fit: contain/);
});

test('today markers have distinct red foregrounds in both themes', () => {
  const css = source('components/SolutionsPage.css');
  assert.match(css, /\.sol-list--today \.sol-list__mark \{ background: #fee2e2; color: #b91c36; \}/);
  assert.match(css, /\.sol-sky--dark \.sol-list--today \.sol-list__mark \{ background: #4c1326; color: #fda4af; \}/);
});
