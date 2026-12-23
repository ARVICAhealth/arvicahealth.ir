import { useEffect, type RefObject } from 'react';

// Only decorative loops, never content entrances or interaction animations.
// The aurora, dividers and thinking orb already manage their own visibility.
const MOTION_TARGETS = [
  '.anim-float', '.anim-card', '.anim-leaf', '.anim-pulse-soft', '.anim-scroll-bob',
  '.anim-dna', '.anim-molecule', '[style*="infinite"]',
  '.crew-ring-composite', '.prod-orbit__art img', '.prod-orbit__mini',
  '.sol-cloud', '.sol-map__bridge-flow', '.sol-island', '.sol-map__hint',
  '.sol-explorer__art img', '.sol-cta__clouds img',
  '.about-lab__dish img', '.about-lab__orbit', '.about-lab__bubble',
  '.about-lab__connector path', '.nf__layer',
].join(',');

export function useOffscreenMotion(rootRef: RefObject<HTMLElement | null>, isStatic: boolean) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || isStatic || typeof IntersectionObserver === 'undefined') return;
    const tracked = new Set<Element>();
    const near = new Set<Element>();
    const sync = (node: Element) => {
      node.toggleAttribute('data-motion-offscreen', document.hidden || !near.has(node));
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) near.add(entry.target);
        else near.delete(entry.target);
        sync(entry.target);
      }
    }, { rootMargin: '24px', threshold: 0 });
    const add = (node: Element) => {
      if (tracked.has(node)) return;
      tracked.add(node);
      sync(node);
      observer.observe(node);
    };
    const scan = (node: Element) => {
      if (node.matches(MOTION_TARGETS)) add(node);
      node.querySelectorAll(MOTION_TARGETS).forEach(add);
    };
    scan(root);
    const mutations = new MutationObserver(records => {
      for (const record of records) {
        record.addedNodes.forEach(node => { if (node instanceof Element) scan(node); });
      }
      for (const node of tracked) {
        if (!root.contains(node)) {
          observer.unobserve(node);
          tracked.delete(node);
          near.delete(node);
          node.removeAttribute('data-motion-offscreen');
        }
      }
    });
    mutations.observe(root, { childList: true, subtree: true });
    const onVisibility = () => tracked.forEach(sync);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      tracked.forEach(node => node.removeAttribute('data-motion-offscreen'));
    };
  }, [rootRef, isStatic]);
}
