# Performance optimization and verification

2026-12-23 · Owner-approved performance pass; baseline master `7c95b0e1d1a97008123207979791395e79b3d9ba`.

## What changed

- Initial routing and modal code now load separately, with intent-based prefetching that respects data-saving connections. Route-specific HTML shells supply metadata and only the relevant module/font/image hints; route fallbacks reserve stable space.
- Responsive WebP candidates are available for the hero, product art, comparison, and selected illustration surfaces. The browser chooses an appropriately sized asset; all 106 original tracked artwork files are retained byte-for-byte. Inactive comparison and explorer scenes no longer download eagerly; the previous image stays visible until the replacement is ready.
- The same Vazirmatn typeface is served in its variable format with script subsets; retain RTL, original weight mapping and Latin typography.
- Preserve the shared Living Aurora while removing layout-affecting position changes and unnecessary offscreen rendering. Share viewport listeners and batch geometry reads; preserve reduced-motion and keyboard behavior.
- Build-time route shell and compressed initial JS/CSS budgets are now part of `npm run check`. See [delivery settings](DELIVERY.md) for hosting-level compression, cache headers, deep links and real 404 handling.

## Controlled before/after samples

Local production builds, cold Chromium browser, HTTP gzip for compressible assets, same route and viewport. Mobile: 390 CSS px, DPR 2, simulated 1.6 Mbps and 150 ms latency. Encoded response body totals measured at the local server; these are lab samples, not field measurements or promises about a visitor's network. Additional route-hero preloads were subsequently verified to select exactly the rendered responsive candidate with no duplicate request.

| Route | Before transfer | After transfer | Reduction | Before → after CLS |
|---|---:|---:|---:|---:|
| Home (mobile) | 717 KB | 495 KB | 31% | 0.0014 → 0.0188 |
| Products (mobile) | 558 KB | 441 KB | 21% | 1.2526 → 0.0001 |
| Solutions (mobile) | 587 KB | 473 KB | 19% | 1.2523 → 0 |
| About (mobile) | 447 KB | 329 KB | 26% | 1.2523 → 0 |
| Contact (mobile) | 384 KB | 274 KB | 29% | 1.2069 → 0 |
| Home (desktop) | 1,612 KB | 901 KB | 44% | 0.0279 → 0 |
| Products (desktop) | 822 KB | 520 KB | 37% | 0.0001 → 0 |

Home font requests: 10 → 4; compressed/encoded font body 176 → 105 KB. Initial shell JS+CSS (gzip-9): about 158 → 112 KiB. Hero sources and on-demand comparison sources were checked for native size selection, no blank state and retained composition. The 42 new image files provide alternative sizes rather than being loaded together. Individual paint timings were noisy in headless Chromium, and no claim is made about field LCP, INP, or real-world Lighthouse scores.

## Verification

- Frozen dependency install, TypeScript check, 58 unit tests, production build, nine route metadata shells, sitemap/robots and compressed route budgets.
- Independently exercised keyboard controls, dialogs and hash navigation, native scroll/back restoration, responsive comparison and role selection, explorer transitions, dropdown sizing, theme persistence, resized and reduced-motion behavior.
- Font parity checked across 120 real text-node geometries and 7,784 shaping comparisons; original font weights preserved.
- All original artwork bytes retained. Responsive candidates and critical image preloads checked with actual browser-selected URLs; no duplicate preload requests on the four main artwork routes.
- Responsive geometry matrix: all 378 combinations passed (nine routes × 21 viewports × both themes, 280 CSS px through 7680 × 4320 and portrait equivalents). No reported text/control overflow, missing meaningful artwork, background-coverage failures, or console exceptions. All 189 corresponding light/dark pairs matched in semantic heading content, controls, artwork and divider counts. Two headless resize waits were retried by direct navigation at the same viewport; the resulting layouts passed. This is emulated geometry, not physical-device testing.

No hosting/DNS or production deployment was performed. Demo and contact forms still validate locally and do not deliver submissions. Real-world field metrics and host caching/compression need to be verified against the eventual deployed site.

## 2026-12-31 Phase 1 follow-up

Baseline is the verified, undeployed reliability PR #69. This pass preserves all art bytes, layout, copy and typography. Small eligible shared chunks are inlined with a duplication bound; the inline boot logo is reused in the navbar and product preview; two offscreen team illustrations now load lazily. The existing font subsets and responsive art were retained, avoiding unnecessary recompression or type changes.

Controlled cold Chromium, disposable local gzip origin, immutable hashed-asset caching, new browser context per route. Mobile: 390 CSS px / DPR 2, 1.6 Mbps, 150 ms latency and CPU 2x; desktop: 1440 CSS px / DPR 1. Initial encoded network body, excluding memory-cache transfers, rounded to KiB. Laptop CPU timing is noisy; these are not field LCP/INP results or a CDN test. File naming was subsequently normalized without changing artwork or logic.

| Route | Mobile KiB before → after | Mobile requests before → after | Desktop KiB before → after | Desktop requests before → after |
|---|---:|---:|---:|---:|
| Home | 522 → 465 | 28 → 21 | 918 → 746 | 37 → 27 |
| Products | 470 → 443 | 21 → 15 | 548 → 443 | 22 → 15 |
| Solutions | 595 → 567 | 24 → 20 | 662 → 567 | 31 → 20 |
| About | 443 → 414 | 18 → 13 | 447 → 363 | 22 → 14 |
| Contact | 309 → 281 | 15 → 14 | 309 → 281 | 15 → 14 |
| Privacy | 301 → 272 | 12 → 10 | 301 → 272 | 12 → 10 |
| Terms | 301 → 272 | 12 → 10 | 301 → 272 | 12 → 10 |
| Cookies | 301 → 272 | 12 → 10 | 301 → 272 | 12 → 10 |

All 16 candidate visits completed without JavaScript exceptions, horizontal overflow, or broken completed images. The mobile homepage screenshot is byte-identical to baseline (SHA-256 begins 673993f78d5d). The home module preloads fell from nine to five in the experimental build, with no route/closed-dialog eager loading. The existing gzip JS/CSS gate remains enforced. The browser CI now covers all eight real routes in both device layouts/themes, includes whole-route body/request budgets and intentionally repeated CSS, artwork and entry-module failures. Traffic replay retains its 1,000 sessions, validating actual browser request counts rather than imposing a historical request floor.

Existing anonymous Web Vitals already distinguish apex/www. The optional PostHog SDK now reports at most one coarse delivery-health event per document when a first-party static asset or boot fails or the user explicitly retries. Only booleans and the sanitized current public route are sent; no raw failed URLs, form content, persistent identifiers, new vendors, or telemetry for privacy opt-outs. A document that cannot reach the server or initialize analytics cannot report itself, so failed-visitor rates are a lower bound. Review field metrics after an authorized deployment before drawing conclusions about p75 LCP/INP/CLS or Shecan/VPN reachability.

No hosting/DNS, deployment, paid tools, customer proof, form flow, design or business content changes. User requested review-only PRs.