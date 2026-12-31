/** Keep the existing HTML loader until the first styled route commits.
 * Decorative artwork and fonts must never delay usable content on a slow
 * connection: they continue loading progressively in their reserved layout.
 */
import { scheduleWebAnalytics } from './webAnalytics';
import { schedulePostHogAnalytics } from './posthogAnalytics';

export const FIRST_VIEWPORT_FADE_MS = 150;
export const FIRST_VIEWPORT_FADE_DEADLINE_MS = 250;

let starting = false;
export function finishFirstViewport(): boolean {
  const loader = document.getElementById('arvica-boot-loader');
  const root = document.getElementById('root');
  if (!loader || !root) return false;
  if (starting) return true;
  starting = true;
  // The committed route is immediately usable. The short outgoing fade is
  // purely decorative and cannot intercept pointer input or trap focus.
  root.inert = false;
  loader.removeAttribute('data-recovery-pending');
  loader.style.pointerEvents = 'none';
  loader.setAttribute('aria-busy', 'false');
  loader.setAttribute('aria-hidden', 'true');
  let revealed = false;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    loader.remove();
    starting = false;
    scheduleWebAnalytics();
    schedulePostHogAnalytics();
  };
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-static-preview')) {
    reveal();
    return true;
  }
  const fade = loader.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: FIRST_VIEWPORT_FADE_MS, easing: 'ease-out', fill: 'forwards' });
  if (!fade) { reveal(); return true; }
  const timer = setTimeout(reveal, FIRST_VIEWPORT_FADE_DEADLINE_MS);
  void fade.finished.catch(() => {}).then(() => { clearTimeout(timer); reveal(); });
  return true;
}
