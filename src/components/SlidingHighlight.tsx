import { useCallback, useLayoutEffect, useRef, type RefObject } from 'react';
import { createRafBatch } from '../hooks/rafBatch';
import './SlidingHighlight.css';

interface SlidingHighlightProps {
  containerRef: RefObject<HTMLElement | null>;
  activeKey: string | number;
  motion?: boolean;
}

interface HighlightGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
  accent: string;
}

export function SlidingHighlight({ containerRef, activeKey, motion = true }: SlidingHighlightProps) {
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const lastApplied = useRef<{ container: HTMLElement; geometry: HighlightGeometry } | null>(null);
  const update = useCallback(() => {
    // A child layout effect may precede attachment of its parent React ref.
    const container = containerRef.current ?? indicatorRef.current?.parentElement;
    if (!container) return;
    const target = container.querySelector<HTMLElement>('[data-highlight-current="true"]');
    if (!target || !target.offsetWidth || !target.offsetHeight) {
      delete container.dataset.highlightReady;
      lastApplied.current = null;
      return;
    }
    // Local offset coordinates intentionally exclude scaled carousel artboards
    // and hover transforms. Physical coordinates also work for RTL controls.
    const geometry = {
      x: target.offsetLeft,
      y: target.offsetTop,
      width: target.offsetWidth,
      height: target.offsetHeight,
      accent: getComputedStyle(target).getPropertyValue('--tab-accent').trim(),
    };
    const previous = lastApplied.current;
    if (previous?.container === container &&
      previous.geometry.x === geometry.x && previous.geometry.y === geometry.y &&
      previous.geometry.width === geometry.width && previous.geometry.height === geometry.height &&
      previous.geometry.accent === geometry.accent && container.dataset.highlightReady === 'true') return;
    container.style.setProperty('--highlight-x', `${geometry.x}px`);
    container.style.setProperty('--highlight-y', `${geometry.y}px`);
    container.style.setProperty('--highlight-width', `${geometry.width}px`);
    container.style.setProperty('--highlight-height', `${geometry.height}px`);
    if (geometry.accent) container.style.setProperty('--highlight-accent', geometry.accent);
    else container.style.removeProperty('--highlight-accent');
    container.dataset.highlightReady = 'true';
    lastApplied.current = { container, geometry };
  }, [containerRef]);

  // Selection is still synchronous before paint. The same observer survives
  // every selection, and coalesces multiple size changes in one frame.
  useLayoutEffect(update, [update, activeKey]);
  useLayoutEffect(() => {
    const container = containerRef.current ?? indicatorRef.current?.parentElement;
    if (!container) return;
    const batch = createRafBatch(update);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(batch.schedule) : null;
    observer?.observe(container);
    for (const item of container.querySelectorAll<HTMLElement>('[data-highlight-current]')) observer?.observe(item);
    if (!observer) window.addEventListener('resize', batch.schedule, { passive: true });
    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', batch.schedule);
      batch.cancel();
      lastApplied.current = null;
    };
  }, [containerRef, update]);

  return <span ref={indicatorRef} className="sliding-highlight" data-highlight-motion={motion ? 'on' : 'off'} aria-hidden="true" />;
}
