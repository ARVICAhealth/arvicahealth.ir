import { useEffect, useState, type RefObject } from 'react';
import { createRafBatch } from './rafBatch';

/**
 * Desktop sections are drawn on a fixed reference artboard and scaled. When the real content
 * (translated copy, open accordion items, comparison panels) is taller than the reference height,
 * the scaled section clipped it. This measures the artboard's direct children in unscaled
 * artboard pixels (offsetTop/offsetHeight/scrollHeight ignore CSS transforms) and returns
 * max(minHeight, tallest child bottom + padding), updating when the content resizes.
 */
export function useArtboardContentHeight(
  artboardRef: RefObject<HTMLElement | null>,
  minHeight: number,
  enabled: boolean,
  bottomPadding = 32,
): number {
  const [height, setHeight] = useState(minHeight);

  useEffect(() => {
    const artboard = artboardRef.current;
    if (!enabled || !artboard) {
      setHeight(minHeight);
      return;
    }

    const measure = () => {
      let bottom = 0;
      for (const child of Array.from(artboard.children) as HTMLElement[]) {
        const childHeight = Math.max(child.offsetHeight, child.scrollHeight);
        bottom = Math.max(bottom, child.offsetTop + childHeight);
      }
      const next = Math.max(minHeight, Math.ceil(bottom + bottomPadding));
      setHeight((prev) => (prev === next ? prev : next));
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const batch = createRafBatch(measure);
    const observer = new ResizeObserver(batch.schedule);
    for (const child of Array.from(artboard.children)) observer.observe(child);
    // Observe one level deeper so content growing inside a fixed wrapper is caught too
    for (const child of Array.from(artboard.children)) {
      for (const grand of Array.from(child.children)) observer.observe(grand);
    }
    return () => { observer.disconnect(); batch.cancel(); };
  }, [artboardRef, minHeight, enabled, bottomPadding]);

  return height;
}
