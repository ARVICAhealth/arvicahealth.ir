import test from 'node:test';
import assert from 'node:assert/strict';
import { getMenuRevealGeometry } from './menuReveal';

test('menu reveal starts at the exact center of the trigger', () => {
  const result = getMenuRevealGeometry({ left: 332, top: 26, width: 40, height: 40 }, 390, 844);
  assert.equal(result.x, 352);
  assert.equal(result.y, 46);
});

test('menu reveal covers all four corners at phone and tablet sizes', () => {
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1279, 720]]) {
    const { x, y, diameter } = getMenuRevealGeometry({ left: width - 64, top: 22, width: 40, height: 40 }, width, height);
    const furthest = Math.max(...[[0, 0], [width, 0], [0, height], [width, height]].map(
      ([cx, cy]) => Math.hypot(cx - x, cy - y),
    ));
    assert.ok(diameter / 2 >= furthest + 2);
    assert.ok(diameter / 2 < furthest + 3);
  }
});
