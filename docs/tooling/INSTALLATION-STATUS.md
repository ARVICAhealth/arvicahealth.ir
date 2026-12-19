# Tool installation and connection status

> Migration note, 2026-12-19: the active site is now the React/Vite application. The historical browser/performance results below describe the previous static implementation. For the migrated application, the latest confirmed checks are `npm run lint` and `npm run build`.

Updated 2026-12-15 after repo-scoped workspace setup and the complete five-route build. Exact pins, upstream sources, licenses, and script-review notes are in `REPO-TOOLS.md`.

| Capability | Evidence | Current status |
|---|---|---|
| ARVICA design skills | Oil UI, Stageshow, Better Motion, Diagram Design, Impeccable, and Unslop are pinned copies in `.agents/skills/`; the repo orchestrator remains in place. | Codex prompt-input listed all six skills and the orchestrator. Oil UI informed the selected platform-first layout; Stageshow and Better Motion informed the four-beat, user-started demo and reduced-motion behavior; Impeccable and Unslop reviews passed. Diagram Design was loaded but not needed because the site flow did not need a separate diagram. |
| Awwwards MCP | `.codex/config.toml` pins `awwwards-mcp@1.23.0`, restricts the profile, and allowlists five public-reference tools. A stdio handshake and `codex mcp get awwwards` verified the server and allowlist. | Loaded and responding. Public curated references informed clarity and warmth; no private files, local previews, or private URLs were sent, and no layout was copied. |
| Project subagents | Ten `.codex/agents/*.toml` files parse and are listed by Codex prompt-input; the repo caps active agents at two and disallows nested delegation. | Role discovery and use verified. Repo Mapper, Reference Scout, Designer, Interaction Planner, accessibility/motion reviewer, one shared builder, Impeccable, Unslop, Browser QA, and Performance Reviewer completed their routed tasks. |
| Image generation | Native ImageGen produced two original digital-platform illustrations. Preinstalled Pillow generated local responsive WebP derivatives; the source PNGs remain unchanged. | Used in Home and Products. Existing character artwork was not changed. The icon sprite also has a 600×600 lossless derivative; its original PNG remains. |
| Local browser and motion | Final production build was exercised with isolated headless Edge CDP. | PASS: all five routes × 320/390/768/1440 px × light/dark (40 cases), Persian RTL, overflow, images, keyboard, touch menu, dialogs, forms, focus return, favicon, and reduced motion. Reduced-motion and motion controls behaved as designed. |
| Performance | Cache-disabled localhost Edge measurements; exact method and limitations are documented in the task report. | No failed requests, broken images, or overflow. Home initial transfer fell by 926,289 bytes at 390px and 1440px after responsive image work. A final cold `/about/` 768px dark check measured CLS 0 and LCP 676ms. Local lab values are not field-performance claims. |
| MagicPath | Existing project lookup returned `EXTERNAL_AGENT_API_QUOTA_EXCEEDED`; account quota showed 50/50. | Blocked until quota restoration; no paid upgrade attempted. |
| GitHub | Repository remote and authenticated `gh` CLI were verified. | CLI is available; GitHub connector plugin was not used. |
| Local checks | Latest `npm run lint`, `npm test`, and `npm run build` completed after the final font, favicon, and image changes. | All passed. The smoke check covers all five routes and internal page/fragment links. |

The current site uses React, TypeScript, and Vite. No deployment or DNS change was made. The Awwwards MCP cache is repo-local under ignored `.codex/cache/`.
