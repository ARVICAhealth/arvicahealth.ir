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

test('scroll ratios survive on page changes and exits without accepting invalid values', () => {
  for (const event of ['$pageview', '$pageleave']) {
    const sent = sanitizeEvent({uuid:'test', event, properties: {
      $current_url: 'https://arvicahealth.ir/',
      $prev_pageview_max_scroll_percentage: 0.75,
      $prev_pageview_last_scroll_percentage: 0,
      $prev_pageview_max_content_percentage: 1,
      $prev_pageview_last_content_percentage: 1.5,
    }});
    assert.equal(sent?.properties.$prev_pageview_max_scroll_percentage, 0.75);
    assert.equal(sent?.properties.$prev_pageview_last_scroll_percentage, 0);
    assert.equal(sent?.properties.$prev_pageview_max_content_percentage, 1);
    assert.equal(sent?.properties.$prev_pageview_last_content_percentage, undefined);
  }
});

test('heatmaps retain only public coordinates and exceptions omit private details', () => {
  const url = 'https://arvicahealth.ir/';
  const point = { x: 41, y: 82, type: 'click', target_fixed: false };
  const heatmap = sanitizeEvent({uuid: 'test', event: '$$heatmap', properties: {
    $current_url: url,
    $heatmap_data: {
      [url + '?secret']: [{...point, text: 'secret'}, {...point, x: NaN}],
      [url + 'patient/1']: [point],
    },
  }});
  assert.deepEqual(heatmap?.properties.$heatmap_data, { [url]: [point] });
  const error = sanitizeEvent({uuid: 'test', event: '$exception', properties: {
    $current_url: url,
    $exception_list: [{type: 'TypeError', value: 'secret', stacktrace: {frames: [
      {filename: url + 'assets/main.js?secret', lineno: 1, colno: 2, context_line: 'secret'},
      {filename: 'https://secret.example/script.js', lineno: 4, colno: 5},
    ]}}],
  }});
  assert.ok(error);
  assert.match(JSON.stringify(error), /main\.js/);
  assert.doesNotMatch(JSON.stringify(error), /secret/);
});

test('delivery diagnostics allow only boolean flags and canonical public route', () => {
  const event = {uuid: 'test', event: 'arvica_delivery_health', properties: {
    $current_url: 'https://www.arvicahealth.ir/products/?email=private@example.com',
    asset_failed: true, boot_failed: 'secret', retry_navigation: true,
    failed_url: 'https://secret.example/patient/1', raw_error: 'secret',
  }};
  const safe = sanitizeEvent(event);
  assert.equal(safe?.properties.$current_url, 'https://www.arvicahealth.ir/products/');
  assert.equal(safe?.properties.asset_failed, true);
  assert.equal(safe?.properties.boot_failed, false);
  assert.equal(safe?.properties.retry_navigation, true);
  assert.doesNotMatch(JSON.stringify(safe), /secret|private@example|failed_url|raw_error/);
  assert.equal(sanitizeEvent({...event, properties: {$current_url: 'https://arvicahealth.ir/'}}), null);
});