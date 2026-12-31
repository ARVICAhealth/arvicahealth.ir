/** Share an in-flight import between explicit prefetch and React.lazy. Failed
 * speculative loads are not cached, so a later explicit navigation can retry. */
export function cachedChunk<T>(load: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined;
  return () => {
    if (!pending) {
      pending = load().catch(error => {
        pending = undefined;
        throw error;
      });
    }
    return pending;
  };
}

type NetworkHint = { saveData?: boolean; effectiveType?: string };
export function allowsIntentPrefetch(connection?: NetworkHint): boolean {
  return !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '');
}

export function networkAllowsIntentPrefetch() {
  if (typeof navigator === 'undefined') return false;
  const connection = (navigator as Navigator & { connection?: NetworkHint }).connection;
  return allowsIntentPrefetch(connection);
}

// A stalled fetch gets a retry action, without automatic reloads or forced navigation.
export const LOADING_TIMEOUT_MS = 18_000;

// The canonical origin bypasses the unreliable www transport on explicit
// recovery. No automatic reload or navigation; preserve the route and options.
export function retryPageUrl(href: string, timestamp: number = Date.now()): string {
  const url = new URL(href);
  if (url.origin === 'https://www.arvicahealth.ir') url.hostname = 'arvicahealth.ir';
  url.searchParams.set('arvica-retry', String(timestamp));
  return url.href;
}