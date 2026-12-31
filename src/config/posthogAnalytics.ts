import type { CaptureResult } from 'posthog-js';
import { getSitePagePath, resolveSitePage } from './sitePages';

const HOSTS = new Set(['arvicahealth.ir', 'www.arvicahealth.ir']);
export const POSTHOG_ALLOWED_HOST = 'https://us.i.posthog.com';
export function validPostHogHost(host: unknown): boolean { return host === POSTHOG_ALLOWED_HOST; }
const CONVERSION_EVENTS = ['arvica_demo_cta', 'arvica_inquiry_success', 'arvica_inquiry_issue'] as const;
type ConversionEvent = typeof CONVERSION_EVENTS[number];
type InquiryKind = 'demo' | 'contact';
type InquiryIssue = 'limited' | 'invalid' | 'pending' | 'unavailable' | 'conflict';
const CONVERSION_SET = new Set<string>(CONVERSION_EVENTS);
const ISSUE_SET = new Set<string>(['limited', 'invalid', 'pending', 'unavailable', 'conflict']);
const EVENTS = new Set(['$pageview', '$pageleave', '$web_vitals', '$$heatmap', '$exception', 'arvica_delivery_health', ...CONVERSION_EVENTS]);
const ANONYMOUS_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Privacy = { doNotTrack?: string | null; globalPrivacyControl?: boolean };

export function publicPath(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const url = new URL(raw);
    const page = resolveSitePage(url.pathname);
    if (url.protocol !== 'https:' || !HOSTS.has(url.hostname) || url.port || url.username || url.password || page === 'notfound') return null;
    return url.origin + getSitePagePath(page);
  } catch { return null; }
}

export function eligible(url: string, privacy: Privacy): boolean {
  return privacy.globalPrivacyControl !== true && !['1', 'yes'].includes(privacy.doNotTrack ?? '') && !!publicPath(url);
}

// Deliberately allow only standard web analytics fields; no DOM, text, form
// data, identified user profiles, query strings, hashes or full referrer URLs.
const SAFE_FIELDS = new Set([
  'distinct_id', 'token', '$process_person_profile',
  '$lib', '$lib_version', '$browser', '$browser_version', '$os', '$os_version',
  '$device_type', '$screen_height', '$screen_width', '$viewport_height', '$viewport_width',
  '$session_id', '$window_id', '$pageview_id', '$prev_pageview_id', '$prev_pageview_duration',
  '$prev_pageview_max_scroll', '$prev_pageview_last_scroll', '$prev_pageview_max_content',
  '$prev_pageview_last_content', '$referring_domain', '$is_first_event', '$host', '$pathname',
]);
function heatmapData(input: unknown) {
  const pages: Record<string, unknown[]> = {};
  if (!input || typeof input !== 'object') return pages;
  for (const [href, points] of Object.entries(input)) {
    const path = publicPath(href);
    if (!path || !Array.isArray(points)) continue;
    for (const point of points) {
      if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)
        || !['click', 'mousemove', 'rageclick', 'deadclick'].includes(point.type)) continue;
      (pages[path] ??= []).push({ x: point.x, y: point.y, type: point.type, target_fixed: point.target_fixed === true });
    }
  }
  return pages;
}

// Keep only first-party bundle positions. Messages and stack context can contain form values.
function safeFrame(frame: unknown) {
  if (!frame || typeof frame !== 'object') return [];
  const { filename, lineno, colno } = frame as Record<string, unknown>;
  if (typeof filename !== 'string' || !Number.isSafeInteger(lineno) || !Number.isSafeInteger(colno)) return [];
  try {
    const asset = new URL(filename);
    if (!HOSTS.has(asset.hostname) || asset.protocol !== 'https:' || asset.port || asset.username || asset.password || !/^\/assets\/[\w.-]+\.js$/.test(asset.pathname)) return [];
    return [{ filename: asset.origin + asset.pathname, lineno, colno, in_app: true }];
  } catch { return []; }
}

