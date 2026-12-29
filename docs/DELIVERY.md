# Static delivery and launch verification

The production build is a client-rendered Vite site. `npm run build` emits distinct HTML **shells** for the eight public routes and a branded `404.html`. The built HTML includes route-specific metadata and preloads for the lazy route, not server-rendered page content. Direct loads are independent of JS for metadata discovery; the app still needs JS for content and interactions.

## Host contract (template, not installed)

Point the selected static host at the **entire** build directory, preserving relative paths and MIME types. Do not copy these settings into any specific host until its configuration syntax and routing behavior are verified.

| Request | Expected host behavior |
| --- | --- |
| `/`, `/products/`, `/solutions/`, `/about/`, `/contact/`, `/privacy/`, `/terms/`, `/cookies/` | HTTP 200, serve the corresponding directory's `index.html`. Direct navigation and refresh must work without catch-all rewrites. |
| Known noncanonical variants (e.g. `/products`, `/index.html`) | Prefer 301/308 redirects to canonical equivalents and preserve query strings. Confirm whether the selected host handles or needs these rules. |
| Any unknown route (including `/404/`) | HTTP **404** with the build's `404.html` document and its initial `noindex`; optional `X-Robots-Tag: noindex` only for error documents. Do not convert errors to 200 or redirect to home. |
| Fingerprinted Vite assets only | `Cache-Control: public, max-age=31536000, immutable`. Match build-manifest files with content hashes (e.g. `assets/index-ABCD1234.js`), not the whole `/assets/` prefix. |
| HTML | `Cache-Control: no-cache` to revalidate; ETag/Last-Modified where supported. Publish atomically and retain prior fingerprinted assets during rollout and rollback where supported. |
| Unfingerprinted files | Short explicit cache or revalidation. This includes `/assets/solutions/`, `/assets/brand/`, `/assets/social/og-image-cta.jpg`, `/og-image.jpg` (retained for compatibility), `/robots.txt`, and `/sitemap.xml`. |
| Compressible text | Prefer Brotli with gzip/identity negotiation on the host for HTML, CSS, JS, SVG, XML and text. Verify `Vary: Accept-Encoding` or the host's equivalent cache variation. Do not recompress WebP, JPEG or WOFF2. |

Keep staging out of search indexes via staging-only access controls or noindex. Do not add a production-wide noindex. No host configuration, deployment, DNS, CDN, or analytics installation has been made from this repository.

## Verification after staging and before launch
Run `node scripts/checkRouteShells.mjs dist` after the build to check generated metadata, route-specific preload targets and the sitemap. A passing build-contract test does not verify the selected host's HTTP settings.

1. Probe every route with a direct GET and refresh. Validate the status, Persian title and description, absolute canonical and OG URL **in the response before JavaScript**. Confirm mobile, keyboard, light/dark, product deep links, and UI navigation.
2. Probe a nonexistent URL. Expect actual HTTP 404, initial `noindex`, no canonical, and working branded return-home link. Check that nonexistent module requests return an error, never an SPA document with status 200.
3. Probe `/robots.txt`, `/sitemap.xml`, and all advertised image URLs. Confirm the sitemap lists canonical, indexable URLs only and the social image is accessible.
4. Probe fresh/repeat requests for HTML, a manifest-identified fingerprinted CSS/JS asset, and an unfingerprinted asset. Inspect `Cache-Control`, `Content-Type`, `Content-Encoding`, `Vary`, and validators. Verify Brotli/gzip/identity separately using request `Accept-Encoding`.
5. Check on a connection in Iran and one external network; measure before adding or switching a CDN. Compare cold/repeat LCP, INP and CLS under a repeatable profile and verify the site on real devices. Add privacy-reviewed field measurement only after hosting and data handling are agreed.
