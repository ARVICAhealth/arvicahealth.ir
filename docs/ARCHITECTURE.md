# Architecture and editing guide

Where everything lives. Keep this file in sync when you add, move or remove a page, section, config or asset folder.

## App shell and routing

- `index.html` — RTL document shell (`lang="fa"`, `dir="rtl"`), favicon and default meta tags. Mounts `src/main.tsx`.
- `src/main.tsx` — React entry; imports `App` and then `src/index.css` (global styles, Tailwind, theme tokens).
- `src/App.tsx` — the app shell: theme state (light default, `?theme=`), viewport and artboard scale, client-side routing via `history.pushState`, the shared page background, the shared `Navbar`, `SiteFooter`, and the `DemoModal` / `ProductDetailModal` dialogs. It renders one page per route.
- `src/config/sitePages.ts` — route ids (`SITE_PAGE_IDS`), paths, `resolveSitePage()` and the browser tab title for each route (`SITE_PAGE_TITLES`). Add a route here first.
- `src/pages/HomePage.tsx` — the `/` route: hero (desktop artboard and tablet/mobile layouts), product ecosystem, solutions, character team, FAQ.
- Other routes reuse sections or page components directly from `App.tsx`: `/products/` → `ProductEcosystemSection`, `/solutions/` → `SolutionsTransformationSection`, `/about/` → `components/AboutPage.tsx`, `/contact/` → `components/ContactPage.tsx`, `/privacy/` `/terms/` `/cookies/` → `components/LegalPage.tsx`.
- CSS: Tailwind utility classes plus `src/index.css` and four component stylesheets (`SolutionsHeader.css`, `CharacterTeamSection.css`, `SiteFooter.css`, `AboutPage.css`). Their order in the bundle follows import order in `App.tsx`; keep the `HomePage` import where it is.
- Tests: `src/config/*.test.ts` (node:test). Run with `npm run test`.

## Products page (`/products/`)

