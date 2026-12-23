import test from 'node:test';
import assert from 'node:assert/strict';
import { createRafBatch } from './rafBatch';

test('raf batch performs at most one callback per burst and can be cancelled', () => {
  const queued = new Map<number, FrameRequestCallback>();
  let sequence = 0;
  let runs = 0;
  const next = () => {
    const frame = queued.entries().next().value;
    assert.ok(frame);
    const [id, callback] = frame;
    queued.delete(id);
    callback(0);
  };
  const batch = createRafBatch(
    () => { runs += 1; },
    (callback) => { queued.set(++sequence, callback); return sequence; },
    (id) => { queued.delete(id); },
  );
  batch.schedule();
  batch.schedule();
  batch.schedule();
  assert.equal(queued.size, 1);
  next();
  assert.equal(runs, 1);
  batch.schedule();
  batch.cancel();
  assert.equal(queued.size, 0);
  assert.equal(runs, 1);
  batch.schedule();
  next();
  assert.equal(runs, 2);
});
