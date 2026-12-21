# ARVICA Health Website

Source for `arvicahealth.ir`, the Persian-first marketing site of ARVICA Health (سلامت هوشمند آرویکا).

## Development

```bash
bun install        # or: npm install
npm run dev        # http://localhost:3000
npm run check      # type check + unit tests + production build
```

- `npm run lint` — TypeScript check
- `npm run test` — unit tests in `src/**/*.test.ts`
- `npm run build` — production build in `dist/`

## Git sync

- `npm run sync:pull` pulls the current branch from its configured remote.
- `npm run sync:full` pulls first, then pushes the current branch if the pull succeeds.

## Docs

- [AGENTS.md](AGENTS.md) — rules and workflow for anyone (human or AI) changing this repo
- [docs/STATE.md](docs/STATE.md) — current status and next steps
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — component map and visual editing notes
- [docs/README.md](docs/README.md) — index of all docs
