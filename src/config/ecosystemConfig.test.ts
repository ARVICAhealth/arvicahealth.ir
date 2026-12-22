import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_AGENTS_CONTENT,
  clampTiltAngle,
  computeAgentArtworkScale,
  AGENT_ARTWORK_WIDTH,
  AGENT_ARTWORK_HEIGHT,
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

test('agent artwork scales uniformly to its own container and never upscales beyond the reference', () => {
  assert.equal(AGENT_ARTWORK_WIDTH, 400);
  assert.equal(AGENT_ARTWORK_HEIGHT, 420);
  assert.equal(computeAgentArtworkScale(200), 0.5);
  assert.equal(computeAgentArtworkScale(300), 0.75);
  assert.equal(computeAgentArtworkScale(400), 1);
  assert.equal(computeAgentArtworkScale(640), 1);
  assert.equal(computeAgentArtworkScale(0), 0);
});
