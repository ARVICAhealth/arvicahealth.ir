import test from 'node:test';
import assert from 'node:assert/strict';
import { PLATFORM_DETAIL_ADMISSIONS, PLATFORM_DETAIL_COUNTS, PLATFORM_DETAIL_DISCLAIMER, PLATFORM_DETAIL_SHIPMENTS, PLATFORM_DETAIL_STATUSES, PLATFORM_DETAIL_TABS, resolvePlatformDetailTab } from './platformDetailConfig';

test('platform detail provides four distinct example workspace views', () => {
  assert.deepEqual(PLATFORM_DETAIL_TABS.map(tab=>tab.id), ['manager','admission','partner','patient']);
  assert.equal(new Set(PLATFORM_DETAIL_TABS.map(tab=>tab.title)).size,4);
  assert.match(PLATFORM_DETAIL_DISCLAIMER,/نمونه.*طرح فعال/);
  for(const row of [...PLATFORM_DETAIL_ADMISSIONS,...PLATFORM_DETAIL_SHIPMENTS]) {
    assert.match(row.code,/^(AR|SH)-\d{4}$/);
    assert.ok(row.status in PLATFORM_DETAIL_STATUSES);
  }
  assert.doesNotMatch(JSON.stringify([PLATFORM_DETAIL_TABS,PLATFORM_DETAIL_ADMISSIONS,PLATFORM_DETAIL_SHIPMENTS]), /nanolab/i);
});
test('sample status counts sum to their fictional totals', () => {
  for(const {total,done,active,waiting} of Object.values(PLATFORM_DETAIL_COUNTS)) assert.equal(done+active+waiting,total);
});
test('RTL platform tabs wrap and support Home/End', () => {
  assert.equal(resolvePlatformDetailTab(0,'ArrowLeft'),1);
  assert.equal(resolvePlatformDetailTab(3,'ArrowLeft'),0);
  assert.equal(resolvePlatformDetailTab(0,'ArrowRight'),3);
  assert.equal(resolvePlatformDetailTab(2,'Home'),0);
  assert.equal(resolvePlatformDetailTab(2,'End'),3);
  assert.equal(resolvePlatformDetailTab(2,'Tab'),null);
});
