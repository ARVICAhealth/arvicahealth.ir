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