- `src/components/ProductsPage.tsx` + `ProductsPage.css` — "Lab Orbit" (concept C, 2026-12-21), built the About-page way: each section has its own artwork regenerated from the approved concept image (same characters, angles, feet, glass and ring weight); only the Persian copy is HTML.
- Artwork in `src/assets/products/lab-orbit/`: `orbit-hero`, `lab-platform`, `assistant-crew` (1000/640), `orbit-solo`, `orbit-bundle` (700/420), `plus-arrow`, `night-band` (2000/1200). Transparent layers were matted against their generated background so glass and shadows stay soft.
- The coral technician orb is the fourth agent (it replaces the concept's duplicate characters).
- Responsive: art scales fluidly and bleeds off the edge on desktop; below 1024 px it stacks above the copy; the night band crops around the eclipse and the copy moves above it below 1280 px. Dark mode adds a soft lavender stage light behind the art.
- The home page still uses `ProductEcosystemSection`; the product detail modal (`#products/...`) is unchanged.

## Solutions page (`/solutions/`)

- `src/components/SolutionsPage.tsx` + `SolutionsPage.css` — "Four Islands" (concept C, 2026-12-21). Lavender sky with drifting clouds; four floating glass islands (diagnostic lab, hospital, clinic, lab network) joined by animated SVG light bridges. Clicking an island or tab opens the explorer: the island large, an intro, a «امروز / با آرویکا» switch over the challenges and the path, related modules and agent roles. Then three steps on a light bridge, the fixed principles, benefits for the selected center, and a cloud-bank CTA.
- Data: `INDUSTRY_SOLUTIONS` / `INDUSTRY_TABS` in `src/config/solutionsConfig.ts`; extra page copy in `src/config/solutionsPageContent.ts`.
- Art: `src/assets/solutions/islands/` — each island, cloud and 3D icon is its own transparent WebP.
- The home page still uses `SolutionsTransformationSection` (before/after slider); it is no longer rendered on `/solutions/`.

## About page (`/about/`)

- `src/components/AboutPage.tsx` + `AboutPage.css` — "Lab From Above" design (approved concept B, 2026-12-21): top-down petri-dish hero, two viewpoint dishes (biology / technology) joined by a flowing connector, and a vision "lab bench" with three stations and the blue mascot gliding along the track.
- Artwork: `src/assets/about/lab-from-above/` — separate transparent WebP dishes in two sizes each (`dish-hero`, `dish-biology`, `dish-technology`); the rover reuses `src/assets/hero/mascot-blue.webp`.
- Motion: scroll reveal (`data-about-reveal`), slow dish float, orbit rings, connector flow, track fill and rover travel; all off under `prefers-reduced-motion` and `?static=1`.

## Hero

### Modular File Structure

- `src/config/heroConfig.ts`: Centralized tokens, brand colors (light/dark), navigation links, mascot coordinates, eye blink offsets, parallax depth factors, console & platform bounding boxes.
- `src/config/heroLayout.ts`: Pure coordinate conversion (`rectToPercent`), viewport artboard scaling (`computeArtboardScale`), cursor parallax normalization, and Persian demo form validation.
- `src/components/Navbar.tsx`: Frosted glass pill navbar, `ArvicaLogoMark`, `ARVICA Health` wordmark, RTL links, theme switch, Demo CTA button, and circular mobile menu reveal. Menu state is local to Navbar; `Navbar.css` animates the background scale and content opacity/translation without a viewport backdrop blur.
- `src/components/HeroContent.tsx`: Persian RTL headline with curved SVG brush underlines, supporting paragraph, Demo CTA button, and `ScrollIndicator`.
- `src/components/ScientificBackground.tsx`: 7 independent background layers (gradient mesh, volumetric light shafts, molecular networks, microscope & test-tube rack silhouettes, DNA double helices, floating spheres, bottom waves).
- `src/components/hero3d/`:
  - `HeroCluster3D.tsx`: Orchestrator stage for all 3D layers.
  - `MascotCharacter.tsx`: Individual character wrapper with independent `transform-origin`, floating keyframes, dual-eyelid blinking shutters, dynamic contact shadow, and hover/parallax controls.
  - `CentralConsole.tsx`: Central ARVICA lab console with independent glowing flask aura and contact shadow.
  - `CircularPlatform.tsx`: 3D circular platform disc, SVG glowing orbital rings, and orbiting 3D spheres.
  - `DecorativeLeaves.tsx`: Dual translucent SVG botanical leaves with independent sway.
  - `FloatingInterfaces.tsx`: Three 3D-perspective frosted glass SVG cards (test tubes, checklist, analytics bar chart).
- `src/components/DemoModal.tsx`: Responsive, localized demo request form dialog. `src/config/demoRequest.ts` contains its form data and validation helpers.

## Transparent 3D Assets (`src/assets/hero/`)

- `mascot-blue.webp`
- `mascot-green.webp`
- `mascot-purple.webp`
- `central-console.webp`
- `circular-platform.webp`

## Animation & Static Reference Controls

- **Deterministic Static Reference Mode**: Append `?static=1` to the URL (e.g., `http://localhost:3000/?static=1`) to apply `.is-static`, freeze all CSS animations, disable blinking timers, and zero out cursor parallax for pixel-exact screenshot comparison.
- **Theme Preview**: Append `?theme=dark` or toggle the navbar sun/moon switch.
- **Per-Element Motion**: Edit `floatDurationSec`, `floatDelaySec`, `floatAmplitudePx`, `parallax`, and `eyes.blinkIntervalMs` in `src/config/heroConfig.ts`.

## Product Ecosystem Showcase (`src/components/ecosystem/`)

- `src/config/ecosystemConfig.ts`: Centralized configuration for the `1774 × 446` desktop reference artboard, header copy, `ARVICA Lab` and `AI Agents` product cards, cycling chat messages, KPI metrics, animation timings (`ECOSYSTEM_ANIMATION_CONFIG`), and hash route helpers (`#products/arvica-lab`, `#products/ai-agents`).
- `src/components/ecosystem/ProductEcosystemSection.tsx`: Responsive fluid grid with intrinsically sized cards and `IntersectionObserver` gating decorative motion only, plus mobile vertical flow (`ARVICA Lab` → vertical connector → `AI Agents`).
- `src/components/ecosystem/EcosystemBackground.tsx`: Multi-radial light/dark backdrop, top-left hexagonal molecular network, sweeping curves, bottom-left tilted DNA fragment, far-right vertical DNA double helix, and floating spheres.
- `src/components/ecosystem/SectionHeader.tsx`: Editable `محصولات ARVICA` pill badge, headline, and description.
- `src/components/ecosystem/EcosystemConnector.tsx`: Central glowing ARVICA core, glass ring, rotating orbital ring, and animated energy strands (`horizontal` on desktop, `vertical` on mobile).
- `src/components/ecosystem/ProductCard.tsx`: Reusable glassmorphism card with independent aspect-ratio artwork frame, content-driven height, checkmark list and theme-aware `بیشتر بدانید` CTA button.
- `src/components/ecosystem/AgentIllustrationScene.tsx`: Green & Purple mascots with blinking eyes, botanical leaves, tilted frosted-glass Chat UI with cycling bubbles, and floating Chat/Sparkle squircles.
- `src/components/ecosystem/DashboardIllustrationScene.tsx`: Blue headset mascot with curved happy-eye expression, tilted metallic laptop dashboard with animated KPI cards and wave area chart, plus floating Flask and Analytics tiles.
- `src/components/ecosystem/ProductDetailModal.tsx`: Interactive product detail dialog triggered by card CTA buttons or URL hash navigation.

## Solutions Transformation Section (`src/components/solutions/`)

- `src/config/solutionsConfig.ts`: Centralized configuration for the `1672 × 861` desktop artboard, header copy, 4 industry tab definitions (`diagnostic-labs`, `hospitals`, `clinics`, `lab-networks`), aligned WebP scene pairs, foreground overlay coordinates (`wallSign`, `dashboardScreen`, `beforeScreen`, `mascot`, `signalCard`), before/after comparison lists, qualitative benefit cards (with optional `verifiedMetric` extension slot), animation timings (`SOLUTIONS_ANIMATION_CONFIG`), and pure slider math helpers (`clampSliderPercent`, `stepSliderByKey`, `computeSectionScale`).
- `src/components/solutions/SolutionsTransformationSection.tsx`: Responsive container (`desktop` proportional `1672 × 861` scaling, `tablet`, `mobile`), image preloading, and `IntersectionObserver` animation/discovery gating.
- `src/components/solutions/SolutionsBackground.tsx`: Seamless light/dark gradient mesh, sweeping curves, top-left hexagonal molecular network, top-right DNA helix, and ambient floating orb particles.
- `src/components/solutions/SolutionsHeader.tsx`: `راهکارها` glass pill badge, Persian headline (`تفاوت را با ARVICA تجربه کنید`) with independent curved purple SVG brush underline, and subtitle.
- `src/components/solutions/IndustrySelector.tsx`: Accessible `role="tablist"` with 4 pill tabs, RTL keyboard navigation (`ArrowLeft`/`ArrowRight`/`Home`/`End`), and 2×2 responsive mobile grid.
- `src/components/solutions/TransformationComparison.tsx`: Hardware-accelerated `clip-path` + CSS `--split-pct` comparison viewport (`1342 × 424` desktop), 60fps pointer dragging without React re-renders, click-to-jump positioning, `role="slider"` keyboard access, one-time discovery sweep (`42% -> 65% -> 42%`), and mobile stacked panels.
- `src/components/solutions/ComparisonSceneLayers.tsx`: Independent `BeforeSceneLayer` (aligned WebP + legacy monochrome spreadsheet monitor overlay) and `AfterSceneLayer` (aligned WebP + glowing `ARVICA Health` wall emblem + live animated `ARVICA` monitor dashboard + floating signal card + blinking `mascot-blue.webp` + ambient particles).
- `src/components/solutions/SolutionInfoPanels.tsx`: Overlapping glassmorphism `قبل از ARVICA` and `با ARVICA` cards with animated list transitions.
- `src/components/solutions/BenefitCards.tsx`: Four qualitative outcome cards (`2×2` mobile, `4-col` desktop) with icon squircles and optional `verifiedMetric` support.

### Solutions Scene Assets (`public/assets/solutions/`)

- `lab-before-arvica-v3.webp` & `lab-after-arvica-v3.webp`
- `hospital-before-arvica.webp` & `hospital-after-arvica.webp`
- `clinics-before-arvica.webp` & `clinics-after-arvica.webp`
- `network-before-arvica.webp` & `network-after-arvica.webp`

### Interactive & QA Query Controls

- `?split=20` or `?split=75`: Override the initial before/after slider percentage (`0–100`, default `42`).
- `?faq=what-is-arvica|ai-workflow|pricing|demo-request|none`: Pre-expand a specific FAQ item (`ai-workflow` by default, or `none` to start collapsed).
- `?static=1`: Freeze CSS/timer animations and discovery sweep for deterministic screenshot comparison.
- `?theme=dark`: Launch directly in Dark Mode.

## Character Team Section (`src/components/CharacterTeamSection.tsx`)

- Presents the three ARVICA characters as a responsive team section with separate character and laboratory-prop assets in `src/assets/team/`.

## Site Footer (`src/components/footer/SiteFooter.tsx`)

- Responsive Persian RTL footer with themed background, grouped navigation, social links, and newsletter form UI.

## Interactive FAQ Section (`src/components/faq/`)

- `src/config/faqConfig.ts`: Centralized dimensions (`FAQ_REF_WIDTH=1774`, `FAQ_REF_HEIGHT=440`), `FAQ_DEFAULT_ACTIVE_ID=null (all questions collapsed unless explicitly selected)`, `FAQ_ANIMATION_CONFIG`, `FAQ_HEADER_CONTENT`, `FAQ_ITEMS` (per-question copy, hand asset, held object asset, emergence side, gesture timings, and theme lighting effects), and pure accordion/scaling helpers (`toggleFaqItem`, `stepFaqItemByKey`, `resolveFaqParam`, `computeHandHorizontalScale`, `computeFaqSectionScale`).
- `src/components/faq/FAQSection.tsx`: Responsive section orchestrator (`id="faq"`) with `IntersectionObserver` animation gating, `prefers-reduced-motion` support, proportional `1774 × 440` desktop artboard scaling, and tablet/mobile flow.
- `src/components/faq/FAQBackground.tsx`: Light lavender & dark deep-navy gradient backdrop, sweeping curves & luminous ridges, left hexagonal molecular network, and right vertical DNA double helix.
- `src/components/faq/FAQHeader.tsx`: Centered `سوالات متداول` pill badge, gradient heading (`پاسخ به سوالات شما`), and `آنچه درباره ARVICA بیشتر می‌خواهید بدانید.` subtitle.
- `src/components/faq/FAQAccordion.tsx`: Single-expanded accordion manager with `ArrowUp`/`ArrowDown`/`Home`/`End` keyboard navigation.
- `src/components/faq/FAQItem.tsx`: Individual glassmorphism FAQ card with smooth grid-row expansion, icon hover micro-interaction, and optional CTA link (`ثبت درخواست دمو` / `هماهنگی مشاوره`).
- `src/components/faq/AnimatedRoboticHand.tsx`: Exterior card-edge emergence choreography (`RoboticWristConnector`, clipped slide stage, `QuestionSpecificObject`, `DecorativeMotionLines`, `LightingEffects`), clean timeout cancellation on rapid switching, and responsive tablet/mobile sizing & corner placement.

### FAQ Transparent Assets (`src/assets/faq/`)

- `hands/blue-robotic-hand.webp`, `hands/purple-robotic-hand.webp`, `hands/green-robotic-hand.webp`
- `objects/arvica-symbol.webp`, `objects/ai-processor.webp`, `objects/calculator.webp`, `objects/calendar.webp`, `objects/confirmation-check.webp`


## Assets and performance (Dec 2026)
- Import every image from `src/assets` (or use `new URL('../assets/x.webp', import.meta.url)` in plain config files) so the build hashes and caches it. Raw `/src/assets/...` URLs are no longer copied into `dist`.
- Ship WebP at about 2x the largest displayed size, with `srcSet` variants for large art.
- Inner pages (Products, Solutions, About, Contact, legal) are lazy-loaded; Home stays in the main bundle.
- `public/robots.txt`, `public/sitemap.xml` and `public/assets/social/og-image-cta.jpg` back the SEO and share tags in `index.html`. The previous `public/og-image.jpg` remains available for compatibility.
