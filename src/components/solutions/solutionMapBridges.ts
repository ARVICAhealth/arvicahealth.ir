import type { IndustryId } from '../../config/solutionsConfig';

export interface SolutionMapBridge {
  id: string;
  path: string;
  centers: readonly [IndustryId, IndustryId];
}

/** Connections in the existing hero artwork, mapped to their actual endpoints. */
export const SOLUTION_MAP_BRIDGES: readonly SolutionMapBridge[] = [
  { id: 'lab-hospital', path: 'M 250 250 Q 470 300 700 220', centers: ['diagnostic-labs', 'hospitals'] },
  { id: 'lab-clinic', path: 'M 200 320 Q 170 450 230 560', centers: ['diagnostic-labs', 'clinics'] },
  { id: 'hospital-network', path: 'M 730 300 Q 790 420 740 560', centers: ['hospitals', 'lab-networks'] },
  { id: 'clinic-network', path: 'M 330 620 Q 500 680 640 610', centers: ['clinics', 'lab-networks'] },
  { id: 'hospital-clinic', path: 'M 660 250 Q 470 420 300 560', centers: ['hospitals', 'clinics'] },
];

export function isSolutionBridgeActive(bridge: SolutionMapBridge, center: IndustryId) {
  return bridge.centers.includes(center);
}
