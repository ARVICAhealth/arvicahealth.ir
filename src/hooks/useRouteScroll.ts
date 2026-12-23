import { useCallback, useLayoutEffect, useRef } from 'react';

const ENTRY_KEY = '__arvicaScrollEntry';
let nextEntry = 0;
const newEntry = () => `${Date.now()}-${++nextEntry}`;
const entryFromHistory = () => {
  const existing = window.history.state?.[ENTRY_KEY];
  if (typeof existing === 'string') return existing;
  const key = newEntry();
  window.history.replaceState({ ...window.history.state, [ENTRY_KEY]: key }, '', window.location.href);
  return key;
};

function anchorFromUrl(path: string) {
  const hash = new URL(path, location.href).hash.slice(1);
  // Modal links are not document anchors. Keep the existing modal routing.
  return /^[a-z][a-z0-9-]*$/i.test(hash) ? hash : undefined;
}

/** Native gestures remain native. Keep a separate scroll position for each history entry. */
export function useRouteScroll() {
  const currentEntry = useRef('');
  const positions = useRef(new Map<string, number>());
  const pending = useRef<{ y: number; anchor?: string } | null>(
    typeof window !== 'undefined' && anchorFromUrl(window.location.href)
      ? { y: window.scrollY, anchor: anchorFromUrl(window.location.href) }
      : null,
  );
  const positionFrame = useRef<number | null>(null);

  useLayoutEffect(() => {
    currentEntry.current = entryFromHistory();
    positions.current.set(currentEntry.current, window.scrollY);
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const onScroll = () => {
      if (pending.current === null) positions.current.set(currentEntry.current, window.scrollY);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      history.scrollRestoration = previous;
      if (positionFrame.current !== null) cancelAnimationFrame(positionFrame.current);
    };
  }, []);

  const push = useCallback((path: string, resetScroll = true) => {
    if (positionFrame.current !== null) cancelAnimationFrame(positionFrame.current);
    positionFrame.current = null;
    if (pending.current === null) positions.current.set(currentEntry.current, window.scrollY);
    const entry = newEntry();
    history.pushState({ [ENTRY_KEY]: entry }, '', path);
    currentEntry.current = entry;
    positions.current.set(entry, resetScroll ? 0 : window.scrollY);
    if (resetScroll) {
      pending.current = { y: 0, anchor: anchorFromUrl(path) };
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const pop = useCallback((routeChanged: boolean) => {
    if (positionFrame.current !== null) cancelAnimationFrame(positionFrame.current);
    positionFrame.current = null;
    // The browser history entry has changed but the old route is still mounted.
    if (pending.current === null) positions.current.set(currentEntry.current, window.scrollY);
    currentEntry.current = entryFromHistory();
    const y = positions.current.get(currentEntry.current);
    if (routeChanged) {
      pending.current = { y: y ?? 0, anchor: y === undefined ? anchorFromUrl(location.href) : undefined };
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      pending.current = null;
      positions.current.set(currentEntry.current, y ?? window.scrollY);
      if (y !== undefined) window.scrollTo({ top: y, behavior: 'instant' });
    }
  }, []);

  // Runs inside Suspense after the target page has actually committed, not
  // while a lazy chunk's small loading placeholder is on-screen.
  const ready = useCallback(() => {
    if (pending.current === null) return;
    const { y, anchor } = pending.current;
    const restore = () => {
      const target = anchor ? document.getElementById(anchor) : null;
      if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
      else window.scrollTo({ top: y, behavior: 'instant' });
    };
    restore();
    pending.current = null;
    const restoredY = window.scrollY;
    positions.current.set(currentEntry.current, restoredY);
    // If a responsive artboard has not yet reported its final height, retry
    // once after layout. Never overwrite a gesture that follows route mount.
    if (!anchor && Math.abs(restoredY - y) > 2) {
      if (positionFrame.current !== null) cancelAnimationFrame(positionFrame.current);
      positionFrame.current = requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - restoredY) < 2) restore();
        positions.current.set(currentEntry.current, window.scrollY);
        positionFrame.current = null;
      });
    }
  }, []);

  const top = useCallback(() => {
    if (positionFrame.current !== null) cancelAnimationFrame(positionFrame.current);
    positionFrame.current = null;
    pending.current = null;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  return { push, pop, ready, top };
}

export function prefersNoMotion(isStatic = false) {
  return isStatic || (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
