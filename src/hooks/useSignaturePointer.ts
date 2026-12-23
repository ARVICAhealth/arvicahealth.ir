import { useEffect, type RefObject } from 'react';

/** A single pointer light for the entire site, with no React rerenders and no
 * permanent frame loop. Only the element under the mouse receives updates. */
export function pointerPercent(value: number, start: number, length: number) {
  if (!Number.isFinite(value) || !Number.isFinite(start) || !Number.isFinite(length) || length <= 0) return 50;
  return Math.round(Math.max(0, Math.min(100, (value - start) / length * 100)) * 10) / 10;
}

export function useSignaturePointer(rootRef: RefObject<HTMLElement | null>, isStatic: boolean, selector: string) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || isStatic || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let active: HTMLElement | null = null;
    let frame: number | null = null;
    let lastX = 0;
    let lastY = 0;
    const clear = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      active?.removeAttribute('data-pointer-active');
      active?.style.removeProperty('--pointer-x');
      active?.style.removeProperty('--pointer-y');
      active = null;
    };
    const move = (event: PointerEvent) => {
      if (!media.matches || document.hidden || event.pointerType !== 'mouse') {
        if (active) clear();
        return;
      }
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;
      if (!target || !target.isConnected) {
        if (active) clear();
        return;
      }
      if (target !== active) {
        clear();
        active = target;
      }
      lastX = event.clientX;
      lastY = event.clientY;
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        if (!active || !active.isConnected || !media.matches || document.hidden) { clear(); return; }
        // A single geometry read batches all move events for the next frame.
        // Percentages also work inside the site's scaled hero artboard.
        const rect = active.getBoundingClientRect();
        active.style.setProperty('--pointer-x', pointerPercent(lastX, rect.left, rect.width) + '%');
        active.style.setProperty('--pointer-y', pointerPercent(lastY, rect.top, rect.height) + '%');
        active.setAttribute('data-pointer-active', '');
      });
    };
    const out = (event: PointerEvent) => {
      if (!active) return;
      if (!(event.relatedTarget instanceof Node) || !active.contains(event.relatedTarget)) clear();
    };
    const onVisibility = () => { if (document.hidden) clear(); };
    // Delegation also covers the mobile menu and modal controls rendered in portals.
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerout', out, { passive: true });
    document.addEventListener('pointercancel', clear, { passive: true });
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', onVisibility);
    media.addEventListener('change', clear);
    return () => {
      clear();
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerout', out);
      document.removeEventListener('pointercancel', clear);
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', onVisibility);
      media.removeEventListener('change', clear);
    };
  }, [rootRef, isStatic, selector]);
}
