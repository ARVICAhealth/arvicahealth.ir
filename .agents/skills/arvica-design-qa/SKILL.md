---
name: arvica-design-qa
description: Review rendered ARVICA pages for visual, responsive, accessibility, and interaction defects. Use after UI changes or on explicit design/release reviews; skip when no rendered page exists.
---

# Design QA
Input: changed page, approved reference, target viewports/locales, and available browser.
1. Capture the current page and compare with the approved target or baseline.
2. Inspect hierarchy, spacing, typography, clipping, contrast, responsive behavior, RTL/LTR, keyboard/focus, reduced motion, links/forms, console, and network errors as relevant.
3. Use browser automation only if actually available and appropriate. State the tested surface and viewports; do not imply untested widths passed.
4. Fix in-scope defects when asked to verify/fix; otherwise report prioritized findings with evidence.
5. Rerun relevant checks and provide screenshots or exact evidence, plus limitations.
