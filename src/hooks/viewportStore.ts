import { createRafBatch } from './rafBatch';

export interface ViewportSize { w: number; h: number }

interface ViewportSource {
  read: () => ViewportSize;
  listen: (onResize: () => void) => () => void;
  requestFrame?: (callback: FrameRequestCallback) => number;
  cancelFrame?: (id: number) => void;
}

/** Cached snapshots and exactly one native resize subscription, irrespective
 * of how many React sections are subscribed. Frame batching keeps resize
 * bursts and mobile toolbar movements from generating duplicate updates. */
export function createViewportStore(source: ViewportSource) {
  let viewport = source.read();
  const subscribers = new Set<() => void>();
  let unlisten: (() => void) | undefined;
  const readSnapshot = () => {
    const measured = source.read();
    if (viewport.w !== measured.w || viewport.h !== measured.h) viewport = measured;
    return viewport;
  };
  const publish = () => {
    const previous = viewport;
    const current = readSnapshot();
    if (previous !== current) subscribers.forEach((notify) => notify());
  };
  const resize = createRafBatch(publish, source.requestFrame, source.cancelFrame);
  return {
    getSnapshot: () => subscribers.size === 0 ? readSnapshot() : viewport,
    subscribe: (notify: () => void) => {
      subscribers.add(notify);
      if (subscribers.size === 1) unlisten = source.listen(resize.schedule);
      // Catch changes before the first subscription, including remounts.
      publish();
      return () => {
        subscribers.delete(notify);
        if (subscribers.size === 0) {
          unlisten?.();
          unlisten = undefined;
          resize.cancel();
        }
      };
    },
  };
}


/** Mobile/tablet layout uses CSS small viewport units; its JS consumers need
 * width, not repeated address-bar height changes. Keep the previous reference
 * for height-only changes below the desktop artboard breakpoint. */
export function createLayoutViewportSnapshot(read: () => ViewportSize, desktopWidth: number) {
  let snapshot = read();
  return () => {
    const size = read();
    if (size.w !== snapshot.w || (size.w >= desktopWidth && size.h !== snapshot.h)) {
      snapshot = size;
    }
    return snapshot;
  };
}
