import test from 'node:test';
import assert from 'node:assert/strict';
import { REFERENCE_WIDTH } from './heroConfig';
import {
  computeArtboardScale,
  normalizeParallaxCursor,
  rectToPercent,
} from './heroLayout';

test('rectToPercent maps reference coordinates accurately', () => {
  const res = rectToPercent({ x: 836, y: 0, width: 836, height: 941 });
  assert.equal(res.left, '50.0000%');
  assert.equal(res.top, '0.0000%');
  assert.equal(res.width, '50.0000%');
  assert.equal(res.height, '100.0000%');
});

test('normalizeParallaxCursor clamps cursor bounds to [-1, 1]', () => {
  const center = normalizeParallaxCursor(500, 300, {
    left: 0,
    top: 0,
    width: 1000,
    height: 600,
  });
  assert.deepEqual(center, { nx: 0, ny: 0 });

  const clamped = normalizeParallaxCursor(1500, -200, {
    left: 0,
    top: 0,
    width: 1000,
    height: 600,
  });
  assert.deepEqual(clamped, { nx: 1, ny: -1 });
});

test('computeArtboardScale selects desktop 1:1 scale at 1672x941 and adapts breakpoints', () => {
  assert.deepEqual(computeArtboardScale(1672, 941), { scale: 1, mode: 'desktop' });
  assert.equal(computeArtboardScale(900, 900).mode, 'tablet');
  assert.equal(computeArtboardScale(1279, 900).mode, 'tablet');
  assert.equal(computeArtboardScale(1280, 900).mode, 'desktop');
  assert.equal(computeArtboardScale(390, 844).mode, 'mobile');
});

test('short desktop viewports retain usable artboard geometry while allowing vertical scrolling', () => {
  assert.equal(computeArtboardScale(1280, 480).scale, 1280 / REFERENCE_WIDTH);
  assert.equal(computeArtboardScale(1920, 600).scale, 0.8);
  assert.equal(computeArtboardScale(1440, 900).scale, 1440 / REFERENCE_WIDTH);
});
