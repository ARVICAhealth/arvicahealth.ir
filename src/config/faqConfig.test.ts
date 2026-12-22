import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFaqSectionScale,
  computeHandHorizontalScale,
  FAQ_DEFAULT_ACTIVE_ID,
  FAQ_ITEMS,
  resolveFaqParam,
  stepFaqItemByKey,
  toggleFaqItem,
} from './faqConfig';

test('FAQ_ITEMS preserves the current question structure with every question collapsed by default', () => {
  assert.equal(FAQ_ITEMS.length, 7);
  assert.equal(FAQ_DEFAULT_ACTIVE_ID, null);
  assert.equal(FAQ_ITEMS[1].id, 'ai-workflow');
  assert.deepEqual(
    FAQ_ITEMS.map((item) => item.emergenceSide),
    ['left', 'right', 'left', 'right', 'left', 'right', 'right']
  );
});

test('toggleFaqItem enforces single expanded FAQ and collapses when re-selected', () => {
  assert.equal(toggleFaqItem('ai-workflow', 'what-is-arvica'), 'what-is-arvica');
  assert.equal(toggleFaqItem('what-is-arvica', 'what-is-arvica'), null);
  assert.equal(toggleFaqItem(null, 'demo-request'), 'demo-request');
});

test('stepFaqItemByKey navigates accordion headers via ArrowUp, ArrowDown, Home, End', () => {
  assert.equal(stepFaqItemByKey('what-is-arvica', 'ArrowDown'), 'ai-workflow');
  assert.equal(stepFaqItemByKey('demo-request', 'ArrowDown'), 'lab-product');
  assert.equal(stepFaqItemByKey('what-is-arvica', 'ArrowUp'), 'demo-meeting');
  assert.equal(stepFaqItemByKey('pricing', 'Home'), 'what-is-arvica');
  assert.equal(stepFaqItemByKey('what-is-arvica', 'End'), 'demo-meeting');
  assert.equal(stepFaqItemByKey('pricing', 'Enter'), null);
});

test('resolveFaqParam parses query overrides safely and defaults to all collapsed', () => {
  assert.equal(resolveFaqParam(null), null);
  assert.equal(resolveFaqParam('none'), null);
  assert.equal(resolveFaqParam('pricing'), 'pricing');
  assert.equal(resolveFaqParam('unknown-slug'), null);
  assert.equal(resolveFaqParam('ai-workflow'), 'ai-workflow');
  assert.equal(resolveFaqParam(''), null);
});

test('computeHandHorizontalScale mirrors hand asset cleanly when emergence side opposes asset orientation', () => {
  assert.equal(computeHandHorizontalScale('right', 'right'), 1);
  assert.equal(computeHandHorizontalScale('left', 'left'), 1);
  assert.equal(computeHandHorizontalScale('right', 'left'), -1);
});

test('computeFaqSectionScale switches cleanly across desktop, tablet, and mobile viewports', () => {
  assert.deepEqual(computeFaqSectionScale(1774), { scale: 1, layout: 'desktop' });
  assert.equal(computeFaqSectionScale(1280).layout, 'desktop');
  assert.equal(computeFaqSectionScale(1279).layout, 'tablet');
  assert.equal(computeFaqSectionScale(768).layout, 'tablet');
  assert.equal(computeFaqSectionScale(767).layout, 'mobile');
  assert.equal(computeFaqSectionScale(390).layout, 'mobile');
});

test('Pricing FAQ avoids invented currency figures or unverified financial claims', () => {
  const pricing = FAQ_ITEMS.find((i) => i.id === 'pricing');
  assert.ok(pricing);
  assert.equal(/[0-9۰-۹$€]/.test(pricing.answer), false);
});
