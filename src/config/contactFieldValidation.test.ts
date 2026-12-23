import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyDemoRequest } from './demoRequest';
import { getVisibleContactErrors } from './contactFieldValidation';

test('contact validation leaves untouched fields quiet until a submission attempt', () => {
  const values = createEmptyDemoRequest();
  assert.deepEqual(getVisibleContactErrors(values, {}, false), {});
  assert.deepEqual(Object.keys(getVisibleContactErrors(values, { workEmail: true }, false)), ['workEmail']);
  assert.equal(Object.keys(getVisibleContactErrors(values, {}, true)).length, 5);
});

test('contact validation clears a touched field immediately as its value is corrected', () => {
  const values = { ...createEmptyDemoRequest(), workEmail: 'broken' };
  assert.ok(getVisibleContactErrors(values, { workEmail: true }, false).workEmail);
  assert.deepEqual(getVisibleContactErrors({ ...values, workEmail: 'contact@example.com' }, { workEmail: true }, false), {});
});

test('conditional phone is not shown as invalid for email contact', () => {
  const values = { ...createEmptyDemoRequest(), preferredContact: 'phone' as const };
  assert.ok(getVisibleContactErrors(values, { phone: true }, false).phone);
  assert.equal(getVisibleContactErrors({ ...values, phone: '09123456789' }, { phone: true }, false).phone, undefined);
  assert.equal(getVisibleContactErrors({ ...values, preferredContact: 'email' }, { phone: true }, true).phone, undefined);
});
