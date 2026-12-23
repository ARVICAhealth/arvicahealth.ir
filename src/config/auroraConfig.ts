export type AuroraTone = 'lavender' | 'ice' | 'violet' | 'rose';

interface AuroraPlacement {
  x: number;
  y: number;
  period: number;
  delay: number;
}

export interface AuroraVolume extends AuroraPlacement {
  tone: AuroraTone;
  small?: boolean;
}

/** Locations are relative to the entire page, not individual sections.
 *  This makes the same uninterrupted field work for short and long routes. */
export const AURORA_VOLUMES: readonly AuroraVolume[] = [
  { x: 12, y: 5, tone: 'lavender', period: 15, delay: -3 },
  { x: 86, y: 10, tone: 'ice', period: 18, delay: -10 },
  { x: 64, y: 23, tone: 'violet', period: 19, delay: -8, small: true },
  { x: 5, y: 31, tone: 'ice', period: 20, delay: -1 },
  { x: 91, y: 41, tone: 'lavender', period: 16, delay: -7 },
  { x: 21, y: 56, tone: 'rose', period: 20, delay: -12, small: true },
  { x: 74, y: 61, tone: 'ice', period: 18, delay: -5 },
  { x: 3, y: 76, tone: 'violet', period: 17, delay: -8 },
  { x: 95, y: 83, tone: 'lavender', period: 20, delay: -9 },
  { x: 66, y: 99, tone: 'ice', period: 21, delay: -13, small: true },
  { x: 9, y: 96, tone: 'rose', period: 17, delay: -4, small: true },
];

export const AURORA_CONSTELLATIONS: readonly AuroraPlacement[] = [
  { x: 6, y: 7, period: 13, delay: -4 },
  { x: 94, y: 20, period: 13, delay: -7 },
  { x: 7, y: 44, period: 13, delay: -2 },
  { x: 95, y: 70, period: 13, delay: -9 },
  { x: 13, y: 90, period: 13, delay: -6 },
];

export const AURORA_SPECIMENS: readonly AuroraPlacement[] = [
  { x: 89, y: 4, period: 10, delay: 0 },
  { x: 5, y: 15, period: 11, delay: -5 },
  { x: 96, y: 26, period: 12, delay: -6 },
  { x: 8, y: 37, period: 13, delay: -3 },
  { x: 88, y: 53, period: 10, delay: -7 },
  { x: 8, y: 64, period: 11, delay: -4 },
  { x: 92, y: 79, period: 12, delay: -8 },
  { x: 20, y: 94, period: 13, delay: -3 },
];

export const AURORA_NODES = [
  [25, 92, 3], [68, 62, 4], [112, 83, 4.5], [152, 51, 3.8],
  [203, 71, 3.3], [61, 24, 2], [106, 128, 2.4], [174, 19, 2.4], [226, 45, 2],
] as const;

/** A browser without an intersection observer gets the same static visual.
 *  Never run ambient motion in a hidden tab or reduced/static mode. */
export function canAnimateAurora(
  isStatic: boolean,
  reducedMotion: boolean,
  documentVisible: boolean,
  canObserve: boolean,
): boolean {
  return !isStatic && !reducedMotion && documentVisible && canObserve;
}
