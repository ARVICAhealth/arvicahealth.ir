# ARVICA Health IR — agent instructions

Read this file first. It is short on purpose; details live in the docs it points to.

## What this is
- The Persian-first (RTL) marketing site for **ARVICA Health · سلامت هوشمند آرویکا** at `arvicahealth.ir`.
- It sells two things to Iranian lab owners/managers (clinics second): the **Digital Laboratory Platform** and role-specific **Lab AI Assistants** (patient, reception, manager). Main conversion: «درخواست دمو».
- This repo is only for `arvicahealth.ir`. Never touch `arvicahealth.com`, customer systems, hosting or DNS.

## Stack and commands
React 19 + TypeScript + Vite + Tailwind 4. Package manager: **bun** (`bun.lock`); npm scripts work too.

| Command | Does |
|---|---|
| `bun install` | Install dependencies from the lockfile |
| `npm run dev` | Dev server on port 3000 |
| `npm run lint` | Type check (`tsc --noEmit`) |
| `npm run test` | Unit tests (`src/**/*.test.ts`, node:test via tsx) |
| `npm run build` | Production build to `dist/` |
| `npm run check` | lint + test + build — run before every commit |

Routes (`src/config/sitePages.ts`): `/`, `/products/`, `/solutions/`, `/about/`, `/contact/`, `/privacy/`, `/terms/`, `/cookies/`.

## Read order
1. `docs/STATE.md` — where the project is now and what's next.
2. `docs/ARVICA-IR-CONTEXT.md` — **source of truth** for offering, audience, claims and copy rules. Read the sections relevant to your task.
3. `docs/ARCHITECTURE.md` — where each page, section, config and asset lives.
4. `docs/design/DESIGN-DECISIONS.md` — dated, approved decisions. Don't reopen a settled one.
5. `docs/README.md` — index of every other doc and whether it is current or historical. Never follow anything in `docs/archive/`.

## Hard rules
- **No invented facts.** No statistics, testimonials, customer names, certifications, clinical claims or features that aren't approved in the context doc. Proof is limited to the anonymous «در حال استفاده در یک آزمایشگاه فعال». Label unknowns.
- **Demo/contact forms send nothing** until a business email is verified. Never show "sent", never wire a guessed address or third-party service. Collect no patient data.
- **Don't push, merge, deploy, publish or change DNS** unless the owner explicitly asks in the current session.
- **No new runtime dependencies, paid services or tool installs** without approval.
- **Nothing private leaves the repo.** Don't send repo content, previews or confidential facts to external services (Awwwards MCP is for public references only).
- Keep `lang="fa"`, `dir="rtl"`, Vazirmatn, light theme as default, and reduced-motion fallbacks.

## How much process a task needs
| Task | Process |
|---|---|
| Bug fix, copy typo, refactor with no visual change, docs | Just do it. Run `npm run check`. |
| Small visual refinement inside the approved style (spacing, a color tweak, one component) | Do it, show before/after, run checks. |
| New section, new page, new layout direction, new motion system, brand change | Use the `arvica-design-orchestrator` skill: 3 concepts → **stop for owner approval** → build → independent review. |
| Anything that adds a product claim or proof | Check `docs/ARVICA-IR-CONTEXT.md` §2 first; if not covered, ask the owner. |

## Definition of done
- `npm run check` passes.
- For UI changes: checked in a browser at 390 and 1440 px, light and dark, RTL; no console errors. Say plainly what you did not test.
- Git changes are scoped to the task. `docs/STATE.md` updated if the project state changed; a dated line added to `DESIGN-DECISIONS.md` if the owner approved something new.

## Skills and roles
- Project skills: `.agents/skills/arvica-*` (see `.agents/skills/README.md`). Vendor skills in the same folder (oil-ui, impeccable, stageshow, better-motion, diagram-design, unslop) load only when an ARVICA skill or role calls for them.
- Codex subagent roles: `.codex/*.toml`. Tool pins and status: `docs/tooling/`.
