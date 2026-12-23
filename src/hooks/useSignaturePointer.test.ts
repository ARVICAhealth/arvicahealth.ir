import assert from 'node:assert/strict';
import test from 'node:test';
import { pointerPercent } from './useSignaturePointer';

test('pointer light is relative to the visual box and clamped to its edges', () => {
  assert.equal(pointerPercent(140, 100, 200), 20);
  assert.equal(pointerPercent(250, 100, 200), 75);
  assert.equal(pointerPercent(90, 100, 200), 0);
  assert.equal(pointerPercent(340, 100, 200), 100);
  assert.equal(pointerPercent(1, 0, 3), 33.3);
});
test('pointer light falls back to center for invalid or empty bounds', () => {
  assert.equal(pointerPercent(10, 0, 0), 50);
  assert.equal(pointerPercent(NaN, 0, 5), 50);
  assert.equal(pointerPercent(10, 0, -4), 50);
});
