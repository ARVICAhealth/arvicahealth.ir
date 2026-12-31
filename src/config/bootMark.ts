import arvicaMark from '../assets/brand/arvica-mark-256.webp';

// Capture the inline loader artwork while the HTML shell exists. The exact
// same logo also renders in the navbar and product preview, so downloading a
// second copy of the WebP after boot is unnecessary.
const loader = typeof document === 'undefined' ? null : document.getElementById('arvica-boot-loader');
const image = loader?.querySelector<HTMLImageElement>('.arvica-loader-mark');
export const bootLogo = image?.src ?? null;
export const bootWebp = loader?.querySelector<HTMLSourceElement>('picture source')?.srcset ?? null;
export const brandMark = image?.currentSrc || bootWebp || bootLogo || arvicaMark;
export const fallbackBrandMark = arvicaMark;
