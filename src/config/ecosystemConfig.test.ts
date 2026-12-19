import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_AGENTS_CONTENT,
  clampTiltAngle,
  LAB_PLATFORM_CONTENT,
  resolveProductByHash,
} from './ecosystemConfig';

test('clampTiltAngle restricts 3D tilt within configured max degrees', () => {
  assert.equal(clampTiltAngle(5), 2);
  assert.equal(clampTiltAngle(-4.5), -2);
  assert.equal(clampTiltAngle(1.25), 1.25);
});

test('resolveProductByHash resolves valid product hashes and rejects unknown routes', () => {
  assert.equal(resolveProductByHash(LAB_PLATFORM_CONTENT.routeHash), 'arvica-lab');
  assert.equal(resolveProductByHash(AI_AGENTS_CONTENT.routeHash), 'ai-agents');
  assert.equal(resolveProductByHash('#products'), null);
});

test('LAB_PLATFORM_CONTENT does not expose restricted terminology', () => {
  const combined = `${LAB_PLATFORM_CONTENT.title} ${LAB_PLATFORM_CONTENT.description} ${LAB_PLATFORM_CONTENT.features.map((f) => f.text).join(' ')}`;
  assert.equal(/nanolab|\blis\b/i.test(combined), false);
});
