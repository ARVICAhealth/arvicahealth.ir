import test from 'node:test';
import assert from 'node:assert/strict';
import { createViewportStore, createLayoutViewportSnapshot } from './viewportStore';

test('viewport store batches resize, caches equal snapshots, and shares a single native listener', () => {
  let dimensions = { w: 390, h: 844 };
  let nativeListener: (() => void) | undefined;
  let listenerCount = 0;
  let removals = 0;
  let frames = 0;
  const queued = new Map<number, FrameRequestCallback>();
  const flushFrame = () => {
    const frame = queued.entries().next().value;
    assert.ok(frame);
    queued.delete(frame[0]);
    frame[1](0);
  };
  const store = createViewportStore({
    read: () => ({ ...dimensions }),
    listen: (listener) => {
      nativeListener = listener;
      listenerCount++;
      return () => { nativeListener = undefined; removals++; };
    },
    requestFrame: (callback) => { queued.set(++frames, callback); return frames; },
    cancelFrame: (id) => { queued.delete(id); },
  });
  const initial = store.getSnapshot();
  let updatesA = 0;
  let updatesB = 0;
  const a = store.subscribe(() => { updatesA++; });
  const b = store.subscribe(() => { updatesB++; });
  assert.equal(listenerCount, 1);
  assert.equal(store.getSnapshot(), initial);
  nativeListener?.();
  nativeListener?.();
  assert.equal(queued.size, 1);
  flushFrame();
  assert.equal(store.getSnapshot(), initial);
  assert.equal(updatesA, 0);
  dimensions = { w: 390, h: 760 };
  nativeListener?.();
  flushFrame();
  assert.equal(updatesA, 1);
  assert.equal(updatesB, 1);
  assert.equal(store.getSnapshot().w, initial.w);
  assert.notEqual(store.getSnapshot(), initial);
  a();
  assert.equal(removals, 0);
  dimensions = { w: 800, h: 600 };
  nativeListener?.();
  b();
  assert.equal(queued.size, 0);
  assert.equal(removals, 1);
  assert.deepEqual(store.getSnapshot(), dimensions);
});


test('layout snapshot ignores toolbar height-only mobile changes, not width or desktop height changes', () => {
  let size = { w: 390, h: 844 };
  const get = createLayoutViewportSnapshot(() => ({ ...size }), 1280);
  const initial = get();
  size = { w: 390, h: 720 };
  assert.equal(get(), initial);
  size = { w: 844, h: 390 };
  assert.deepEqual(get(), size);
  size = { w: 1440, h: 900 };
  const desktop = get();
  size = { w: 1440, h: 768 };
  assert.notEqual(get(), desktop);
  assert.deepEqual(get(), size);
});
