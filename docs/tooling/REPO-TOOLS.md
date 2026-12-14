# Repository-scoped Codex tools

Pinned sources installed on 2026-12-14. Skill files are under `.agents/skills/`; role definitions are under `.codex/agents/`; Awwwards is configured only in `.codex/config.toml`.

| Tool | Pinned version or revision | License | Scope |
|---|---|---|---|
| Awwwards MCP | `1.23.0`, tag commit `c06e6ce19d5d90c93fac3e6b1415434bc213ba7f` | MIT | Local stdio server; only curated public-reference discovery tools are enabled |
| Oil UI Free | `0.36.0`, commit `a772af1462db73c28fec763797fa893eccb6936c` | MIT | Root Oil UI skill and its required assets, references, and helpers; unrelated motion skill excluded |
| Stageshow | `1.1.1`, commit `299140fafd08df55a9c234e610c3f64af3f45531` | MIT | Repo-local copy with upstream notices; existing user-level copy left unchanged |
| Better Motion | commit `f8457b0f6c786ae1342d20ecd85ef8e332d652a2` | MIT | Only `skills/better-motion`; upstream declares no version |
| Diagram Design | `2.6`, commit `649625125295c9befca4151a6c06838d2f735fd4` | MIT | Skill directory only; no plugin or MCP server is configured |
| Impeccable | skill `4.13.8`, engine `0.1.42`, commit `f62fb69834780a3794a15656a1121ed51e915c05` | Apache-2.0 | Codex skill directory only; no installer, plugin, or hooks |
| Unslop | commit `896748a3220f50b16070b065941d9abba9e9b4f3` | CC BY 4.0 | Only `skills/unslop`; upstream author credit retained |

## Script and install review

- Skill folders were copied from the exact official revisions above. Upstream script inventories and side-effect points were reviewed; no script was executed. No `npm install`, `pip install`, plugin installer, hook installer, global configuration edit, or paid call was made.
- Oil UI's optional updater and image/media helpers can make network requests or write downloaded/generated assets. They were not run; the repository uses the free skill copy only.
- Stageshow helpers run local previews and browser captures and can write screenshots/frames. They were not run.
- Diagram Design includes optional local helper scripts, including an MCP helper and an issue reporter. Neither was started or called; this setup uses the skill only.
- Impeccable's Windows launcher can fetch its pinned engine. It verifies the engine digest. The workflow requires a repo-local `IMPECCABLE_HOME` under `.codex/cache/` so that the launcher does not write to the user profile.
- Unslop's optional browser/video helpers read local pages and write generated snapshots/frames; one helper clears its generated frame directory. They were not run.
- The Awwwards package has no npm install lifecycle script; `prepublishOnly` is a build script for publishing. The MCP command runs the exact `1.23.0` package. Its npm cache and public-reference cache are redirected to ignored `.codex/cache/` paths. The app's `package.json` is unchanged.

## Awwwards privacy boundary

The pinned server handshake completed and returned 14 tools. `codex mcp get awwwards` confirms that Codex exposes only `search_sites`, `get_site_details`, `get_annual_categories`, `get_annual_nominees`, and `get_collections`. These discover public curated references. Tools that inspect arbitrary URLs, local files, builds, HAR files, or write dossiers are not enabled. Do not send private repository content, local previews, or private URLs to this MCP.

## Runtime and reload

This checkout already has Node.js `24.17.0`, above the MCP's declared `22.13.0` minimum. The skills add no application dependency. The MCP is loaded and responding; Codex prompt-input lists the six requested skills, repo orchestrator, and all ten custom-agent descriptions. Discovery and use were verified in the five-route design/build/review workflow, with no nested delegation and no more than two active subagents. A new trusted project session should load these repo-scoped tools from this checkout. `.codex/cache/` is ignored and holds only tool caches.
