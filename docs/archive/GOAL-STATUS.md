> **Historical — do not follow.** Written for the earlier static HTML/CSS/JS site (replaced by the React/Vite app on 2026-12-19). File paths and instructions here no longer match the code. Current state: `docs/STATE.md`; current code map: `docs/ARCHITECTURE.md`.

# Approved homepage Goal 1 — implementation status

Updated 2026-12-12. The approved desktop and mobile reference crops are preserved under `artifacts/visual/reference/`. The live site is the production source for this local task; no MagicPath canvas or screenshot is used as the webpage.

## Delivery

- Built the shared responsive `.ir` homepage in semantic HTML, CSS, and JavaScript, with no runtime dependencies.
- Applied the confirmed Persian brand name «سلامت هوشمند آرویکا» to the header/footer identity, page title, metadata and accessible link names.
- Added an accessible light/dark toggle. Light remains the initial default; selection persists locally and updates the browser theme color.
- Implemented the eight reference zones in order: navigation, hero, products, solutions, how it works, design principles, conversion banner, and footer.
- Used the approved generic product names «پلتفرم دیجیتال آزمایشگاه» and «دستیارهای هوشمند آزمایشگاه». Kept patient, reception, and manager roles; did not present NanoLab as an ARVICA product or LIS.
- Added separate local character assets, trio artwork, and a transparent laboratory hero illustration. Replaced the conversion-banner trio with an optimized teaser image showing all three established agents plus two newly differentiated teammates around a veiled conceptual lab-product core, following the owner's browser comment. The added teammates/product imagery is illustrative; no new product capabilities are claimed. The discarded petal, wing, and fur motifs are absent. A synthetic dashboard replaces the source screenshot containing customer data.
- Added brief, distinct scroll-entry motion for the header, each homepage section, and footer, with staggered character movement. Effects use opacity/transform only, play once, and are skipped for reduced-motion users; they do not change layout or hide content.
- Added low-opacity violet, blue, teal, and coral ambient tints sampled from the character artwork while preserving the approved pale page palette. These refinements are limited to this homepage and do not establish a permanent brand palette.
- Added a local Vazirmatn font, RTL-aware layout, responsive navigation, accessible native dialog, product details, role demos, and a validated no-send request form. No form values are stored or sent.

## Visual evidence and gap log

| Check | Evidence | Severity / status |
|---|---|---|
| Desktop composition and section order | `artifacts/visual/screenshots/homepage-1440.png` | Major visual review complete; matches the approved layout hierarchy and pale palette. |
| Tablet reflow | `artifacts/visual/screenshots/homepage-768.png` | Verified at 768px; two-column hero and product cards remain readable. |
| Mobile composition | `artifacts/visual/screenshots/homepage-390.png` | Verified at 390px; stacked hero, full-width CTAs, cards, role flow, and footer fit. |
| Additional viewport widths | Browser checks at 320, 375, 390, 430, 768, 1024, 1280, 1440, and 1920px | No visible clipping. A 3px `scrollWidth` delta appeared at 1024px while the body clips horizontal overflow; no visible edge defect in the browser render. Low severity. |
| Images and font | Full-page capture verified all four page images decoded and Vazirmatn loaded | Pass. Screenshots were captured with reduced-motion emulation and exact page-height clips. |
| Character fidelity | Hero, patient, reception, manager, and trio artwork inspected against approved lineup | Pass for role, color, silhouette, and props; hero artwork is a generated reconstruction rather than an exported MagicPath asset. |
| Image quality | All local character and illustration assets reviewed; key WebP assets are 539–2172px wide and 69–326 KB | Pass for visual clarity and resolution at rendered sizes; PNG originals remain available where provided. |
| Ambient color and composition | Updated full-page 1440px and 390px captures reviewed against the approved pale reference | Pass for section order and RTL layout; added glows remain low-opacity. |
| Section motion | One-shot, section-specific CSS animations are implemented; static screenshot run emulates reduced motion | Dynamic scroll-entry browser review after the latest motion expansion is pending. |
| Official Persian brand name | Header, footer, page title, metadata and accessible names use «سلامت هوشمند آرویکا» | Pass. |
| Light/dark modes | Browser review at desktop and mobile; toggle state and selected appearance survived page reload; dark request dialog inspected | Pass. Light remains the default to match the approved image. |
| New conversion-banner illustration | `assets/illustrations/next-product-team.webp`, generated with the existing three local character assets as references | Pass visually reviewed; transparent WebP is 1562×1007 and 291 KB. Two new accessory variants are intentionally distinct; the central product remains abstract. |
| MagicPath synchronization | Read-only request to existing project `482134546494664704` returned `EXTERNAL_AGENT_API_QUOTA_EXCEEDED` (50/50 user quota) | Blocked. No paid upgrade attempted. Retry after quota restoration. |

## Interaction and accessibility checks

- Mobile menu opens and closes by tap and Escape, closes after section selection, updates its accessible name, and exposes correct expanded state.
- Light/dark mode is implemented with an announced toggle button and local preference. Browser review covered desktop, 390px mobile, a 320px narrow header, reload persistence, and a dark-mode request dialog.
- Product-detail panels and the conceptual demo dialog open and close; Escape restores focus to the invoking control.
- Patient Q&A shows safe informational text and human escalation. Reception review actions change local demo state only. Manager periods show clearly synthetic values.
- Request form required fields validate; successful completion states that nothing is stored or sent. No patient medical data is requested.
- `lang="fa"`, `dir="rtl"`, semantic landmarks/headings, meaningful image alternatives, visible focus styles, labeled fields, reduced-motion CSS, and 44px-class primary controls are present.
- Selected small text colors were darkened for readability. No automated WCAG scan or full AA conformance assessment was performed; this record does not claim certification.

## Engineering verification

- `npm run lint` — pass after the ambient and motion changes; syntax checked for six JavaScript files.
- `npm test` — pass; eight local assets and all in-page anchors resolve.
- `npm run build` — pass; static output written to ignored `dist/`.
- `npm run capture:visual` — pass after the latest changes; full-page 390/768/1440 captures saved, images decoded, Vazirmatn loaded, and widths 320/375/390/430/768/1024/1280/1440/1920 checked. A 3px `scrollWidth` delta remains at 1024px with no visible clipping.
- Browser console error log — empty during the previous live browser review; recheck after the latest section-motion expansion is pending.
- Local dev server remains running at `http://127.0.0.1:5173` for review.

## Scope and remaining limitation

No deployment, publication, DNS edit, paid service, `.com` work, or production data connection occurred. The marketing form is intentionally a local simulation. The remaining local verification is live browser review of the expanded section motion and ambient colors. MagicPath sync remains blocked until its existing account quota is restored.
