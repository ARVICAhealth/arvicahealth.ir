import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEmptyDemoRequest,
  DEMO_ORGANIZATION_TYPES,
  DEMO_TOPIC_OPTIONS,
  DEMO_DESCRIPTION_LIMIT,
  INQUIRY_FIELD_LIMITS,
  validateDemoRequest,
  type DemoRequestValues,
} from './demoRequest';

function validRequest(): DemoRequestValues {
  return {
    ...createEmptyDemoRequest(),
    fullName: 'آرش رضایی',
    workEmail: 'arash@example.ir',
    organizationName: 'آزمایشگاه نمونه',
    roleTitle: 'مدیر آزمایشگاه',
    topic: DEMO_TOPIC_OPTIONS[0].value,
  };
}

test('requires the five core fields and validates their formats', () => {
  const errors = validateDemoRequest(createEmptyDemoRequest());
  assert.ok(errors.fullName);
  assert.ok(errors.workEmail);
  assert.ok(errors.organizationName);
  assert.ok(errors.roleTitle);
  assert.ok(errors.topic);

  const invalidEmail = validRequest();
  invalidEmail.workEmail = 'bad-email';
  assert.ok(validateDemoRequest(invalidEmail).workEmail);
});

test('accepts valid work email and defaults to email without requiring a phone number', () => {
  const values = validRequest();
  assert.equal(values.preferredContact, 'email');
  assert.deepEqual(validateDemoRequest(values), {});
});

test('accepts the free consultation subject preselected from the contact link', () => {
  const values = validRequest();
  values.topic = 'consultation';
  assert.ok(DEMO_TOPIC_OPTIONS.some((option) => option.value === values.topic));
  assert.deepEqual(validateDemoRequest(values), {});
});

test('accepts the general other-topics contact subject', () => {
  const values = validRequest();
  values.topic = 'other';
  assert.ok(DEMO_TOPIC_OPTIONS.some((option) => option.value === values.topic));
  assert.deepEqual(validateDemoRequest(values), {});
});

test('validates topic and optional audience against the site options', () => {
  const values = validRequest();
  values.topic = 'invented-topic';
  values.organizationType = 'invented-audience';
  const errors = validateDemoRequest(values);
  assert.ok(errors.topic);
  assert.ok(errors.organizationType);

  values.topic = DEMO_TOPIC_OPTIONS[0].value;
  values.organizationType = DEMO_ORGANIZATION_TYPES[0].id;
  assert.deepEqual(validateDemoRequest(values), {});
});

test('accepts complete optional information for every organization type', () => {
  for (const organization of DEMO_ORGANIZATION_TYPES) {
    const values = {
      ...validRequest(),
      organizationType: organization.id,
      city: 'تهران',
      description: 'لطفاً برای هماهنگی دمو تماس بگیرید.',
    };
    assert.deepEqual(validateDemoRequest(values), {});
  }
});

test('validates optional field limits before sending to the worker', () => {
  const values = validRequest();
  values.city = 'ش'.repeat(INQUIRY_FIELD_LIMITS.city);
  values.description = 'ت'.repeat(DEMO_DESCRIPTION_LIMIT);
  assert.deepEqual(validateDemoRequest(values), {});

  values.city += 'ش';
  values.description += 'ت';
  assert.ok(validateDemoRequest(values).city);
  assert.ok(validateDemoRequest(values).description);
  assert.equal(validateDemoRequest(values, 'contact').description, undefined);
});

test('requires a valid phone only when phone contact is selected', () => {
  const values = validRequest();
  values.preferredContact = 'phone';
  assert.ok(validateDemoRequest(values).phone);

  values.phone = '09123456789';
  assert.deepEqual(validateDemoRequest(values), {});
});


test('accepts locally typed Persian and Arabic phone numerals', () => {
  const values = validRequest();
  values.preferredContact = 'phone';
  for (const phone of ['۰۹۱۲۳۴۵۶۷۸۹', '٠٩١٢٣٤٥٦٧٨٩', '+۹۸ ۹۱۲ ۳۴۵ ۶۷۸۹']) {
    values.phone = phone;
    assert.equal(validateDemoRequest(values).phone, undefined);
  }
  values.phone = '۰۹۱۲';
  assert.ok(validateDemoRequest(values).phone);
});
