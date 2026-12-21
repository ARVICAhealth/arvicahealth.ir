> **Historical — do not follow.** Written for the earlier static HTML/CSS/JS site (replaced by the React/Vite app on 2026-12-19). File paths and instructions here no longer match the code. Current state: `docs/STATE.md`; current code map: `docs/ARCHITECTURE.md`.

# Onboarding and rollback

## Current repository
The repository contains the approved static website in HTML, CSS, and JavaScript. `package.json` defines local Node scripts for serving, linting, tests, building, and visual evidence. Preserve this stack; do not scaffold or replace the app during workspace setup. Node.js 24.17.0 and npm 8.15.0 were already present on this host.

Codex customization is repository-scoped: `.codex/config.toml`, `.codex/agents/`, and `.agents/skills/`. Pinned sources, licenses, cache paths, and script-review notes are recorded in `REPO-TOOLS.md`. Do not install tools globally or add site dependencies.

## Start a design task
1. Open or reload this repository in Codex and trust the project if prompted; project-local MCP, skills, and agents load only in a trusted project session.
2. Describe the desired page or change in Persian or English. The repo orchestration skill routes the smallest relevant roles and stops at the user-approval gate before UI edits.
3. Check `INSTALLATION-STATUS.md` and `REPO-TOOLS.md`; use only tools actually loaded. Awwwards is restricted to public curated references.
4. Keep application changes in the existing HTML/CSS/JS stack. Add dependencies only when the user separately approves them.

## Checks and rollback
For tooling changes, inspect `git status --short` and `git diff --check`. Do not remove the existing `AGENTS.md`, `.agents/skills/arvica-*`, design records, or website files as a rollback shortcut. To remove this tools setup, review and remove only its six skill folders, `.codex/agents/`, the Awwwards and agent additions to `.codex/config.toml`, `.codex/cache/`, and the tool records created for it.
