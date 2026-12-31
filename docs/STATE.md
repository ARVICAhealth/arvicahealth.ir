# Project state

_Rewrite this file (don't append) whenever the project's state changes. Last updated: 2026-12-31._

## Where things stand
- **Site:** React 19 + TypeScript + Vite + Tailwind app in `src/`, canonical in `ARVICAhealth/arvicahealth.ir` on `master` since 2026-12-19.
- **Pages built:** Home (hero, product ecosystem, solutions before/after, character team, FAQ), Products, Solutions, About, Contact, Privacy, Terms, Cookies, and a not-found page.
 - **Deployment:** HiData is the sole origin; Cloudflare www is an edge CDN proxy. The release workflow uploads once to HiData and verifies both URLs; see [deployment](DEPLOYMENT.md).
- **Forms:** contact and demo submission use a dedicated inquiry API, routed only to the verified shared business inbox info@arvicahealth.ir, with rate limiting, privacy-safe technical metadata, and a best-effort branded confirmation email. See [inquiry delivery](INQUIRY-DELIVERY.md). No patient data is requested.
- **Analytics:** Cloudflare Web Analytics uses separate manual site identifiers for the apex and www; privacy signals disable its optional cookie-free beacon. Optional PostHog cookieless public website analytics is configured separately via deployment environment variables; no session replay, form capture, or identified profiles. Cloudflare remains enabled.
- **Legal:** Persian privacy, website terms and cookie guidance reflect the actual public site, inquiry metadata, providers, optional analytics and medical boundaries; formal contract terms and legal review remain separate.
- **Data:** all dashboards, chats and KPIs in the UI are synthetic.
- **Checks:** `npm run check` (lint + 60 unit tests + build + delivery checks) passes as of 2026-12-24.

## Recent changes
- 2026-12-31 — Phase 1 performance pass: fewer independent static transfers, reuse inline brand artwork, defer offscreen decoration, whole-route/browser failure gates and privacy-safe coarse delivery diagnostics. Controlled 16-route/device comparison passed; desktop home initial payload 918 to 746 KiB and mobile 522 to 465 KiB. Visual/content unchanged. Review-only changes.
- 2026-12-31 — Shecan regression: www transport reset public CSS/JS and images while the direct origin loaded. Added bounded static artwork/CSS retries, first-party canonical recovery on explicit page retry, plain fallback summaries on all routes, and cross-platform test-script quoting. No DNS, deployment architecture, inquiry or design changes.
- 2026-12-23 — Owner-approved site-wide performance optimization: responsive image candidates, route-aware loading and static delivery metadata, stable Aurora geometry, variable Persian fonts, batched viewport/rendering work and regression budgets. See [performance QA](PERFORMANCE-QA.md).
- 2026-12-23 — Site-wide responsive and interaction audit, with page-level repairs, contrast and focus fixes, original artwork preserved, and bounded large-display sizing. See [responsive audit](RESPONSIVE-QA.md).
- 2026-12-23 — Owner-approved signature typography and controls: one cursor-responsive hero accent per page, RTL gradient underlines, readable whole-phrase entrances, consistent Vazirmatn hierarchy, shared CTA/secondary/link and icon motion, sliding navigation and product selection highlights. Mouse effects do not run on touch or reduced-motion/static previews.
- 2026-12-23 — Owner-approved site-wide motion and UX refinements: native scrolling and route history restoration, shorter reveals, offscreen decorative loop suspension, Product sticky section navigation, selected Solutions map paths and crossfades, About energy connection and progressive milestones, accessible contact validation. Form delivery remains unconnected.
- 2026-12-23 — Owner-approved Living Aurora: one adaptive light/dark optical field across all routes, CSS-only ambient motion paused offscreen/when hidden, reduced-motion fallback, transparent comparison and Solutions backgrounds.
- 2026-12-23 — PR #28: product comparison, interactive illustrative workspace and medium-screen spacing approved and merged.
- 2026-12-21 — Products page redesigned ("Lab Orbit") with a fourth technician assistant mascot; subsequently approved and refined.
- 2026-12-21 — About page redesigned ("Lab From Above"), verified 320–1920 px in light and dark.
- 2026-12-21 — Repo/agent cleanup, no visual change: rewrote `AGENTS.md`, added docs index, this file, `CLAUDE.md`/`GEMINI.md` pointers; moved static-era docs to `docs/archive/`; moved the home page out of `App.tsx` into `src/pages/HomePage.tsx`; centralized route ids and page titles in `src/config/sitePages.ts`; added `test` and `check` scripts; removed unused `@google/genai`, `express`, `dotenv` and `.env.example`. Verified identical CSS bundle and identical server-rendered home HTML before/after.
- 2026-12-20 — Site content refinement for contact and about pages (PR #3).

## Open items
- Monitor inquiry delivery and quotas; keep credentials restricted and never store patient data.
- Continue browser QA for new changes. Living Aurora was checked on all nine routes at 390px and 1440px in both themes; physical-device performance remains unmeasured.
- Further refactors worth doing later, each needing a visual check: split `Navbar.tsx` (~560 lines) and `DemoModal.tsx` (~455); move Persian copy into one content module with claim tags.
- `metadata.json` and the `DISABLE_HMR` handling in `vite.config.ts` exist for Google AI Studio editing. Keep them while AI Studio is used.
- `.codex/config.toml` (Awwwards MCP) is not in the repo; tooling docs describe it as local setup.
