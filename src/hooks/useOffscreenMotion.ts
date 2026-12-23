import { useEffect, type RefObject } from 'react';

// Only decorative loops, never content entrances, crossfades or interaction
// animations. Aurora/dividers/thinking orb already manage their visibility.
// The explicit data attributes cover state-dependent CSS/SMIL loops.
const MOTION_TARGETS = [
  '.anim-float', '.anim-card', '.anim-leaf', '.anim-pulse-soft', '.anim-scroll-bob',
  '.anim-dna', '.anim-molecule', '[data-motion-loop]', '[data-motion-smil]',
  '.crew-ring-composite',
  '.sol-cloud', '.sol-map__bridge-flow', '.sol-island', '.sol-map__hint',
  '.sol-cta__clouds img',
  '.about-lab__dish img', '.about-lab__orbit', '.about-lab__bubble',
  '.nf__layer:not(.nf__layer--dish):not(.nf__layer--tube)', '.nf__bubble',
].join(',');
const TRACKED = 'data-motion-tracked';
const PAUSED = 'data-motion-offscreen';

function setPaused(node: Element, paused: boolean) {
  if (node.hasAttribute(PAUSED) !== paused) node.toggleAttribute(PAUSED, paused);
  // CSS's animation-play-state does not control SVG animateMotion.
  if (node.hasAttribute('data-motion-smil') && node instanceof SVGSVGElement &&
      typeof node.animationsPaused === 'function' && node.animationsPaused() !== paused) {
    if (paused) node.pauseAnimations();
    else node.unpauseAnimations();
  }
}

export function useOffscreenMotion(rootRef: RefObject<HTMLElement | null>, isStatic: boolean) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || isStatic || typeof IntersectionObserver === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stopTracking: (() => void) | undefined;

    const start = () => {
      if (reduced.matches || stopTracking) return;
      const tracked = new Set<Element>();
      const near = new Set<Element>();
      const sync = (node: Element) => setPaused(node, document.hidden || !near.has(node));
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!tracked.has(entry.target)) continue;
          if (entry.isIntersecting) near.add(entry.target);
          else near.delete(entry.target);
          sync(entry.target);
        }
      }, { rootMargin: '24px', threshold: 0 });

      const add = (node: Element) => {
        if (tracked.has(node) || !root.contains(node)) return;
        tracked.add(node);
        node.setAttribute(TRACKED, '');
        sync(node);
        observer.observe(node);
      };
      const scan = (node: Element) => {
        if (node.matches(MOTION_TARGETS)) add(node);
        node.querySelectorAll(MOTION_TARGETS).forEach(add);
      };
      const remove = (node: Element) => {
        if (!tracked.has(node) || root.contains(node)) return;
        observer.unobserve(node);
        tracked.delete(node);
        near.delete(node);
        setPaused(node, false);
        node.removeAttribute(TRACKED);
      };
      const removeSubtree = (node: Element) => {
        remove(node);
        node.querySelectorAll(`[${TRACKED}]`).forEach(remove);
      };

      scan(root);
      const mutations = new MutationObserver(records => {
        // Visit only the affected subtrees. A text update no longer walks
        // every unrelated observed decoration; moved nodes retain tracking.
        for (const record of records) {
          record.removedNodes.forEach(node => { if (node instanceof Element) removeSubtree(node); });
          record.addedNodes.forEach(node => { if (node instanceof Element) scan(node); });
        }
      });
      mutations.observe(root, { childList: true, subtree: true });

      // Some existing nodes acquire an anim-* class only when a section
      // becomes visible; capture the first CSS animation event rather than
      // watching every class change on the page.
      const onAnimationStart = (event: AnimationEvent) => {
        const node = event.target;
        if (node instanceof Element && node.matches(MOTION_TARGETS)) add(node);
      };
      root.addEventListener('animationstart', onAnimationStart);
      const onVisibility = () => tracked.forEach(sync);
      document.addEventListener('visibilitychange', onVisibility);
      stopTracking = () => {
        observer.disconnect();
        mutations.disconnect();
        root.removeEventListener('animationstart', onAnimationStart);
        document.removeEventListener('visibilitychange', onVisibility);
        tracked.forEach(node => {
          setPaused(node, false);
          node.removeAttribute(TRACKED);
        });
        stopTracking = undefined;
      };
    };

    const onPreference = () => {
      if (reduced.matches) stopTracking?.();
      else start();
    };
    reduced.addEventListener('change', onPreference);
    start();
    return () => {
      reduced.removeEventListener('change', onPreference);
      stopTracking?.();
    };
  }, [rootRef, isStatic]);
}
