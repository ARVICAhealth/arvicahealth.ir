# Phase 4 — safety and measurable outcomes (review-only)

## Audit summary
- Scope: public Persian marketing site and its dedicated business inquiry worker, not customer systems, real patient data, chatbot, email inbox, or hosting configuration.
- Existing safeguards retained: pinned CI actions, frozen lockfile and dependency audit; strict boot-script CSP and origin/edge header verification; exact inquiry CORS origins, POST JSON, payload/field/time limits, honeypot, no patient records requested, atomic 20 daily + 4 per IP cap, 20 optional confirmations/day and one per email hash/day, no automatic resend on ambiguity.
- Malformed non-string UUID could throw while validating the request. Require a real string, reject arrays and malformed values, and distinguish an expired retained submission. Match client/server email syntax; limit technical metadata to known canonical routes and standard language tags.
- Explicitly manage direct origin X-Content-Type-Options, X-Frame-Options and camera/microphone/geolocation-denial headers. Preserve all unrelated .htaccess bytes. The CDN independently sets the same protections. Native forms and unexpected scripts remain blocked.
- Logging on successful quota reservations only is bounded and fail-open **for observability only**, not the inquiry guard. Warnings have fixed categories and numeric counts; no user or submission IDs, message, email, IP, exception object, recipient, request URL or headers.

## Anonymous funnel in the existing ARVICA Websites PostHog project
- Keep the existing canonical-route $pageview event, and add:
  - `arvica_demo_cta` (`inquiry_kind: demo`): real demo-open action.
  - `arvica_inquiry_success` (`inquiry_kind: demo|contact`): only confirmed response matching the request ID; duplicate accepted response within the unchanged form is counted once.
  - `arvica_inquiry_issue` (`inquiry_kind`, fixed `issue: limited|invalid|pending|unavailable|conflict`): failed request category, no free text.
- The anonymous SDK identifier is only in memory. Early conversion actions wait in a small bounded in-memory queue until a pageview has been captured. Privacy signals block enqueue and delivery. Analytics cannot block forms or navigation. New conversion payloads contain only anonymous SDK UUIDs, public canonical page, and the enum values above. No form values, request reference, text, URL query/hash, full referrer, persistent identifier or person profile. Disable GeoIP enrichment on PostHog events; existing Cloudflare aggregate Web Analytics remains independent.
- Retain numeric LCP/INP/CLS/FCP/TTFB and coarse first-party delivery failure/retry flags. Negative/non-numeric metrics and empty metric events are dropped. No performance attribution, session recordings, form autocapture, new vendor, or new API key. Existing coordinate-only heatmap behavior is unchanged; do not capture form text, element contents or personal values.
- Suggested dashboard (after approved live release): pageviews → demo opened → inquiry success filtered to demo; contact success shown separately; breakdown only by public route, kind or issue category. Use within-document anonymous sessions, not unique people across reloads. Report success counts and conversion rates with denominators. Delivery-health events undercount completely unreachable documents; no field CWV score until real visitor data arrives.

## Quota and reliability alert plan
- The worker emits `arvica_inquiry_quota` at 16–20 reserved units of each unchanged 20/day cap, with `near_limit` or `exhausted`, and `arvica_inquiry_issue` for bounded delivery stages. Counts are reservations, not necessarily successfully delivered emails. No notification recipient is added in code, no paid monitoring, no database schema change or heavy polling.
- After authorized Worker release: in Cloudflare Workers Logs confirm structured custom warnings and configure an available no-cost Monitor for event name/threshold, or review the existing free dashboard. Warnings aren't automatic notification delivery without an enabled log monitor. Worker issues/5xx and D1 provider limits also need their own provider dashboard review. Do not enable paid overages or increase limits.
- On the approved website release, inspect PostHog project settings and ingestion, use only a synthetic test with intercepted traffic first. Check real anonymized numeric web vitals by hostname and user privacy settings; preserve no replay/no person profiles. Any live synthetic inquiry or provider email requires explicit later authorization.
- GitHub Actions storage exhaustion alerts: track genuine ARVICAhealth usage/quota warning emails (separate Dot monitor; no artifact deletion or billing changes). Resend, HiData and Cloudflare provider-level alerts cannot be confirmed from the connected mailbox; inspect account dashboards in a separate approved operational pass rather than claim they are active.

## Sources
[PostHog custom events](https://posthog.com/docs/product-analytics/capture-events), [JavaScript SDK](https://posthog.com/docs/libraries/js), [Cloudflare Worker Logs and Monitors](https://developers.cloudflare.com/workers/observability/logs/workers-logs/), [D1 quotas](https://developers.cloudflare.com/d1/reference/faq/).

## Release boundary
All changes are for PR review only. The dedicated inquiry Worker must be separately deployed and verified prior to the website release. Keep all earlier PRs open and do not merge/deploy or change DNS/provider settings until the owner explicitly approves. No live patient information, form details, customer records, or production analytics sent in local or CI tests.

