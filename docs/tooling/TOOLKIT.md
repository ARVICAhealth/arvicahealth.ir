# Toolkit and routing

This is the capability registry for this Codex environment as observed on 2026-12-11. Availability in a tool catalog does not establish authentication, workspace access, or successful operation. Recheck `INSTALLATION-STATUS.md` before use.

| Capability | Discovered identifier / route | Scope and use | Fallback / verification |
|---|---|---|---|
| Image generation | `image_gen__imagegen` native tool | Available in this session; use for original concept artwork when relevant. Do not send private repository content. | Verify returned artifact; no account quota was measured. |
| Product design | `product-design:*` skills in host catalog | Available skill catalog; consult actual skill before use for ideation/review. | Local concept workflow. |
| UI UX Pro Max | `ui-ux-pro-max` at `C:\Users\asus\.codex\skills\ui-ux-pro-max` | User-scoped skill is present; not copied into the repo. | Confirm discovery in a fresh repo session. |
| Playwright interactive | `playwright-interactive` at `C:\Users\asus\.codex\skills\playwright-interactive` | User-scoped workflow present; no project browser/test dependency installed. | Built-in browser or manual inspection if supported. |
| MagicPath | `mcp__codex_apps__magicpath_*` tools visible in current host catalog | Current read-only project lookup returned `EXTERNAL_AGENT_API_QUOTA_EXCEEDED` (50/50 user quota). No paid upgrade was attempted. | Local implementation and browser verification proceed without sync; retry the existing project only after quota is restored. |
| GitHub | `mcp__codex_apps__github_*` tools visible in host catalog | Connector tools exposed; repository write permission/auto-merge configuration unverified. | Local Git; verify connector before remote actions. |
| Codex browser | `mcp__cua_repl` available | Used to verify the local homepage and responsive layouts; recheck after UI changes. | Local browser plus static checks. |
| Anthropic Frontend Design | Not found in installed skill paths checked | Not installed. Reference upstream only after reviewing current install, license, telemetry, and project scope. | Native product-design skill plus local studio skills. |
| Vercel Web Design Guidelines | Not found in installed skill paths checked | Not installed. No network install performed during bootstrap. | `arvica-design-qa` and accessibility standards. |
| Impeccable | Not found in installed skill paths checked | Not installed; no verified free install needed yet. | Brand/QA skills. |
| Chrome DevTools MCP / Context7 / shadcn MCP | Not verified as connected | No MCP config changed. | Browser and official docs research when needed. |

The homepage uses a dependency-free static runtime and local Node scripts. No Docker, CI, deployment, analytics, or Git hooks were added. Hosting remains undecided and deployment is out of scope.
