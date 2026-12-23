import test from 'node:test';
import assert from 'node:assert/strict';
import { PLATFORM_PANEL_ROLES, PLATFORM_PANEL_SAMPLE_LABEL } from './platformPanelConfig';
import { cycleArtworkIndex, resolveArtworkSwipe } from './artworkCarousel';

test('platform carousel represents the four verified panel roles, with synthetic metrics and sample shipment rows', () => {
  assert.deepEqual(PLATFORM_PANEL_ROLES.map(role => role.id), ['admin', 'lab', 'doctor', 'patient']);
  assert.equal(PLATFORM_PANEL_SAMPLE_LABEL, 'داده‌های نمونه');
  const lab = PLATFORM_PANEL_ROLES[1];
  assert.ok(lab.rows.every(row => row.code.startsWith('نمونه')));
  for (const role of PLATFORM_PANEL_ROLES) {
    assert.ok(role.label.length > 0 && role.caption.length > 0);
    if (role.id !== 'patient') assert.equal(role.kpis.length, 3);
  }
  assert.doesNotMatch(JSON.stringify(PLATFORM_PANEL_ROLES), /nanolab/i);
});

test('both product carousels wrap and distinguish horizontal swipes from scrolls', () => {
  const count = PLATFORM_PANEL_ROLES.length;
  assert.equal(cycleArtworkIndex(3, 1, count), 0);
  assert.equal(cycleArtworkIndex(0, -1, count), 3);
  assert.equal(cycleArtworkIndex(1, 1, count), 2);
  assert.equal(resolveArtworkSwipe(-90, 8), 1);
  assert.equal(resolveArtworkSwipe(90, 8), -1);
  assert.equal(resolveArtworkSwipe(50, 80), 0);
});
