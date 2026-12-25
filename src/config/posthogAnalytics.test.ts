import assert from 'node:assert/strict';
import test from 'node:test';
import type { CaptureResult } from 'posthog-js';
import { eligible, publicPath, sanitizeEvent } from './posthogAnalytics';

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
    $browser:'Chrome', $cookieless_mode:true,
    $set:{email:'private@example.com'}, email:'private@example.com', name:'secret', $elements:[{text:'secret'}],
  }} as CaptureResult;
  const sent = sanitizeEvent(event);
  assert.ok(sent);
  assert.equal(sent.properties.$current_url,'https://arvicahealth.ir/contact/');
  assert.equal(sent.properties.$referrer,'https://search.example');
  assert.equal(sent.properties.$process_person_profile,false);
  assert.equal(sent.properties.$browser,'Chrome');
  assert.equal(sent.properties.$cookieless_mode,true);
  assert.doesNotMatch(JSON.stringify(sent), /private@example|secret|\$elements|\$set/);
  assert.equal(sanitizeEvent({...event,event:'$autocapture'}),null);
  assert.equal(sanitizeEvent({...event,properties:{$current_url:'https://arvicahealth.ir/patient/1'}}),null);
});
