# Tool installation and connection status

Updated 2026-12-12 from checks in this task.

| Capability | Evidence | Current status |
|---|---|---|
| ARVICA design skills | Orchestrator, brand guardian, design QA, localization, motion design, UI UX Pro Max and ImageGen workflows were available and used for the homepage. | Available in host; not installed into the application. |
| Image generation | Native ImageGen produced original homepage artwork, the conversion-banner teaser, and the selected solutions section's four category icons, referencing local approved artwork. | Used; the generated icon sprite is local. |
| Local browser | `mcp__cua_repl` checked the live homepage in light and dark themes at desktop, tablet, and mobile widths; the capture script now saves both themes at 390, 768, and 1440px and verifies the reduced-motion static state. | Available; inspected ambient motion, page visibility pausing, theme color transitions, responsive density, and console errors. |
| MagicPath | Existing project `482134546494664704` read-only lookup returned `EXTERNAL_AGENT_API_QUOTA_EXCEEDED`; account quota showed 50/50. | Blocked until quota restoration; no paid upgrade attempted. |
| GitHub connector | Tools appear in host catalog; this task did not verify repository write access. | Not used. |
| Local checks | `npm run lint`, `npm test`, `npm run build`, and `npm run capture:visual` ran after the section motion and color updates. | All passed. |

No paid calls, external sharing, deployment, or publication were performed.
