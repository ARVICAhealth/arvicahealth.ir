/** Wrap within a nonempty role list. */
export function cycleArtworkIndex(index: number, step: number, count: number): number {
  return ((index + step) % count + count) % count;
}

/** Ignore vertical scrolling and short touches; a left swipe advances the carousel. */
export function resolveArtworkSwipe(deltaX: number, deltaY: number): -1 | 0 | 1 {
  if (Math.abs(deltaX) <= 45 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.5) return 0;
  return deltaX < 0 ? 1 : -1;
}
