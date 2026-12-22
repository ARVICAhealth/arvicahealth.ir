import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import orbTexture from '../assets/products/lab-orbit/thinking-orb-900.webp';
import './ProductsThinkingOrb.css';

interface ProductsThinkingOrbProps {
  isStatic: boolean;
  children: ReactNode;
}

/** The original hero remains the responsive base. Only its central glass
 * sphere gets the masked animation; orbit rings and mascots stay in front. */
export function ProductsThinkingOrb({ isStatic, children }: ProductsThinkingOrbProps) {
  const artworkRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const id = `thinking-orb-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const ref = (name: string) => `url(#${id}-${name})`;

  useEffect(() => {
    const element = artworkRef.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReducedMotion(query.matches);
    const syncVisibility = () => setPageVisible(!document.hidden);
    syncMotion();
    syncVisibility();
    query.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      query.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  const isRunning = !isStatic && !reducedMotion && pageVisible && isInView;

  return (
    <div
      ref={artworkRef}
      className="prod-thinking-orb"
      data-testid="products-thinking-orb"
      data-motion={isRunning ? 'running' : 'paused'}
    >
      {children}
      <svg
        className="prod-thinking-orb__overlay"
        viewBox="0 0 1676 979"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id={`${id}-edge`}>
            <stop offset="0%" stopColor="white" />
            <stop offset="87%" stopColor="white" />
            <stop offset="98%" stopColor="white" stopOpacity=".65" />
            <stop offset="100%" stopColor="black" />
          </radialGradient>
          <clipPath id={`${id}-inside`}>
            <circle cx="860" cy="489" r="386" />
          </clipPath>
          <filter id={`${id}-soft-cut`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          {/* Fixed artboard coordinates match orbit-hero's 1676 × 979 reference.
              Black cutouts retain the original foreground mascot, node and orbit lines. */}
          <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="470" y="99" width="780" height="780">
            <circle cx="860" cy="489" r="386" fill={ref('edge')} />
            <g fill="black" stroke="black" filter={ref('soft-cut')}>
              <path d="M484 522 C525 499 571 516 594 546 C621 570 623 604 611 641 C606 679 577 715 530 724 C487 729 450 704 431 680 C405 647 402 617 411 584 C422 549 452 531 484 522Z" strokeWidth="7" />
              <circle cx="1217" cy="623" r="56" strokeWidth="4" />
              <path d="M590 683 C785 695 1050 627 1249 529" strokeWidth="17" fill="none" />
              <path d="M476 749 C698 767 1000 705 1244 604" strokeWidth="25" fill="none" />
              <path d="M588 710 C804 807 1069 840 1250 841" strokeWidth="16" fill="none" />
            </g>
          </mask>
          <radialGradient id={`${id}-blue`}>
            <stop stopColor="#31a5ff" stopOpacity=".96" />
            <stop offset="70%" stopColor="#478aff" stopOpacity=".48" />
            <stop offset="100%" stopColor="#478aff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-rose`}>
            <stop stopColor="#ff79c7" stopOpacity=".9" />
            <stop offset="70%" stopColor="#e568ff" stopOpacity=".45" />
            <stop offset="100%" stopColor="#e568ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-aqua`}>
            <stop stopColor="#52f3dc" stopOpacity=".88" />
            <stop offset="65%" stopColor="#7be2ef" stopOpacity=".34" />
            <stop offset="100%" stopColor="#7be2ef" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${id}-shine`} cx="30%" cy="21%" r="60%">
            <stop stopColor="#fff" stopOpacity=".7" />
            <stop offset="30%" stopColor="#fff" stopOpacity=".22" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g mask={ref('mask')} clipPath={ref('inside')}>
          <g className="prod-thinking-orb__current prod-thinking-orb__animated">
            <image href={orbTexture} x="380" y="9" width="960" height="960" />
            {/* Identical texture, fixed hue treatments and opacity crossfades,
                rather than animating a large filter on every frame. */}
            <image className="prod-thinking-orb__warm prod-thinking-orb__animated" href={orbTexture} x="380" y="9" width="960" height="960" />
            <image className="prod-thinking-orb__cool prod-thinking-orb__animated" href={orbTexture} x="380" y="9" width="960" height="960" />
          </g>
          <g className="prod-thinking-orb__lights">
            <ellipse className="prod-thinking-orb__blue prod-thinking-orb__animated" cx="650" cy="420" rx="330" ry="255" fill={ref('blue')} />
            <ellipse className="prod-thinking-orb__rose prod-thinking-orb__animated" cx="1065" cy="570" rx="320" ry="270" fill={ref('rose')} />
            <ellipse className="prod-thinking-orb__aqua prod-thinking-orb__animated" cx="890" cy="313" rx="310" ry="210" fill={ref('aqua')} />
          </g>
          <circle className="prod-thinking-orb__shine prod-thinking-orb__animated" cx="860" cy="489" r="386" fill={ref('shine')} />
        </g>
      </svg>
    </div>
  );
}
