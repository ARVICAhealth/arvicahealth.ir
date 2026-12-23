import { useLayoutEffect, useRef, type RefObject } from 'react';
import './SlidingHighlight.css';

interface SlidingHighlightProps {
  containerRef: RefObject<HTMLElement | null>;
  activeKey: string | number;
  motion?: boolean;
}

export function SlidingHighlight({ containerRef, activeKey, motion = true }: SlidingHighlightProps) {
  const indicatorRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    // A child layout effect may precede attachment of its parent React ref.
    const container = containerRef.current ?? indicatorRef.current?.parentElement;
    if (!container) return;
    const update = () => {
      const target = container.querySelector<HTMLElement>('[data-highlight-current="true"]');
      if (!target || !target.offsetWidth || !target.offsetHeight) {
        delete container.dataset.highlightReady;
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
      container.style.setProperty('--highlight-x', `${geometry.x}px`);
      container.style.setProperty('--highlight-y', `${geometry.y}px`);
      container.style.setProperty('--highlight-width', `${geometry.width}px`);
      container.style.setProperty('--highlight-height', `${geometry.height}px`);
      if (geometry.accent) container.style.setProperty('--highlight-accent', geometry.accent);
      else container.style.removeProperty('--highlight-accent');
      container.dataset.highlightReady = 'true';
    };
    update();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(container);
    for (const item of container.querySelectorAll<HTMLElement>('[data-highlight-current]')) observer?.observe(item);
    if (!observer) window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener('resize', update);
    };
  }, [containerRef, activeKey]);

  return <span ref={indicatorRef} className="sliding-highlight" data-highlight-motion={motion ? 'on' : 'off'} aria-hidden="true" />;
}
