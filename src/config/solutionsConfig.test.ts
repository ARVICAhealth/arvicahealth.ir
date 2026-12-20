import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSliderPercent,
  computeSectionScale,
  INDUSTRY_SOLUTIONS,
  INDUSTRY_TABS,
  SOLUTIONS_DEFAULT_SPLIT_PCT,
  stepSliderByKey,
} from './solutionsConfig';

test('clampSliderPercent bounds comparison position strictly between 0 and 100', () => {
  assert.equal(clampSliderPercent(-14), 0);
  assert.equal(clampSliderPercent(42.125), 42.13);
  assert.equal(clampSliderPercent(130), 100);
  assert.equal(clampSliderPercent(Number.NaN), SOLUTIONS_DEFAULT_SPLIT_PCT);
});

test('stepSliderByKey adjusts divider cleanly on keyboard arrows, page keys, Home, and End', () => {
  assert.equal(stepSliderByKey(42, 'ArrowLeft'), 40);
  assert.equal(stepSliderByKey(42, 'ArrowRight'), 44);
  assert.equal(stepSliderByKey(5, 'PageDown'), 0);
  assert.equal(stepSliderByKey(95, 'PageUp'), 100);
  assert.equal(stepSliderByKey(42, 'Home'), 0);
  assert.equal(stepSliderByKey(42, 'End'), 100);
  assert.equal(stepSliderByKey(42, 'Enter'), null);
});

test('computeSectionScale shares tablet and desktop breakpoints across section layouts', () => {
  assert.deepEqual(computeSectionScale(1672), { scale: 1, layout: 'desktop' });
  const laptop = computeSectionScale(1440);
  assert.equal(laptop.layout, 'desktop');
  assert.ok(laptop.scale < 1 && laptop.scale > 0.85);
  assert.equal(computeSectionScale(900).layout, 'tablet');
  assert.equal(computeSectionScale(1279).layout, 'tablet');
  assert.equal(computeSectionScale(1280).layout, 'desktop');
  assert.equal(computeSectionScale(768).layout, 'tablet');
  assert.equal(computeSectionScale(767).layout, 'mobile');
  assert.equal(computeSectionScale(390).layout, 'mobile');
});

test('all 4 industry solutions define 8 distinct before/after scene assets and avoid fabricated percentages', () => {
  assert.equal(INDUSTRY_TABS.length, 4);
  const paths = new Set<string>();
  for (const tab of INDUSTRY_TABS) {
    const cfg = INDUSTRY_SOLUTIONS[tab.id];
    assert.ok(cfg, `Missing config for ${tab.id}`);
    paths.add(cfg.beforeImage);
    paths.add(cfg.afterImage);
    assert.equal(cfg.beforeItems.length, 5);
    assert.equal(cfg.afterItems.length, 5);
    assert.equal(cfg.benefits.length, 4);
    for (const benefit of cfg.benefits) {
      assert.equal(benefit.verifiedMetric, undefined);
      assert.equal(/%|\d+x/i.test(benefit.title), false);
    }
  }
  assert.equal(paths.size, 8);
});
