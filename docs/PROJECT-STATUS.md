# Project status

- Phase: active website source consolidated in the organization repository; no deployment or DNS change.
- Repository: `ARVICAhealth/arvicahealth.ir`, default branch `master`.
- Runtime: React, TypeScript, and Vite. Run `npm run dev` from the repository root.
- Website source: the current site is the application in `src/`, with local assets in `public/` and `src/assets/`.
- Verification: latest migrated source passed `npm run lint` and `npm run build` before transfer, including the demo-form changes in the personal checkout. Re-run checks after any further changes. Earlier static-site visual QA documented in `docs/tooling/INSTALLATION-STATUS.md` applies to the previous implementation, not this React version.
- Scope: the site has not been deployed. Demo data is synthetic; verify the current form behavior and deployment configuration separately before launch.
