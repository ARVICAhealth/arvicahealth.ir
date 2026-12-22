// Cover the furthest viewport corner without an oversized fixed 150vmax radius.
// The extra two pixels of radius avoid antialiasing seams at the corners.
export function getMenuRevealGeometry(
  trigger: { left: number; top: number; width: number; height: number },
  viewportWidth: number,
  viewportHeight: number,
) {
  const x = trigger.left + trigger.width / 2;
  const y = trigger.top + trigger.height / 2;
  const radius = Math.hypot(
    Math.max(Math.abs(x), Math.abs(viewportWidth - x)),
    Math.max(Math.abs(y), Math.abs(viewportHeight - y)),
  );
  return { x, y, diameter: 2 * Math.ceil(radius + 2) };
}
