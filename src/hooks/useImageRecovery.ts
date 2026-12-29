import { useLayoutEffect, type RefObject } from 'react';

const RETRY_PARAM = 'arvica-retry';

/** Re-request only a same-origin static artwork URL, once. Keep all responsive
 * candidates instead of replacing them with a single oversized image. */
export function retryAssetUrl(input: string, origin: string): string | null {
  try {
    const url = new URL(input, origin);
    if (url.origin !== origin || !/^\/assets\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|svg)$/i.test(url.pathname) ||
        url.searchParams.has(RETRY_PARAM)) return null;
    url.searchParams.set(RETRY_PARAM, '1');
    return url.href;
  } catch { return null; }
}

export function retryAssetSrcSet(srcset: string, origin: string): string | null {
  if (!srcset.trim()) return '';
  const candidates = srcset.split(',').map(candidate => {
    const [source, ...descriptor] = candidate.trim().split(/\s+/);
    const retry = retryAssetUrl(source, origin);
    return retry ? [retry, ...descriptor].join(' ') : null;
  });
  return candidates.every(candidate => candidate !== null) ? candidates.join(', ') : null;
}

export function retryArtworkImage(img: HTMLImageElement): boolean {
  const origin = window.location.origin;
  const src = retryAssetUrl(img.getAttribute('src') || '', origin);
  const srcset = retryAssetSrcSet(img.getAttribute('srcset') || '', origin);
  if (!src || srcset === null) return false;
  if (srcset) img.srcset = srcset;
  img.src = src;
  return true;
}

/** Covers ordinary lazy artwork whose first request fails on a weak link.
 * Explicit image-error handlers can use retryArtworkImage directly. */
export function useImageRecovery(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const pending = new Map<HTMLImageElement, {src: string | null; srcset: string | null; timer?: number}>();
    const attempt = (image: HTMLImageElement) => {
      const previous = pending.get(image);
      pending.delete(image);
      if (!previous || !image.isConnected || !root.contains(image) || image.naturalWidth > 0 ||
          image.getAttribute('src') !== previous.src || image.getAttribute('srcset') !== previous.srcset) return;
      retryArtworkImage(image);
    };
    const queueRetry = (image: HTMLImageElement) => {
      if (pending.has(image) || !retryAssetUrl(image.getAttribute('src') || '', window.location.origin)) return;
      const entry = { src: image.getAttribute('src'), srcset: image.getAttribute('srcset'), timer: undefined as number | undefined };
      pending.set(image, entry);
      if (navigator.onLine) entry.timer = window.setTimeout(() => attempt(image), 750);
    };
    const onOnline = () => {
      for (const [image, entry] of pending) {
        if (entry.timer === undefined) entry.timer = window.setTimeout(() => attempt(image), 250);
      }
    };
    const onError = (event: Event) => {
      if (event.target instanceof HTMLImageElement) queueRetry(event.target);
    };
    root.addEventListener('error', onError, true);
    // A failed preload can finish before React installs the capture listener.
    root.querySelectorAll('img').forEach(image => {
      if (image.complete && !image.naturalWidth && image.currentSrc) queueRetry(image);
    });
    window.addEventListener('online', onOnline);
    return () => {
      root.removeEventListener('error', onError, true);
      window.removeEventListener('online', onOnline);
      pending.forEach(entry => { if (entry.timer !== undefined) window.clearTimeout(entry.timer); });
      pending.clear();
    };
  }, [rootRef]);
}
