import { REFERENCE_HEIGHT, REFERENCE_WIDTH } from './heroConfig';
import { RESPONSIVE_LAYOUT_BREAKPOINTS } from './layout';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PercentStyle {
  left: string;
  top: string;
  width: string;
  height: string;
}

/**
 * Converts a pixel rectangle in the 1672x941 reference artboard into
 * exact percentage coordinates relative to the container (or sub-container).
 */
export function rectToPercent(
  rect: Rect,
  containerWidth = REFERENCE_WIDTH,
  containerHeight = REFERENCE_HEIGHT
): PercentStyle {
  return {
    left: `${((rect.x / containerWidth) * 100).toFixed(4)}%`,
    top: `${((rect.y / containerHeight) * 100).toFixed(4)}%`,
    width: `${((rect.width / containerWidth) * 100).toFixed(4)}%`,
    height: `${((rect.height / containerHeight) * 100).toFixed(4)}%`,
  };
}

/**
 * Computes normalized cursor offset clamped to [-1, 1] for parallax layers.
 */
export function normalizeParallaxCursor(
  clientX: number,
  clientY: number,
  bounds: { left: number; top: number; width: number; height: number }
): { nx: number; ny: number } {
  if (bounds.width <= 0 || bounds.height <= 0) {
    return { nx: 0, ny: 0 };
  }
  const rawX = ((clientX - bounds.left) / bounds.width) * 2 - 1;
  const rawY = ((clientY - bounds.top) / bounds.height) * 2 - 1;
  return {
    nx: Math.max(-1, Math.min(1, rawX)),
    ny: Math.max(-1, Math.min(1, rawY)),
  };
}

/**
 * Computes scaled artboard dimensions so the desktop hero fills the viewport
 * cleanly while preserving exact aspect proportions at 1672x941.
 */
export function computeArtboardScale(
  viewportWidth: number,
  viewportHeight: number
): { scale: number; mode: 'desktop' | 'tablet' | 'mobile' } {
  if (viewportWidth < RESPONSIVE_LAYOUT_BREAKPOINTS.tablet) {
    return { scale: 1, mode: 'mobile' };
  }
  if (viewportWidth < RESPONSIVE_LAYOUT_BREAKPOINTS.desktop) {
    return { scale: 1, mode: 'tablet' };
  }
  const scaleX = viewportWidth / REFERENCE_WIDTH;
  const scaleY = viewportHeight / REFERENCE_HEIGHT;
  // In a short landscape/windowed desktop, allow normal vertical scrolling
  // instead of shrinking every label and control to the available height.
  return {
    scale: Math.max(Math.min(scaleX, scaleY), Math.min(scaleX, 0.8)),
    mode: 'desktop',
  };
}
