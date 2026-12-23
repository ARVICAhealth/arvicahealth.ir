import { useEffect, useRef } from 'react';
import './EnergySectionDivider.css';

interface EnergySectionDividerProps {
  spacing?: 'home' | 'section' | 'footer';
  isStatic?: boolean;
}

/** Decorative, transparent section separator with a single CSS light pulse.
 *  Existing section spacing is retained on the home route. */
export function EnergySectionDivider({
  spacing = 'section',
  isStatic = false,
}: EnergySectionDividerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || isStatic || typeof IntersectionObserver === 'undefined') return;

    const reduced = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    let visible = false;
    const sync = () => {
      element.dataset.motion = visible && !reduced?.matches && document.visibilityState === 'visible'
        ? 'running' : 'paused';
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { rootMargin: '100px 0px', threshold: 0 });
    observer.observe(element);
    sync();
    reduced?.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);

    return () => {
      observer.disconnect();
      reduced?.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      element.dataset.motion = 'paused';
    };
  }, [isStatic]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`energy-section-divider energy-section-divider--${spacing}`}
      data-motion="paused"
      data-testid="energy-section-divider"
    >
      <div className="energy-track">
        <span className="energy-flow">
          <span className="energy-pulse" />
        </span>
      </div>
    </div>
  );
}
