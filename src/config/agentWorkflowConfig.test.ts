import test from 'node:test';
import assert from 'node:assert/strict';
import { AGENT_WORKFLOW_ROLES, cycleAgentRoleIndex, resolveAgentSwipe } from './agentWorkflowConfig';

test('assistant carousel has four distinct roles with exactly three example tasks each', () => {
  assert.deepEqual(AGENT_WORKFLOW_ROLES.map(role => role.id), ['blue', 'green', 'purple', 'red']);
  assert.equal(new Set(AGENT_WORKFLOW_ROLES.map(role => role.label)).size, 4);
  for (const role of AGENT_WORKFLOW_ROLES) {
    assert.equal(role.tasks.length, 3);
    assert.ok(role.tasks.every(task => task.title.length > 0 && task.detail.length > 0));
    assert.match(role.tasks[2].title, /انسانی|کارکنان|کارشناس/);
  }
});

test('assistant carousel navigates in both directions and wraps at either end', () => {
  assert.equal(cycleAgentRoleIndex(0, -1), 3);
  assert.equal(cycleAgentRoleIndex(3, 1), 0);
  assert.equal(cycleAgentRoleIndex(1, 1), 2);
  assert.equal(cycleAgentRoleIndex(2, -1), 1);
});

test('assistant swipe advances only on intentional horizontal gestures', () => {
  assert.equal(resolveAgentSwipe(-75, 12), 1);
  assert.equal(resolveAgentSwipe(75, 12), -1);
  assert.equal(resolveAgentSwipe(45, 0), 0);
  assert.equal(resolveAgentSwipe(-100, 80), 0);
  assert.equal(resolveAgentSwipe(5, 85), 0);
});
