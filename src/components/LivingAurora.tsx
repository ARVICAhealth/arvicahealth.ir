import { useEffect, useRef, type CSSProperties } from 'react';
import {
  AURORA_CONSTELLATIONS,
  AURORA_NODES,
  AURORA_SPECIMENS,
  AURORA_VOLUMES,
  canAnimateAurora,
} from '../config/auroraConfig';
import './LivingAurora.css';

interface LivingAuroraProps {
  isStatic: boolean;
}

function positionStyle({ x, y, period, delay }: {
  x: number; y: number; period: number; delay: number;
}): CSSProperties {
  return {
    '--aurora-x': x,
    '--aurora-y': y,
    '--period': `${period}s`,
    '--delay': `${delay}s`,
  } as CSSProperties;
}

/** One decorative background layer behind every route, including the footer.
 *  Transforms and opacity do the motion; no per-frame JavaScript or video. */
export function LivingAurora({ isStatic }: LivingAuroraProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    if (!layer) return;
    const canObserve = typeof IntersectionObserver !== 'undefined';
    const reduced = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    const syncMotion = () => {
      layer.dataset.motion = canAnimateAurora(
        isStatic, reduced?.matches ?? false, document.visibilityState === 'visible', canObserve,
      ) ? 'running' : 'paused';
    };
    syncMotion();
    if (isStatic || !canObserve) return;

    // Pause individual decorative elements outside the viewport. They remain
    // painted at their current position, so scrolling never hides artwork.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        (entry.target as HTMLElement | SVGElement).dataset.auroraVisible =
          entry.isIntersecting ? 'true' : 'false';
      }
    }, { rootMargin: '120px 0px', threshold: 0 });
    const children = [...layer.querySelectorAll<HTMLElement | SVGElement>('[data-aurora-part]')];
    // Background colors stay painted while a touch device scrolls. Pausing
    // only the large gradients avoids simultaneous scroll/backdrop repaint;
    // the ambient motion resumes when input settles.
    const coarse = typeof window.matchMedia === 'function' ? window.matchMedia('(pointer: coarse)') : null;
    let idleTimer: number | undefined;
    const clearScrolling = () => {
      layer.removeAttribute('data-scrolling');
      idleTimer = undefined;
    };
    const onScroll = () => {
      if (!coarse?.matches) return;
      if (!layer.hasAttribute('data-scrolling')) layer.setAttribute('data-scrolling', '');
      if (idleTimer !== undefined) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(clearScrolling, 160);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    children.forEach((element) => observer.observe(element));
    reduced?.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncMotion);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (idleTimer !== undefined) window.clearTimeout(idleTimer);
      clearScrolling();
      reduced?.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncMotion);
      layer.dataset.motion = 'paused';
      children.forEach((element) => { element.dataset.auroraVisible = 'false'; });
    };
  }, [isStatic]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-motion="paused"
      data-testid="living-aurora"
      className="living-aurora pointer-events-none absolute inset-0 -z-10 select-none overflow-hidden"
    >
      {AURORA_VOLUMES.map((volume) => (
        <span
          key={`volume-${volume.x}-${volume.y}`}
          className={`aurora-volume${volume.small ? ' is-small' : ''}`}
          data-aurora-part="volume"
          data-aurora-visible="false"
          data-tone={volume.tone}
          style={positionStyle(volume)}
        />
      ))}
      {AURORA_CONSTELLATIONS.map((constellation) => (
        <svg
          key={`constellation-${constellation.x}-${constellation.y}`}
          viewBox="0 0 240 160"
          focusable="false"
          className="aurora-constellation"
          data-aurora-part="constellation"
          data-aurora-visible="false"
          style={positionStyle(constellation)}
        >
          <path d="M25 92L68 62 112 83 152 51 203 71 M68 62L61 24 M112 83L106 128 M152 51L174 19 M203 71L226 45" />
          {AURORA_NODES.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
        </svg>
      ))}
      {AURORA_SPECIMENS.map((specimen) => (
        <span
          key={`specimen-${specimen.x}-${specimen.y}`}
          className="aurora-specimen"
          data-aurora-part="specimen"
          data-aurora-visible="false"
          style={positionStyle(specimen)}
        />
      ))}
    </div>
  );
}
