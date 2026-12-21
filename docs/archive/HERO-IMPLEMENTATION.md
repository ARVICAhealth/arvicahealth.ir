> **Historical — do not follow.** Written for the earlier static HTML/CSS/JS site (replaced by the React/Vite app on 2026-12-19). File paths and instructions here no longer match the code. Current state: `docs/STATE.md`; current code map: `docs/ARCHITECTURE.md`.

# Hero implementation notes

## Reference and scope

The latest user clarification makes the attached `image-1.png` (800×1750) the sole composition target. It shows a complete desktop page beside a framed phone view. In `800×1750` tall-viewport mode, the page renders that two-device composition, with the phone preview loading the same page in a compact mobile layout. At ordinary desktop and phone viewports, the page behaves as a responsive site without the comparison frame. `01-approved-character-hero.png` is not used as a layout target.

The reference supplies visual direction. Public wording follows the Iran context brief. The page uses the generic product categories, keeps capability availability conditional, and labels the artwork and demo as conceptual. The demo is local only and never sends or stores input.

## Edit map

- `index.html` holds navigation, Persian RTL copy, scene layers, full-page sections, controls, footer, and dialog markup.
- `src/styles.css` holds page-scoped colors, responsive full-page composition, the 800×1750 two-device view, separate character/console/card wrappers, themes, focus states, and reduced-motion behavior.
- `src/app.js` handles theme persistence, mobile navigation, the local preview dialog, deterministic `?static=1` mode, and phone/composite layout selection.
- `assets/characters/agent-lineup.png` is the transparent three-character source sprite. Independent `.agent` wrappers expose each character's position and transform separately.
- `assets/fonts/` contains the locally served Vazirmatn variable font and its OFL license.

## Boundaries

The central laboratory console, dashboard sketches, and floating interface cards are editable CSS/HTML constructions. Complex source lighting and details are approximated. The role scene reuses the approved transparent character lineup and is not three newly generated character files. The screenshot provides no dark-mode target, so dark mode adapts the same layout and palette. No backend or verified demo destination is configured.
