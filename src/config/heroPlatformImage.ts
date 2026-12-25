// Shared by the Home artboard and route-specific HTML preload. These sizes
// mirror the actual, transformed 604px platform, not the unscaled DOM box.
export const HERO_PLATFORM_IMAGE_SIZES =
  '(max-width: 643px) calc(73.65854vw - 17.67805px), (max-width: 1279px) 457px, max(min(36.1244vw, 64.18703vh), min(36.1244vw, 483.2px))';

/** Shared responsive slot sizing for the individual preloaded character layers. */
export function heroLayerImageSizes(width: number) {
  const n = (v: number) => Number(v.toFixed(5));
  return `(max-width: 643px) calc(${n(width / 820 * 100)}vw - ${n(width / 820 * 24)}px), (max-width: 1279px) ${Math.ceil(width / 820 * 620)}px, max(min(${n(width / 1672 * 100)}vw, ${n(width / 941 * 100)}vh), min(${n(width / 1672 * 100)}vw, ${n(width * .8)}px))`;
}
