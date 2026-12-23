import test from 'node:test';
import assert from 'node:assert/strict';
import { getThemedSelectPosition } from './themedSelectGeometry';

test('short landscape menu stays within viewport with a gap to its trigger', () => {
  const position = getThemedSelectPosition({left: 37, top: 138, bottom: 182, width: 494}, {left: 0, top: 0, width: 568, height: 320}, 8);
  assert.ok(position.top >= 12);
  assert.ok(position.top + position.maxHeight <= 308);
  if (position.opensAbove) assert.ok(position.top + position.maxHeight <= 130);
  else assert.ok(position.top >= 190);
});
test('keyboard-sized visual viewport with offset keeps popover entirely visible', () => {
  const p = getThemedSelectPosition({left: 30, top: 542, bottom: 586, width: 300}, {left: 12, top: 430, width: 300, height: 210}, 8);
  assert.ok(p.left >= 24 && p.left + p.width <= 300);
  assert.ok(p.top >= 442 && p.top + p.maxHeight <= 628);
});
test('prefers above for bottom-edge trigger; clamps extreme small viewports safely', () => {
  const p = getThemedSelectPosition({left: 24, top: 500, bottom: 544, width: 200}, {left: 0, top: 0, width: 280, height: 568}, 8);
  assert.equal(p.opensAbove,true);
  assert.equal(p.top+p.maxHeight,492);
  const tiny=getThemedSelectPosition({left:0,top:20,bottom:64,width:100},{left:0,top:0,width:90,height:80},8);
  assert.ok(tiny.top>=0&&tiny.top+tiny.maxHeight<=80&&tiny.left+tiny.width<=90);
});


test('TV menu accommodates larger option rows without magnifying portal coordinates', () => {
  const p = getThemedSelectPosition({left: 1400, top: 1100, bottom: 1166, width: 600}, {left: 0, top: 0, width: 3840, height: 2160}, 8, 1.5);
  assert.equal(p.maxHeight, 420);
  assert.equal(p.left, 1400);
  assert.equal(p.top, 1174);
  assert.equal(p.width, 600);
  assert.ok(p.top + p.maxHeight <= 2148);
});
