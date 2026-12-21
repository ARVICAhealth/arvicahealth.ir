# Skills in this repo

Load the **project skills** directly. Load a **vendor skill** only when a project skill or a `.codex/*.toml` role calls for it; they are large and generic.

## Project skills (ARVICA-specific)
| Skill | Use when | Skip when |
|---|---|---|
| `arvica-design-orchestrator` | New section/page/layout direction, motion system, design review | Docs, no-visual-change refactors, one-line fixes |
| `arvica-creative-direction` | Three concepts for a new direction | Approved small refinements |
| `arvica-brand-guardian` | Change touches brand names, tokens, type, voice or claims | Unrelated code |
| `arvica-localization` | Persian/English copy, RTL/LTR, mixed script | Locale-neutral changes |
| `arvica-motion-design` | Animation, transitions, scroll or 3D motion | Static layout or bug work |
| `arvica-infographic-design` | Diagrams, charts, workflow visuals | Plain text UI |
| `arvica-design-qa` | After a UI change or for release review | No rendered page exists |

## Vendor skills (pinned copies, see `docs/tooling/REPO-TOOLS.md`)
| Skill | Called by |
|---|---|
| `oil-ui` | `ui-designer` role — layout exploration |
| `impeccable` | `impeccable-reviewer` role — visual review |
| `unslop` | `unslop-reviewer` role — generic/invented content review |
| `stageshow` | `interaction-planner` role — fictional product demos |
| `better-motion` | `interaction-planner` role — site interactions |
| `diagram-design` | `arvica-infographic-design` — only when a diagram is needed |

Vendor folders stay here because Codex discovers skills from `.agents/skills/`. Don't edit them; update by re-pinning per `REPO-TOOLS.md`.
