# ARVICA .ir deployment — single origin

- `https://arvicahealth.ir`: HiData Iran, DNS-only, the sole website origin.
- `https://www.arvicahealth.ir`: Cloudflare edge proxy/CDN; it fetches HiData and has no independent website asset upload. Direct Iran access remains unchanged. No alternative-site link in the loading screen.
- The free Cloudflare zone validates origin HTTPS. The apex certificate currently does not cover www; until a dual-name origin certificate can be installed, the edge proxy fetches the apex's valid HTTPS certificate. A conventional proxied CNAME failed strict validation with 526 in a temporary test, so do not toggle the apex orange-cloud without testing domestic access.
- The proxy caches immutable hashed assets for up to a year and unqueried public HTML for 30 seconds at the edge. Release-manifest, explicit queries, Range requests and non-cacheable responses bypass the edge cache. It forwards no cookies or Authorization and accepts GET/HEAD only. Worker request limits still apply on Free; a native CDN record after the origin certificate includes www eliminates that extra request quota.

## Release

PRs run the website checks, deployment unit tests, CDN proxy tests, and loopback 1,000-visitor burst plus real Chromium smoke. A merge to master triggers one build and publishes to HiData via explicit TLS FTPS using the restricted public_html deployment credential. The CDN consumes the same origin, so no Cloudflare deployment token is needed per release. All HTML/JS/CSS and the manifest are verified from the direct origin and CDN; CDN verification bypasses the short HTML edge cache. The CDN's response marker `X-ARVICA-Origin: hidata` is mandatory. Existing hashed assets remain for open tabs, and partial page-publish failure restores original route shells. Do not deploy account, mail, or arbitrary server files.

## Capacity and performance

The static request-burst test launches 1,000 logical visits on a disposable loopback server (200 simultaneous connections, five route mix); this is an application artifact test, **not a production load test or a shared-host capacity guarantee**. The measured model transferred about 268 MB for 13,400 critical requests. Delivered in 10 seconds, that is about 215 Mbit/s aggregate before below-fold images and overhead. The CDN cache can absorb repeated asset access, but direct Iran traffic still depends on HiData's network and shared account quotas. No paid plan or DNS-only apex change was made. Check cPanel CPU, entry processes, I/O and bandwidth during real traffic; secure provider approval and a separate staging target before a live-origin load test. Goals: p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 on mobile and desktop; these require real-user measurement and cannot be implied by loopback CI.

The boot screen shows its inline original artwork before the application stylesheet is ready. The app waits for the stylesheet, preventing unstyled flashes; the user may retry if loading stalls. Existing images and motion remain.
