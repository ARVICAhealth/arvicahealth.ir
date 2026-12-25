import { test } from 'node:test';
import assert from 'node:assert/strict';
import { intersectsViewport, settleBeforeDeadline } from './firstViewport';

test('first paint only considers artwork intersecting the current viewport', () => {
  const r = {left: 16, right: 100, top: 800, bottom: 900, width: 84, height: 100};
  assert.equal(intersectsViewport(r, 390, 844), true);
  assert.equal(intersectsViewport({...r, top: 844, bottom: 944}, 390, 844), false);
  assert.equal(intersectsViewport({...r, right: 0, left: -84}, 390, 844), false);
  assert.equal(intersectsViewport({...r, width: 0}, 390, 844), false);
});

test('readiness resolves immediately when ready or failed, and is bounded if stalled', async () => {
  await settleBeforeDeadline([Promise.resolve(), Promise.reject(new Error('offline'))], 2000);
  let unblock!: () => void;
  const held = new Promise<void>(resolve => { unblock = resolve; });
  let done = false;
  const waiting = settleBeforeDeadline([held], 1000).then(() => {done = true;});
  await Promise.resolve();
  assert.equal(done, false);
  unblock();
  await waiting;
  assert.equal(done, true);
  await settleBeforeDeadline([new Promise(() => {})], 10);
});
