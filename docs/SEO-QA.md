# Phase 3: Persian search visibility and trust (2026-12-31)

## Scope and evidence
- Search Console domain property: `arvicahealth.ir` verified by opening the existing authorized account, read-only.
- Sitemap `https://arvicahealth.ir/sitemap.xml`: **Success**, submitted 29 Dec, last read 30 Dec, 8 discovered pages.
- Page indexing overview last updated 28 Dec: 0 indexed, 3 excluded (1 redirect, 2 crawled/not indexed). The individual URL Inspection was newer: homepage **URL is on Google**, crawled 31 Dec 00:49:06 via smartphone Googlebot; successful fetch, crawl/indexing allowed, declared and Google-selected canonical both apex homepage. Products URL inspection: **not indexed / URL unknown to Google**, no last crawl. Do not equate discovered sitemap URLs with indexed URLs.
- The public URL enumeration is unchanged; keep the sitemap's eight canonical apex URLs, the current robots exclusions and the 404 noindex; no DNS, hosting, URL structure or deployment changes.
- Primary buyer intent: نرم‌افزار آزمایشگاه، وب‌سایت آزمایشگاه، پذیرش آنلاین آزمایشگاه، دستیار هوشمند بیمار، پیگیری درخواست مراجعان. Focus on lab owners/managers. These are qualitative query themes, not measured keyword-volume claims. Avoid patient-only result lookup keywords and misleading LIS-replacement claims.

## Changes under review
- Unique Persian titles/descriptions and consistent canonical/social tags, genuine founder names, study subjects and approved illustrations.
- Informational summaries and contextual canonical links in HTML for all visitors when JS is unavailable or delivery fails. Existing React design and navigation remain.
- Organization, WebSite and canonical WebPage/AboutPage/ContactPage JSON-LD using actual public brand/logo, no ratings, certifications, prices, fabricated customers, or patient data. About founder data shares one published configuration; Error pages emit no structured data. JSON-LD is non-executable and does not loosen the boot-script CSP.
- Explain the already-approved discovery/configuration/staged rollout process and link to Solutions and Contact. One active laboratory is existing approved proof. A case study beyond this **requires founder confirmation** of modules used, problem, implementation and any measured evidence; do not identify a customer or infer outcomes.

## Verification and release
- Run existing build, unit and delivery checks; exercise direct route and SPA metadata, JSON-LD, no-JS links, CSP, responsive About and all routes.
- No indexing request or production configuration change before separate deployment approval. After an approved deployment, inspect the live canonical home, products, solutions, about and contact; submit indexing requests only where appropriate. Sitemap already registered; no need to duplicate it. Track indexing and search performance over following weeks, not a guaranteed ranking or immediate growth.
- Primary guidance: [Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), [sitemaps and SEO](https://developers.google.com/search/docs/fundamentals/get-started-developers).


## Local candidate verification
- 96/96 unit tests, TypeScript, production build, all route shell and gzip budget checks passed; release dry-run validated 175 files without external writes.
- 16 desktop/mobile cold Chromium route checks passed; all observed initial and below-fold request/byte samples under the approved budgets. Eight no-JavaScript page summaries, three real internal SPA navigation metadata checks, and 404 noindex/no JSON-LD passed; no unexpected CSP violations.
- Founder introduction already passed eight light/dark responsive combinations before this phase; approved full name and study fields verified in the final About candidate. Full GitHub CI remains the ship gate.
