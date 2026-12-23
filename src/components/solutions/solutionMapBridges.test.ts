import test from 'node:test';
import assert from 'node:assert/strict';
import { isSolutionBridgeActive, SOLUTION_MAP_BRIDGES } from './solutionMapBridges';

test('the selected center illuminates only the bridges that touch it', () => {
  const connected = (center: Parameters<typeof isSolutionBridgeActive>[1]) =>
    SOLUTION_MAP_BRIDGES.filter(bridge => isSolutionBridgeActive(bridge, center)).map(bridge => bridge.id);

  assert.deepEqual(connected('diagnostic-labs'), ['lab-hospital', 'lab-clinic']);
  assert.deepEqual(connected('hospitals'), ['lab-hospital', 'hospital-network', 'hospital-clinic']);
  assert.deepEqual(connected('clinics'), ['lab-clinic', 'clinic-network', 'hospital-clinic']);
  assert.deepEqual(connected('lab-networks'), ['hospital-network', 'clinic-network']);
  assert.equal(new Set(SOLUTION_MAP_BRIDGES.map(bridge => bridge.id)).size, 5);
});
