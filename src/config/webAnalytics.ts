import { resolveSitePage } from './sitePages';

// These are public RUM site identifiers, not Cloudflare API credentials.
// Manual sites are distinct by hostname; Cloudflare's automatic injection is off.
export const CLOUDFLARE_BEACON = 'https://static.cloudflareinsights.com/beacon.min.js';
const SITE_TOKENS: Readonly<Record<string, string>> = Object.freeze({
  'arvicahealth.ir': '4c3d38d80a0c4a64b8607062d034cc4a',
  'www.arvicahealth.ir': '01c6067632ab4f9387589805834abd44',
});
const BEACON_ID = 'arvica-cloudflare-web-analytics';

type PrivacySignals = { doNotTrack?: string | null; globalPrivacyControl?: boolean };
export function analyticsToken(location: Pick<Location, 'protocol' | 'hostname' | 'pathname'>, privacy: PrivacySignals): string | null {
  if (location.protocol !== 'https:' || privacy.doNotTrack === '1' || privacy.doNotTrack === 'yes' || privacy.globalPrivacyControl === true) return null;
  if (resolveSitePage(location.pathname) === 'notfound') return null;
  return Object.hasOwn(SITE_TOKENS, location.hostname) ? SITE_TOKENS[location.hostname] : null;
}

/** Load one official, cookie-free RUM beacon, with no custom event or form payload. */
export function installWebAnalytics(doc: Document, location: Pick<Location, 'protocol' | 'hostname' | 'pathname'>, privacy: PrivacySignals): boolean {
  const token = analyticsToken(location, privacy);
  if (!token || doc.getElementById(BEACON_ID) || doc.querySelector(`script[src^="${CLOUDFLARE_BEACON}"]`)) return false;
  const beacon = doc.createElement('script');
  beacon.id = BEACON_ID;
  beacon.type = 'module';
  beacon.async = true;
  beacon.src = CLOUDFLARE_BEACON;
  // The official beacon recognizes client-side SPA route changes automatically.
  beacon.dataset.cfBeacon = JSON.stringify({ token });
  beacon.fetchPriority = 'low';
  doc.head.append(beacon);
  return true;
}

let scheduled = false;
/** Independent of boot and route rendering; analytics failures cannot block the UI. */
export function scheduleWebAnalytics() {
  if (scheduled || typeof window === 'undefined' || document.documentElement.hasAttribute('data-static-preview')) return;
  const nav = navigator as Navigator & PrivacySignals;
  if (!analyticsToken(window.location, nav)) return;
  scheduled = true;
  const start = () => {
    if (document.hidden) {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); }, { once: true });
      return;
    }
    const install = () => { try { installWebAnalytics(document, window.location, nav); } catch { /* unavailable analytics never affects navigation */ } };
    if ('requestIdleCallback' in window) window.requestIdleCallback(install, { timeout: 1500 });
    else globalThis.setTimeout(install, 0);
  };
  start();
}
