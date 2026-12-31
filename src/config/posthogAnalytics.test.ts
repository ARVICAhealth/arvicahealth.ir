import assert from 'node:assert/strict';
import test from 'node:test';
import type { CaptureResult } from 'posthog-js';
import { eligible, publicPath, sanitizeEvent, POSTHOG_ALLOWED_HOST, validPostHogHost, POSTHOG_DELIVERY_OPTIONS, POSTHOG_PRIVACY_OPTIONS, deliveryFailureStatus, createConversionBuffer } from './posthogAnalytics';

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
test('conversion events contain only anonymous route and fixed outcome categories', () => {
  const event = {uuid:'test',event:'arvica_inquiry_success',properties:{
    $current_url:'https://arvicahealth.ir/contact/?secret=private@example.com',
    distinct_id:'01976f18-56c8-7d45-a337-1927138d25b3', inquiry_kind:'demo',
    email:'private@example.com', phone:'12345', inquiry_id:'secret-ref',
    description:'private message', $referrer:'https://secret.example/private', $browser:'private',
    $session_id:'private@example.com', $geoip_disable:false,
  }} as CaptureResult;
  const sent=sanitizeEvent(event);assert.ok(sent);
  assert.deepEqual(sent.properties,{
    inquiry_kind:'demo', distinct_id:'01976f18-56c8-7d45-a337-1927138d25b3',
    $current_url:'https://arvicahealth.ir/contact/', $host:'arvicahealth.ir', $pathname:'/contact/',
    $process_person_profile:false, $geoip_disable:true,
  });
  assert.doesNotMatch(JSON.stringify(sent),/private|secret|12345|inquiry_id/);
  assert.equal(sanitizeEvent({...event,properties:{...event.properties,inquiry_kind:'bad'}}),null);
  assert.equal(sanitizeEvent({...event,event:'arvica_inquiry_issue',properties:{...event.properties,issue:'text from form'}}),null);
  assert.equal(sanitizeEvent({...event,event:'arvica_demo_cta',properties:{...event.properties,inquiry_kind:'contact'}}),null);
  assert.equal(sanitizeEvent({...event,event:'arvica_inquiry_issue',properties:{...event.properties,issue:'limited'}})?.properties.issue,'limited');
});

test('early conversion events are bounded and drain once after SDK becomes ready; opt-outs discard pending ones', () => {
  let allowed=true;const buffer=createConversionBuffer(()=>allowed);
  const props={ $current_url:'https://arvicahealth.ir/', inquiry_kind:'demo' as const };
  const events:string[]=[];
  for(let i=0;i<30;i++)buffer.add('arvica_demo_cta',props);
  assert.equal(events.length,0);
  buffer.connect(event=>events.push(event));assert.equal(events.length,16);
  buffer.connect(event=>events.push(event));assert.equal(events.length,16);
  buffer.add('arvica_inquiry_success',props);assert.equal(events.length,17);
  allowed=false;buffer.add('arvica_demo_cta',props);assert.equal(events.length,17);
  const delayed=createConversionBuffer(()=>allowed);
  allowed=true;delayed.add('arvica_demo_cta',props);allowed=false;
  delayed.connect(event=>events.push(event));assert.equal(events.length,17);
  allowed=true;delayed.add('arvica_demo_cta',props);assert.equal(events.length,18);
});

test('web vitals retain numeric measurements only and disable GeoIP enrichment', () => {
  const event={uuid:'test',event:'$web_vitals',properties:{
    $current_url:'https://arvicahealth.ir/', $web_vitals_LCP_value:1800,$web_vitals_INP_value:90,
    $web_vitals_CLS_value:0.03,$web_vitals_FCP_value:-1,$web_vitals_TTFB_value:Infinity,
    $web_vitals_LCP_attribution:'private data', $ip:'192.0.2.1',
  }} as CaptureResult;
  const safe=sanitizeEvent(event);assert.ok(safe);
  assert.equal(safe.properties.$web_vitals_LCP_value,1800);
  assert.equal(safe.properties.$web_vitals_INP_value,90);
  assert.equal(safe.properties.$web_vitals_CLS_value,0.03);
  assert.equal(safe.properties.$geoip_disable,true);
  for(const key of ['$web_vitals_FCP_value','$web_vitals_TTFB_value','$web_vitals_LCP_attribution','$ip'])assert.equal(safe.properties[key],undefined);
  assert.equal(sanitizeEvent({...event,properties:{$current_url:'https://arvicahealth.ir/','$web_vitals_LCP_value':-1}}),null);
});

