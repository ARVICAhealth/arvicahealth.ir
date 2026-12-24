/** Small routing/preview identifiers only. Page copy and artwork remain in the
 * lazy page modules so parsing a URL never pulls an entire page into the shell. */
export const FAQ_IDS = [
  'what-is-arvica', 'ai-workflow', 'pricing', 'demo-request',
  'lab-product', 'ai-agents', 'demo-meeting',
] as const;
export type FaqItemId = typeof FAQ_IDS[number];
export const FAQ_DEFAULT_ACTIVE_ID: FaqItemId | null = null;

export function resolveFaqParam(faqParam: string | null): FaqItemId | null {
  return FAQ_IDS.find(id => id === faqParam) ?? FAQ_DEFAULT_ACTIVE_ID;
}

export const PRODUCT_ROUTE_HASHES = {
  'arvica-lab': '#product-platform',
  'ai-agents': '#product-assistants',
} as const;
export type EcosystemProductId = keyof typeof PRODUCT_ROUTE_HASHES;
export function resolveProductByHash(hash: string): EcosystemProductId | null {
  if (hash === PRODUCT_ROUTE_HASHES['arvica-lab'] || hash === '#products/arvica-lab') return 'arvica-lab';
  if (hash === PRODUCT_ROUTE_HASHES['ai-agents'] || hash === '#products/ai-agents') return 'ai-agents';
  return null;
}

export function getProductPath(id: EcosystemProductId): string {
  return `/products/${PRODUCT_ROUTE_HASHES[id]}`;
}

/** Existing shared modal URLs remain useful, but now point to page sections. */
export function legacyProductLocation(pathname: string, search: string, hash: string): string | null {
  if (!['/', '/index.html', '/products', '/products/'].includes(pathname) || !hash.startsWith('#products/')) return null;
  const id = resolveProductByHash(hash);
  return id ? `/products/${search}${PRODUCT_ROUTE_HASHES[id]}` : null;
}

export const SOLUTIONS_DEFAULT_SPLIT_PCT = 42;
export function clampSliderPercent(value: number): number {
  if (!Number.isFinite(value)) return SOLUTIONS_DEFAULT_SPLIT_PCT;
  return Math.max(0, Math.min(100, Math.round(value * 100) / 100));
}
