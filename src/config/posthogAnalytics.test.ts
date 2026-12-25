import assert from 'node:assert/strict';
import test from 'node:test';
import type { CaptureResult } from 'posthog-js';
import { eligible, publicPath, sanitizeEvent, POSTHOG_ALLOWED_HOST, validPostHogHost, POSTHOG_DELIVERY_OPTIONS, POSTHOG_PRIVACY_OPTIONS, deliveryFailureStatus } from './posthogAnalytics';

test('the build-time API endpoint is restricted to the US project CSP origin', () => {
  assert.equal(validPostHogHost(POSTHOG_ALLOWED_HOST), true);
  for (const host of ['https://eu.i.posthog.com', 'https://us.i.posthog.com.evil.test', 'http://us.i.posthog.com', '', undefined]) assert.equal(validPostHogHost(host), false);
});

test('only recognized HTTPS public routes and no privacy opt-outs', () => {
  for (const url of ['http://arvicahealth.ir/', 'https://mail.arvicahealth.ir/', 'https://arvicahealth.com/', 'https://arvicahealth.ir.evil.test/', 'https://arvicahealth.ir/private/']) assert.equal(eligible(url, {}), false);
  assert.equal(eligible('https://arvicahealth.ir/products/?email=private@example.com', {}), true);
  assert.equal(eligible('https://www.arvicahealth.ir/', {globalPrivacyControl:true}), false);
  assert.equal(eligible('https://arvicahealth.ir/', {doNotTrack:'1'}), false);
  assert.equal(publicPath('https://arvicahealth.ir/products/?email=private@example.com#secret'), 'https://arvicahealth.ir/products/');
});

test('allow ordinary pageviews and sanitize identifiers, paths, form information and referrers', () => {
  const event = {event:'$pageview', uuid:'abc', timestamp:new Date(), properties: {
    $current_url:'https://arvicahealth.ir/contact/?name=secret#email',
    $referrer:'https://search.example/path?q=secret',
    $browser:'Chrome', distinct_id:'01976f18-56c8-7d45-a337-1927138d25b3',
    $set:{email:'private@example.com'}, email:'private@example.com', name:'secret', $elements:[{text:'secret'}],
  }} as CaptureResult;
  const sent = sanitizeEvent(event);
  assert.ok(sent);
  assert.equal(sent.properties.$current_url,'https://arvicahealth.ir/contact/');
  assert.equal(sent.properties.$referrer,'https://search.example');
  assert.equal(sent.properties.$process_person_profile,false);
  assert.equal(sent.properties.$browser,'Chrome');
  assert.equal(sent.properties.$cookieless_mode,undefined);
  assert.equal(sent.properties.distinct_id, '01976f18-56c8-7d45-a337-1927138d25b3');
  assert.equal(sanitizeEvent({...event,properties:{...event.properties,$cookieless_mode:true}}),null);
  assert.equal(sanitizeEvent({...event,properties:{...event.properties,distinct_id:'$posthog_cookieless'}}),null);
  assert.doesNotMatch(JSON.stringify(sent), /private@example|secret|\$elements|\$set/);
  assert.equal(sanitizeEvent({...event,event:'$autocapture'}),null);
  assert.equal(sanitizeEvent({...event,properties:{$current_url:'https://arvicahealth.ir/patient/1'}}),null);
});


test('anonymous analytics uses only memory and never creates a person profile', () => {
  assert.equal(POSTHOG_PRIVACY_OPTIONS.persistence, 'memory');
  assert.equal(POSTHOG_PRIVACY_OPTIONS.person_profiles, 'never');
  assert.equal('cookieless_mode' in POSTHOG_PRIVACY_OPTIONS, false);
});

test('public analytics sends immediately; diagnostics expose only status', () => {
  assert.equal(POSTHOG_DELIVERY_OPTIONS.request_batching, false);
  assert.equal(deliveryFailureStatus(403), 'HTTP 403');
  assert.equal(deliveryFailureStatus(0), 'no HTTP response');
  assert.equal(deliveryFailureStatus(NaN), 'no HTTP response');
});
