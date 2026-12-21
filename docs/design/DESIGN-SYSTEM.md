# Design system

Status: tokens come from the user-approved homepage image (2026-12-11) and were carried into the React/Vite site. They are page-level tokens, not a permanent, signed-off ARVICA brand palette; reconfirm before using them for other brand material.

## Where tokens live
- `src/index.css` — global theme variables (for example `--hero-ink-primary`, `--hero-accent-purple`), light and dark values, font stacks (`--font-persian` = Vazirmatn, `--font-latin` = Plus Jakarta Sans), Tailwind setup.
- `src/config/heroConfig.ts` — hero colors per theme, mascot positions, motion timings.
- Section configs in `src/config/` (`ecosystemConfig.ts`, `solutionsConfig.ts`, `faqConfig.ts`) — section-level sizes, timings and copy.
- Component stylesheets: `SolutionsHeader.css`, `CharacterTeamSection.css` (team `--team-*` variables), `SiteFooter.css`, `AboutPage.css`.

## Character of the system
Near-white lavender surfaces, navy text, muted supporting text, restrained violet accents with low-opacity blue, teal and coral ambient tints from the character artwork. Locally hosted Vazirmatn, CSS logical properties, responsive layouts, visible focus states and reduced-motion fallbacks. Light theme is the default; dark is a persistent toggle.
