# Onboarding and rollback

## Current repository
The repository has no app manifest or runtime. Git is present; Node/npm, pnpm, Bun, Python, and Codex CLI were detected on this Windows host. Do not install or upgrade runtimes for this empty repository. No application build/test command applies.

## Start a design task
1. Open this repository in a fresh Codex session so root `AGENTS.md` and `.agents/skills/` can be discovered.
2. Describe the desired page or change in ordinary Persian or English. For a major new direction, expect three concept previews and a selection step before production implementation.
3. The agent checks `INSTALLATION-STATUS.md` and uses only tools actually available and authorized. MagicPath requires an authenticated private workspace; do not send repository or sensitive data before scope is approved.
4. After an app is introduced and approved, choose its stack/host, add only needed runtime tooling, and document exact install/test/build/deploy commands here.

## Checks and rollback
For this bootstrap, run `git status --short`, inspect `git diff --check`, and inspect tracked/untracked files. There are no app tests or builds.
To roll back only this bootstrap, remove the added `AGENTS.md`, `.gitignore`, `.agents/skills/arvica-*`, and `docs/design` plus `docs/tooling` files after reviewing `git status`; no global config, plugins, packages, hooks, or remote settings were changed.
