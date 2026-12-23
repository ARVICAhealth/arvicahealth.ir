import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { cycleArtworkIndex, resolveArtworkSwipe } from '../../config/artworkCarousel';
import { computeAgentArtworkScale } from '../../config/ecosystemConfig';

/** Shared, manually controlled RTL carousel behavior for the two product illustrations. */
export function useArtworkCarousel(count: number) {
  const [selected, setSelected] = useState(0);
  const [sceneScale, setSceneScale] = useState(1);
  const frameRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const id = useId();
  const panelId = `${id}-panel`;

  // The composition is scaled to its actual card width, not the viewport.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    // Layout pixels, not visual pixels: ancestor zoom/scale on large displays
    // already enlarges the frame and its contents together.
    const sync = () => setSceneScale(computeAgentArtworkScale(frame.clientWidth));
    sync();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(sync);
      observer.observe(frame);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number;
    if (event.key === 'ArrowLeft') next = cycleArtworkIndex(selected, 1, count);
    else if (event.key === 'ArrowRight') next = cycleArtworkIndex(selected, -1, count);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else return;
    event.preventDefault();
    setSelected(next);
    tabRefs.current[next]?.focus();
  };

  const onTouchStart = (event: TouchEvent) => {
    touchStart.current = event.touches.length === 1
      ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
      : null;
  };

  const onTouchEnd = (event: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end || event.touches.length) return;
    const direction = resolveArtworkSwipe(end.clientX - start.x, end.clientY - start.y);
    if (direction) setSelected(index => cycleArtworkIndex(index, direction, count));
  };

  const onTouchCancel = () => { touchStart.current = null; };

  return { selected, setSelected, sceneScale, frameRef, tabRefs, id, panelId, onTabKeyDown, onTouchStart, onTouchEnd, onTouchCancel };
}
