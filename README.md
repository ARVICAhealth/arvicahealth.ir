# ARVICA Health IR

Responsive Persian-first marketing homepage for `arvicahealth.ir`.

## Local preview

The site uses plain HTML, CSS and JavaScript with no runtime dependencies. It opens in light mode and provides a light/dark toggle that remembers the selected mode in the browser.

```powershell
npm run dev
```

Open <http://127.0.0.1:5173>. The local request and demo interactions are simulations; they do not store or send data.

## Checks and production files

```powershell
npm run lint
npm test
npm run build
npm run preview
npm run capture:visual
```

`npm run build` writes a static copy to `dist/`. It does not deploy or publish anything. With `npm run dev` running and Microsoft Edge installed, `npm run capture:visual` saves full-page 1440, 768 and 390px screenshots under `artifacts/visual/screenshots/` and reports the responsive viewport checks.
