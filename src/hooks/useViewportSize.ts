import { useSyncExternalStore } from 'react';
import { REFERENCE_HEIGHT, REFERENCE_WIDTH } from '../config/heroConfig';
import { RESPONSIVE_LAYOUT_BREAKPOINTS } from '../config/layout';
import { createViewportStore, createLayoutViewportSnapshot, type ViewportSize } from './viewportStore';

const SERVER_SIZE: ViewportSize = { w: REFERENCE_WIDTH, h: REFERENCE_HEIGHT };
const store = createViewportStore({
  read: () => typeof window === 'undefined' ? SERVER_SIZE : { w: window.innerWidth, h: window.innerHeight },
  listen: (onResize) => {
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  },
});
const getWidthSnapshot = () => store.getSnapshot().w;
const getLayoutSnapshot = createLayoutViewportSnapshot(store.getSnapshot, RESPONSIVE_LAYOUT_BREAKPOINTS.desktop);

/** Shared, cached viewport snapshots: one native listener for all consumers. */
export function useViewportSize() {
  return useSyncExternalStore(store.subscribe, getLayoutSnapshot, () => SERVER_SIZE);
}

/** Width-only subscribers do not rerender for mobile address-bar height changes. */
export function useViewportWidth() {
  return useSyncExternalStore(store.subscribe, getWidthSnapshot, () => REFERENCE_WIDTH);
}

/** Breakpoint-only subscribers do not rerender for every pixel of a resize. */
export function useViewportAtLeast(minWidth: number) {
  return useSyncExternalStore(
    store.subscribe,
    () => getWidthSnapshot() >= minWidth,
    () => REFERENCE_WIDTH >= minWidth,
  );
}
