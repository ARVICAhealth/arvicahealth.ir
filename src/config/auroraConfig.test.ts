import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AURORA_CONSTELLATIONS, AURORA_SPECIMENS, AURORA_VOLUMES, canAnimateAurora,
} from './auroraConfig';

test('the approved aurora field stays bounded and spans from hero to footer', () => {
  const elements = [...AURORA_VOLUMES, ...AURORA_CONSTELLATIONS, ...AURORA_SPECIMENS];
  assert.equal(elements.length, 24);
  for (const { x, y, period, delay } of elements) {
    assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100);
    assert.ok(period >= 10 && period <= 21);
    assert.ok(delay <= 0 && delay > -period);
  }
  assert.ok(AURORA_VOLUMES.some(({ y }) => y < 10));
  assert.ok(AURORA_VOLUMES.some(({ y }) => y > 95));
});

test('aurora ambient motion only runs in visible, nonstatic, motion-enabled documents with offscreen observation', () => {
  assert.equal(canAnimateAurora(false, false, true, true), true);
  assert.equal(canAnimateAurora(true, false, true, true), false);
  assert.equal(canAnimateAurora(false, true, true, true), false);
  assert.equal(canAnimateAurora(false, false, false, true), false);
  assert.equal(canAnimateAurora(false, false, true, false), false);
});
