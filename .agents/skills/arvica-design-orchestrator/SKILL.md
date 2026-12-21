---
name: arvica-design-orchestrator
description: Route ARVICA website design, motion, diagram, localization, UI review, and frontend fix requests through the smallest relevant repo roles, approved tools, and review gates. Use for new sections, pages, layout directions or motion systems; skip for docs, refactors with no visual change, and one-line fixes (see the process table in AGENTS.md).
---

# ARVICA design orchestration

Use for website design, motion, diagram, localization, UI review, and frontend bug requests in this repository. The parent agent leads and owns decisions. Read `AGENTS.md`, `docs/STATE.md`, `docs/ARCHITECTURE.md`, `docs/tooling/INSTALLATION-STATUS.md`, `docs/tooling/TOOLKIT.md`, and the relevant approved records in `docs/design/` before selecting tools. Inspect the live repository instead of relying on historical project notes.

## 1. Discover

- Assign `repo-mapper` to inspect the current pages, routes, React/TypeScript/Vite components and configs, assets, design tokens, and relevant approved decisions. It is read-only.
- When public inspiration will help, assign `reference-scout` to search Awwwards' curated public references. Use it for inspiration, never cloning. Do not pass repository content, local previews, private files, or private URLs to Awwwards.
- The parent checks both reports against repository files and source pages before design begins. Record unknown brand, product, and medical claims as unknown.

## 2. Explore

- Assign `ui-designer` to use the `oil-ui` skill to compare new layout directions. For a major direction, prepare three distinct concepts with previews. The layout may change freely; preserve approved facts and identify assumptions.
- Assign a different `impeccable-reviewer` to check originality, readability, mobile behavior, and fidelity to the user's mockup theme and style. The reviewer returns `PASS`, `FIX`, or `BLOCKED` with evidence and never edits the design.

## 3. Plan motion and pause

- Assign `interaction-planner` to use Stageshow for fictional product demos with synthetic content and Better Motion for site interactions. Add Diagram Design only when the workflow needs a diagram; use it as a skill, not an MCP server.
- Assign a separate `accessibility-motion-reviewer` to check the plan for keyboard use, touch alternatives, and reduced motion.
- Stop for the user's approval before changing the UI. Do not begin implementation before approval.

## 4. Build and review

- After approval, assign one `frontend-builder` as the sole owner of shared frontend edits (`src/`, `index.html`, `public/`). Keep the existing React/TypeScript/Vite/Tailwind stack and do not add site runtime dependencies.
- Have a separate `impeccable-reviewer` inspect the rendered result. Have `unslop-reviewer` independently check layout and copy for generic or invented material. Reviewers do not edit.

## 5. Verify

- `browser-qa` and `performance-reviewer` independently inspect the integrated build. Cover all eight routes in Persian RTL, light and dark themes, at 320, 390, 768, and 1440 px (64 route/theme/viewport combinations; for a change limited to some pages, cover those pages plus the home page).
- Check keyboard and touch use, semantic structure, focus, contrast, links, interactions, reduced motion, browser console and network errors, page load, and layout shift. Measure actual performance; do not infer scores.
- Then run `npm run check` (lint, unit tests and build). Report each result. Mark unavailable or unrun checks as unrun, never as passed.

## Review and delegation rules

- Use only roles needed for a smaller task, while keeping an independent reviewer for every affected gate.
- Keep at most two subagents active. No subagent may delegate or spawn another agent. Only the frontend builder edits shared frontend files.
- At every gate, a reviewer who did not do the work returns `PASS`, `FIX`, or `BLOCKED`, with evidence and the owner for any fix.
- A `FIX` goes back to the same owner and is retested by the same independent reviewer. After two failed fixes, stop and report `BLOCKED` with the evidence.
- Do not install plugins, hooks, paid tools, or website runtime dependencies. Do not run tool installers or update scripts. Keep tool caches under `.codex/cache/`; when using the Impeccable CLI, set `IMPECCABLE_HOME` to `.codex/cache/impeccable` for that process so its verified engine cache stays in this repository.
- Use browser and helper scripts only for the requested public or local synthetic material. Do not launch Diagram Design's optional MCP helper or run its issue-reporting script.
