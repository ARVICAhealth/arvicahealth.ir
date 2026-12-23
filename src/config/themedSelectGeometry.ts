export interface SelectViewport {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SelectTriggerBounds {
  left: number;
  top: number;
  bottom: number;
  width: number;
}

export interface MenuPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  opensAbove: boolean;
}

const edge = 12;
const gap = 8;

/** Keep portalled menus within the visible viewport, including the smaller
 * visual viewport used by mobile keyboards/zoom. Reserve the trigger gap. */
export function getThemedSelectPosition(
  bounds: SelectTriggerBounds,
  viewport: SelectViewport,
  optionCount: number,
  rowScale = 1,
): MenuPosition {
  const paddingX = Math.min(edge, viewport.width / 4);
  const paddingY = Math.min(edge, viewport.height / 4);
  const visibleTop = viewport.top + paddingY;
  const visibleBottom = viewport.top + viewport.height - paddingY;
  const spaceBelow = Math.max(0, visibleBottom - bounds.bottom - gap);
  const spaceAbove = Math.max(0, bounds.top - gap - visibleTop);
  const scale = Number.isFinite(rowScale) ? Math.max(1, Math.min(2, rowScale)) : 1;
  const desiredHeight = Math.min(Math.max(optionCount, 1) * 48 + 14, 280) * scale;
  const opensAbove = spaceBelow < desiredHeight && spaceAbove > spaceBelow;
  const availableSpace = opensAbove ? spaceAbove : spaceBelow;
  // In an exceptionally short visual viewport, allow overlapping the trigger
  // rather than rendering an inaccessible, clipped or impossibly short menu.
  const availableHeight = Math.max(1, visibleBottom - visibleTop);
  const maxHeight = Math.min(desiredHeight, availableHeight, Math.max(Math.min(84 * scale, availableHeight), availableSpace));
  const width = Math.min(bounds.width, Math.max(1, viewport.width - paddingX * 2));
  const left = Math.max(viewport.left + paddingX, Math.min(bounds.left, viewport.left + viewport.width - paddingX - width));
  const proposedTop = opensAbove ? bounds.top - gap - maxHeight : bounds.bottom + gap;
  const top = Math.max(visibleTop, Math.min(proposedTop, visibleBottom - maxHeight));
  return { top, left, width, maxHeight, opensAbove };
}
