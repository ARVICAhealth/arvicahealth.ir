# Safe post-deploy loading recovery

Reproduced after the Dec 31 release: isolated Chrome loaded the apex home and About routes; the www home received HTTP 200 HTML but its main JavaScript chunk failed with ERR_HTTP2_PING_FAILED. The www About page timed out with first-party artwork transfer failures. A cache alone is not the proven cause; a stale shell, broken chunk or CDN transport can all strand the old manual-only loader.

- Mutable HTML and the release manifest are no-store on origin and edge; retain content-hashed immutable assets and the short edge HTML cache. Existing release publishing stages assets before pages and does not delete old hashed files.
- During failed cold boot or route loading, recover at most twice. Preserve route/query/fragment and switch only between the two known HTTPS hosts. Mark automatic retry attempts in the existing cache-bypass parameter. Late mounts and user interaction cancel the pending retry. Offline visits wait for connectivity. After exhaustion, leave the readable fallback and explicit retry available. No reload of a working page or data submission.
- Existing CSS/artwork retries, CSP hashes, no-script summaries, privacy controls, and security headers remain. No service worker, global browser-data clearing, third-party proxy, DNS change or new dependency.
- The existing www-only Cloudflare proxy Worker needs its new no-store response policy deployed before the website release. Verify ordinary browser URLs, not just release verification URLs, on both hosts.
- A completely inaccessible HTML document cannot execute its own fallback; do not promise recovery when both hostnames or networking are unavailable.
