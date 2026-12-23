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
