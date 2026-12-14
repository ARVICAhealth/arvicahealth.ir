# ARVICA Health IR Studio

## Scope
- This repository is only for `arvicahealth.ir`. Do not change `arvicahealth.com`, patient systems, or other ARVICA products.
- This repository contains an approved static HTML/CSS/JS website. Preserve that stack; do not scaffold a replacement app or choose a permanent visual direction without approval. Do not publish, deploy, change DNS, or push without explicit authorization.
- Treat offerings, medical statements, audience, language strategy, brand assets, and visual identity as unknown unless verified or approved.

## Working method
- Before any Iran-site work, the lead and every subagent must read the relevant sections of `docs/ARVICA-IR-CONTEXT.md`. It is the source of truth for the `.ir` offering and public claims. It replaces the old layout lock while preserving the mockup's theme and style; existing privacy, approval, and test requirements remain in force.
- For every design request, automatically follow `.agents/skills/arvica-design-orchestrator/SKILL.md` and use only the relevant roles in `.codex/agents/`. Stop at its approval gate before UI edits.
- Use the Awwwards MCP only for public, curated reference discovery. Never give it private files, local previews, or private URLs; use references for inspiration, not cloning.
- Read `docs/tooling/TOOLKIT.md` and relevant design notes before selecting tools. Use actual available tool identifiers; never infer that a listed plugin is connected or authenticated.
- For a major new direction, clarify goals, inspect evidence, make three distinct concepts with previews, and wait for selection before production work. Small refinements and bug fixes do not need this cycle.
- Preserve approved decisions and user changes. Keep Git changes scoped. Do not push, publish, share externally, deploy, or perform destructive actions unless asked.
- Use MagicPath only when its connection, workspace authorization, and sharing scope are verified. Git is the production source of truth.
- Do not send repository contents, patient data, secrets, or confidential material to external services. No paid calls or new runtime dependencies during bootstrap.

## Quality
- Use factual, approved content; label unknowns. No fabricated statistics, testimonials, clinical claims, or product features.
- Verify relevant pages in a browser. Check keyboard use, semantics, focus, contrast, responsive layouts, motion preferences, and console/network errors.
- For Persian/English work, verify real localized content, `lang`/`dir`, logical CSS, mixed-script behavior, and mobile RTL/LTR.
- Prefer responsive semantic HTML, efficient media, simple motion, and accessible text alternatives for graphics. Never claim compliance or performance without evidence.
- Run scoped checks for changes; skip application tests while no application exists. Report unavailable tools and untested areas plainly.

## Routing
- New design: orchestrator → creative direction → approved preview → implementation → design QA.
- Diagram or scientific visual: infographic design → verify source and claims → responsive accessible visual → QA.
- Motion: motion design → reduced-motion fallback → browser/performance check.
- Persian/English changes: localization → brand guardian → responsive QA.
- UI bug or release review: inspect actual implementation → focused fix/review → browser verification; do not trigger unrelated redesign.

## Persistent records
- Read `docs/design/PROJECT-BRIEF.md`, `BRAND.md`, and `DESIGN-DECISIONS.md` for relevant work.
- For the staged approved-homepage handoff, also read `docs/design/MAGICPATH-HANDOFF.md` and inspect its reference images; keep its visual guidance distinct from verified product claims.
- Read `docs/tooling/INSTALLATION-STATUS.md` before relying on integrations; update it only when evidence changes.
- Follow the applicable skill output and report actual changes, tools, evidence, limitations, and decisions needed.
