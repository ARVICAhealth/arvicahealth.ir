/**
 * Keep browser-responsive image sizing and HTML preload selection identical.
 * The original, high-resolution artwork remains the largest candidate.
 */
export const PRODUCT_HERO_IMAGE_SIZES = '(min-width: 7680px) and (min-height: 2160px) 1460px, (min-width: 5120px) and (min-height: 1800px) 1278px, (min-width: 3840px) and (min-height: 1400px) 1095px, (min-width: 3200px) and (min-height: 1200px) 949px, (min-width: 2560px) and (min-height: 900px) 840px, (max-width: 1023px) min(92vw, 720px), (max-width: 1399px) min(56vw, 660px), 730px';
export const ABOUT_HERO_IMAGE_SIZES = '(min-width: 7680px) and (min-height: 2160px) 1160px, (min-width: 5120px) and (min-height: 1800px) 1015px, (min-width: 3840px) and (min-height: 1400px) 870px, (min-width: 3200px) and (min-height: 1200px) 754px, (min-width: 2560px) and (min-height: 900px) 667px, (max-height: 480px) and (orientation: landscape) and (max-width: 559px) 56vh, (max-height: 480px) and (orientation: landscape) and (max-width: 1023px) 74vh, (max-width: 604px) 86vw, (max-width: 1023px) 520px, (max-width: 1279px) 46vw, 560px';

export function solutionIslandSizes(desktopWidth: number, base: string) {
  return [
    `(min-width: 7680px) and (min-height: 2160px) ${Math.ceil(desktopWidth * 2)}px`,
    `(min-width: 5120px) and (min-height: 1800px) ${Math.ceil(desktopWidth * 1.75)}px`,
    `(min-width: 3840px) and (min-height: 1400px) ${Math.ceil(desktopWidth * 1.5)}px`,
    `(min-width: 3200px) and (min-height: 1200px) ${Math.ceil(desktopWidth * 1.3)}px`,
    `(min-width: 2560px) and (min-height: 900px) ${Math.ceil(desktopWidth * 1.15)}px`,
    base,
  ].join(', ');
}

export function solutionMapImageSizes(slotWidth: number) {
  const desktopWidth = Math.ceil(760 * slotWidth / 100);
  return solutionIslandSizes(desktopWidth,
    `(max-width: 1023px) min(${slotWidth}vw, ${Math.ceil(680 * slotWidth / 100)}px), ${desktopWidth}px`,
  );
}
export const SOLUTIONS_LAB_HERO_IMAGE_SIZES = solutionMapImageSizes(36);
