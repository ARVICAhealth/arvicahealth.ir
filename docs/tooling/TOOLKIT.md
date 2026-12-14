# Toolkit and routing

This is the capability registry for this Codex environment as checked on 2026-12-14. Availability in a tool catalog does not establish authentication, workspace access, or successful operation. Recheck `INSTALLATION-STATUS.md` before use.

| Capability | Discovered identifier / route | Scope and use | Fallback / verification |
|---|---|---|---|
| Image generation | `image_gen__imagegen` native tool | Available in this session; use for original concept artwork when relevant. Do not send private repository content. | Verify returned artifact; no account quota was measured. |
| Product design | Repo-local `oil-ui`, `impeccable`, and `unslop` skills in `.agents/skills/` | Pinned copies documented in `REPO-TOOLS.md`; a fresh trusted-project session must discover them. | Use only for their routed roles; no installer or hooks. |
| Motion/demo design | Repo-local `stageshow` and `better-motion` skills in `.agents/skills/` | Pinned copies documented in `REPO-TOOLS.md`; optional helpers were not run during setup. | Use synthetic content and the existing HTML/CSS/JS stack. |
| Diagram design | Repo-local `diagram-design` skill in `.agents/skills/` | Pinned copy documented in `REPO-TOOLS.md`; skill only. | No plugin or MCP server configured. |
| Awwwards references | Project MCP server `awwwards` in `.codex/config.toml` | Pinned npm version; only five curated public-reference tools are allowlisted. | Never pass private files, local previews, or private URLs. See `REPO-TOOLS.md`. |
| UI UX Pro Max | `ui-ux-pro-max` at `C:\Users\asus\.codex\skills\ui-ux-pro-max` | User-scoped skill is present; not copied into the repo. | Confirm discovery in a fresh repo session. |
| Playwright interactive | `playwright-interactive` at `C:\Users\asus\.codex\skills\playwright-interactive` | User-scoped workflow present; no project browser/test dependency installed. | Built-in browser or manual inspection if supported. |
| MagicPath | `mcp__codex_apps__magicpath_*` tools visible in current host catalog | Current read-only project lookup returned `EXTERNAL_AGENT_API_QUOTA_EXCEEDED` (50/50 user quota). No paid upgrade was attempted. | Local implementation and browser verification proceed without sync; retry the existing project only after quota is restored. |
| GitHub | `mcp__codex_apps__github_*` tools visible in host catalog | Connector tools exposed; repository write permission/auto-merge configuration unverified. | Local Git; verify connector before remote actions. |
| Codex browser | `mcp__cua_repl` available; isolated Edge CDP used for the final built-site matrix | Concept comparison used the in-app browser; final QA covered all five routes, four widths, both themes, reduced motion, and key interactions without adding a browser dependency. | See `INSTALLATION-STATUS.md` for final results and limits. |
| Anthropic Frontend Design | Not found in installed skill paths checked | Not installed. Reference upstream only after reviewing current install, license, telemetry, and project scope. | Native product-design skill plus local studio skills. |
| Vercel Web Design Guidelines | Not found in installed skill paths checked | Not installed. No network install performed during bootstrap. | `arvica-design-qa` and accessibility standards. |
| Impeccable CLI engine | Skill includes the checksum-verified launcher and engine version manifest. | Engine was not downloaded during this setup. Set `IMPECCABLE_HOME` to `.codex/cache/impeccable` before the first CLI call. | No plugin, hooks, or user-profile install. |
| Chrome DevTools MCP / Context7 / shadcn MCP | Not verified as connected | No MCP config added. | Browser and official docs research when needed. |

The approved site uses a dependency-free static HTML/CSS/JS runtime and local Node scripts. The new MCP package cache and MCP data cache stay under ignored `.codex/cache/`. No Docker, CI, deployment, analytics, global config, plugins, or Git hooks were added. Hosting remains undecided and deployment is out of scope.
