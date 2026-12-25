/**
 * Keep the existing HTML loader in front of the first committed route.
 * Never wait for lazy/below-viewport images, network idle, or an arbitrary
 * minimum splash duration. A stalled/failed asset cannot hide usable content.
 */
import { scheduleWebAnalytics } from './webAnalytics';
import { schedulePostHogAnalytics } from './posthogAnalytics';

export const FIRST_VIEWPORT_TIMEOUT_MS = 3000;
export function intersectsViewport(rect: Pick<DOMRect, 'left'|'right'|'top'|'bottom'|'width'|'height'>, width: number, height: number) {
  return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.bottom > 0 &&
    rect.left < width && rect.top < height;
}

export async function settleBeforeDeadline(tasks: Promise<unknown>[], ms = FIRST_VIEWPORT_TIMEOUT_MS) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      Promise.allSettled(tasks),
      new Promise<void>(resolve => { timer = setTimeout(resolve, ms); }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

function decodeVisibleImage(image: HTMLImageElement) {
  if (typeof image.decode === 'function') return image.decode();
  if (image.complete) return Promise.resolve();
  return new Promise<void>(resolve => {
    function done() {
      image.removeEventListener('load', done);
      image.removeEventListener('error', done);
      resolve();
    }
    image.addEventListener('load', done, { once: true });
    image.addEventListener('error', done, { once: true });
    if (image.complete) done();
  });
}

let starting = false;
export function finishFirstViewport(): boolean {
  const loader = document.getElementById('arvica-boot-loader');
  const root = document.getElementById('root');
  if (!loader || !root) return false;
  if (starting) return true;
  starting = true;
  // The route committed successfully; leave its real DOM in layout (not
  // display:none) so responsive image selection and font discovery proceed.
  // Capture after layout; decoding can run while the overlay is visible.
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const images = [...root.querySelectorAll<HTMLImageElement>('img')].filter(image =>
    image.loading !== 'lazy' && intersectsViewport(image.getBoundingClientRect(), width, height));
  const pending: Promise<unknown>[] = images.map(image => decodeVisibleImage(image));
  if (document.fonts) pending.push(document.fonts.ready);
  void settleBeforeDeadline(pending).then(() => {
    const reveal = () => {
      loader.remove();
      root.inert = false;
      starting = false;
      scheduleWebAnalytics();
      schedulePostHogAnalytics();
    };
    // Give decoded pixels a rendering opportunity without introducing a
    // minimum wait. Reduced-motion users get the same readiness, no fade.
    if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-static-preview')) {
      reveal();
      return;
    }
    const fade = loader.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease-out', fill: 'forwards' });
    if (!fade) { reveal(); return; }
    const timer = setTimeout(reveal, 250);
    void fade.finished.catch(() => {}).then(() => { clearTimeout(timer); reveal(); });
  });
  return true;
}