export function sanitizeEvent(event: CaptureResult): CaptureResult | null {
  if (!event || !EVENTS.has(event.event)) return null;
  const raw = event.properties ?? {};
  // Do not route anonymous events into the failing server-hash ingestion path.
  if (raw.$cookieless_mode === true || raw.distinct_id === '$posthog_cookieless') return null;
  const url = publicPath(raw.$current_url);
  if (!url) return null;
  const properties: Record<string, unknown> = {};
  const conversion = CONVERSION_SET.has(event.event);
  if (conversion) {
    const kind = raw.inquiry_kind;
    if (kind !== 'demo' && kind !== 'contact') return null;
    if (event.event === 'arvica_demo_cta' && kind !== 'demo') return null;
    if (event.event === 'arvica_inquiry_issue' && (typeof raw.issue !== 'string' || !ISSUE_SET.has(raw.issue))) return null;
    // Explicit, minimal fields only. An anonymous SDK-generated UUID links
    // events during this document visit; never pass the inquiry reference.
    properties.inquiry_kind = kind;
    if (event.event === 'arvica_inquiry_issue') properties.issue = raw.issue;
    for (const key of ['distinct_id', '$session_id', '$window_id']) {
      const value = raw[key];
      if (typeof value === 'string' && ANONYMOUS_UUID.test(value)) properties[key] = value;
    }
    if (typeof raw.token === 'string' && /^phc_[A-Za-z0-9_-]{1,128}$/.test(raw.token)) properties.token = raw.token;
    if (raw.$lib === 'web') properties.$lib = 'web';
    if (typeof raw.$lib_version === 'string' && /^[0-9][0-9A-Za-z._+-]{0,31}$/.test(raw.$lib_version)) properties.$lib_version = raw.$lib_version;
  }
  if (!conversion) for (const [k,v] of Object.entries(raw)) {
    if (SAFE_FIELDS.has(k) && (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')) properties[k] = v;
    if (event.event === '$web_vitals' && /^\$web_vitals_(LCP|INP|CLS|FCP|TTFB)_value$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) properties[k] = v;
  }
  if (event.event === '$web_vitals' && !Object.keys(properties).some(key => /^\$web_vitals_(LCP|INP|CLS|FCP|TTFB)_value$/.test(key))) return null;
  if (!conversion) for (const metric of ['max_scroll', 'last_scroll', 'max_content', 'last_content']) {
    const key = '$prev_pageview_' + metric + '_percentage';
    const value = raw[key];
    if (typeof value === 'number' && value >= 0 && value <= 1) properties[key] = value;
  }
  if (event.event === '$$heatmap') {
    const pages = heatmapData(raw.$heatmap_data);
    if (!Object.keys(pages).length) return null;
    properties.$heatmap_data = pages;
  }
  if (event.event === 'arvica_delivery_health') {
    // At most a coarse document-level flag per category. No asset paths or
    // raw errors survive this event-specific allowlist.
    properties.asset_failed = raw.asset_failed === true;
    properties.boot_failed = raw.boot_failed === true;
    properties.retry_navigation = raw.retry_navigation === true;
    if (!properties.asset_failed && !properties.boot_failed && !properties.retry_navigation) return null;
  }
  if (event.event === '$exception') {
    const exception = Array.isArray(raw.$exception_list) && raw.$exception_list[0];
    const frames = exception?.stacktrace?.frames;
    const type = ['TypeError', 'RangeError', 'ReferenceError', 'SyntaxError', 'URIError', 'EvalError'].includes(exception?.type)
      ? exception.type : 'Error';
    properties.$exception_list = [{
      type, value: 'Website error',
      stacktrace: { type: 'raw', frames: Array.isArray(frames) ? frames.slice(0, 30).flatMap(safeFrame) : [] },
    }];
    properties.$exception_level = 'error';
  }
  properties.$current_url = url;
  properties.$host = new URL(url).hostname;
  properties.$pathname = new URL(url).pathname;
  properties.$process_person_profile = false;
  properties.$geoip_disable = true;
  if (conversion) return { event: event.event, uuid: event.uuid, timestamp: event.timestamp, properties };
  try {
    const referrer = new URL(String(raw.$referrer));
    if (['https:', 'http:'].includes(referrer.protocol)) {
      properties.$referrer = referrer.origin;
      properties.$referring_domain = referrer.hostname;
    }
  } catch { properties.$referrer = '$direct'; properties.$referring_domain = '$direct'; }
  if (raw.$prev_pageview_pathname && typeof raw.$prev_pageview_pathname === 'string') {
    const page = resolveSitePage(raw.$prev_pageview_pathname.split(/[?#]/)[0]);
    if (page !== 'notfound') properties.$prev_pageview_pathname = getSitePagePath(page);
  }
  return { event: event.event, uuid: event.uuid, timestamp: event.timestamp, properties };
}

// Keep the low-volume public analytics events out of the SDK batch timer:
// a short visit can end before a queued initial pageview is dispatched.
export const POSTHOG_DELIVERY_OPTIONS = { request_batching: false } as const;

// A random SDK identifier lasts only in page memory; no cookies, localStorage,
// sessionStorage or persistent visitor profile. Reloads may count as new visits.
export const POSTHOG_PRIVACY_OPTIONS = {
  persistence: 'memory',
  person_profiles: 'never',
} as const;

// Debugging is opt-in via the SDK's existing debug query parameter. Never
// print request contents, response bodies, URLs, tokens or user identifiers.
export function deliveryFailureStatus(statusCode: number): string {
  return Number.isInteger(statusCode) && statusCode >= 100 && statusCode <= 599
    ? `HTTP ${statusCode}` : 'no HTTP response';
}

type DeliveryWindow = Window & { __arvicaDeliveryHealth?: { asset_failed?: unknown; boot_failed?: unknown } };

// Use the existing anonymous SDK, only when a delivery problem occurred.
// A completely unreachable document cannot report itself; track this event
// against pageviews as a lower bound, not a full network-failure rate.
function reportDeliveryHealth(capture: (event: string, properties: Record<string, boolean>) => void) {
  let reported = false;
  const report = () => {
    if (reported || !eligible(location.href, navigator as Navigator & Privacy)) return;
    const health = (window as DeliveryWindow).__arvicaDeliveryHealth;
    const flags = {
      asset_failed: health?.asset_failed === true,
      boot_failed: health?.boot_failed === true,
      retry_navigation: new URLSearchParams(location.search).has('arvica-retry'),
    };
    if (!flags.asset_failed && !flags.boot_failed && !flags.retry_navigation) return;
    reported = true;
    window.removeEventListener('arvica-delivery-failure', report);
    capture('arvica_delivery_health', flags);
  };
  window.addEventListener('arvica-delivery-failure', report);
  report();
}

// Explicit funnel events only. No raw fields, email, phone, message or
// submission/reference ID ever reaches this memory-only buffer.
type ConversionPayload = { $current_url: string; inquiry_kind: InquiryKind; issue?: InquiryIssue };
type ConversionSink = (event: ConversionEvent, properties: ConversionPayload) => void;

export function createConversionBuffer(isAllowed: () => boolean) {
  const pending: Array<[ConversionEvent, ConversionPayload]> = [];
  let sink: ConversionSink | null = null;
  const dispatch = (event: ConversionEvent, props: ConversionPayload) => {
    try { sink?.(event, props); } catch { /* telemetry must not affect UI */ }
  };
  return {
    add(event: ConversionEvent, props: ConversionPayload) {
      if (!isAllowed()) { pending.length = 0; return; }
      if (sink) dispatch(event, props);
      else if (pending.length < 16) pending.push([event, props]);
    },
    connect(capture: ConversionSink) {
      if (sink) return;
      sink = capture;
      for (const [event, props] of pending.splice(0)) if (isAllowed()) dispatch(event, props);
    },
  };
}

function conversionAllowed() {
  return typeof window !== 'undefined' && !document.documentElement.hasAttribute('data-static-preview') &&
    !!import.meta.env?.VITE_POSTHOG_PROJECT_TOKEN && validPostHogHost(import.meta.env?.VITE_POSTHOG_HOST) &&
    eligible(location.href, navigator as Navigator & Privacy);
}
const conversionBuffer = createConversionBuffer(conversionAllowed);
function recordConversion(event: ConversionEvent, kind: InquiryKind, issue?: InquiryIssue) {
  if (!conversionAllowed()) return;
  const path = publicPath(location.href);
  if (path) conversionBuffer.add(event, { $current_url: path, inquiry_kind: kind, ...(issue ? { issue } : {}) });
}

export function recordDemoCTA() { recordConversion('arvica_demo_cta', 'demo'); }
export function recordInquiryResult(kind: InquiryKind, result: 'success' | InquiryIssue) {
  if (result === 'success') recordConversion('arvica_inquiry_success', kind);
  else recordConversion('arvica_inquiry_issue', kind, result);
}

let initialPageviewSeen = false;
let conversionCapture: ConversionSink | null = null;
function connectConversionAfterPageview() {
  if (initialPageviewSeen && conversionCapture) {
    const capture = conversionCapture;
    // Let the first pageview capture finish before releasing early CTA events.
    queueMicrotask(() => conversionBuffer.connect(capture));
  }
}

let started = false;
export function schedulePostHogAnalytics(): void {
  if (started || typeof window === 'undefined' || document.documentElement.hasAttribute('data-static-preview') || !eligible(location.href, navigator as Navigator & Privacy)) return;
  const token = import.meta.env?.VITE_POSTHOG_PROJECT_TOKEN;
  const host = import.meta.env?.VITE_POSTHOG_HOST;
  if (!token || !validPostHogHost(host)) {
    if (import.meta.env?.DEV) console.error('VITE_POSTHOG_PROJECT_TOKEN or VITE_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once PostHog is configured.');
    return;
  }
  started = true;
  const start = () => {
    void import('./posthogSdk').then(({default: posthog}) => {
      if (!eligible(location.href, navigator as Navigator & Privacy)) return;
      posthog.init(token, {
        api_host: host,
        ...POSTHOG_DELIVERY_OPTIONS,
        on_request_error: ({statusCode}) => {
          if (new URLSearchParams(location.search).get('__posthog_debug') === 'true')
            console.warn(`[ARVICA analytics] Delivery failed: ${deliveryFailureStatus(statusCode)}`);
        },
        defaults: '2026-08-30',
        ...POSTHOG_PRIVACY_OPTIONS,
        autocapture: false,
        rageclick: false,
        capture_heatmaps: true,
        disable_scroll_properties: false,
        disable_session_recording: true,
        disable_surveys: true,
        disable_product_tours: true,
        disable_conversations: true,
        disable_web_experiments: true,
        disable_external_dependency_loading: true,
        capture_exceptions: true,
        advanced_disable_flags: true,
        capture_pageview: 'history_change',
        capture_pageleave: true,
        capture_performance: { web_vitals: true, web_vitals_attribution: false },
        respect_dnt: true,
        before_send: event => {
          if (!eligible(location.href, navigator as Navigator & Privacy)) return null;
          const safe = sanitizeEvent(event);
          if (safe?.event === '$pageview') {
            initialPageviewSeen = true;
            connectConversionAfterPageview();
          }
          return safe;
        },
        loaded: client => {
          conversionCapture = (event, properties) => client.capture(event, properties);
          connectConversionAfterPageview();
          reportDeliveryHealth((event, properties) => client.capture(event, properties));
        },
      });
    }).catch(() => { /* analytics failures must not break the website */ });
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(start, {timeout: 1500}); else globalThis.setTimeout(start, 0);
}

