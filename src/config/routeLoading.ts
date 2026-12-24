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
  return !connection?.saveData && !['slow-2g', '2g'].includes(connection?.effectiveType ?? '');
}

export function networkAllowsIntentPrefetch() {
  if (typeof navigator === 'undefined') return false;
  const connection = (navigator as Navigator & { connection?: NetworkHint }).connection;
  return allowsIntentPrefetch(connection);
}

// A stalled fetch gets a recovery action, while slow successful requests can
// continue without automatic reloads or forced navigation.
export const LOADING_TIMEOUT_MS = 18_000;
export function getAlternateSiteUrl(location: Pick<Location, 'hostname' | 'pathname' | 'search' | 'hash'>) {
  const other = location.hostname === 'arvicahealth.ir' ? 'www.arvicahealth.ir'
    : location.hostname === 'www.arvicahealth.ir' ? 'arvicahealth.ir' : null;
  return other ? `https://${other}${location.pathname}${location.search}${location.hash}` : null;
}
