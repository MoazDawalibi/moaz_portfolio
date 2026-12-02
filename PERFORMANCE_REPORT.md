# Phase 6 local performance and discoverability report

**2 December 2026.** This report compares the Phase 5 recheck baseline with the final Phase 6 local build. The site remains unapproved for production.

## Mobile lab

Both runs used headless Chrome 158, a loopback production Express build, 390×844 viewport, DPR 1, mobile/touch emulation, 4× CPU slowdown, 150 ms latency, 1.6 Mbps download and 750 Kbps upload, three cold contexts per locale with cache disabled. The Phase 5 server did not compress HTTP responses; Phase 6 enables compression. This server change is the principal reason transferred bytes and LCP improved, so the results are an end-to-end comparison rather than an isolated WebGL effect.

| Median | Phase 5 EN | Phase 6 EN | Phase 5 AR | Phase 6 AR |
| --- | ---: | ---: | ---: | ---: |
| LCP | 2,072 ms | 1,256 ms | 2,084 ms | 1,412 ms |
| CLS | 0 | 0 | 0.0062 | 0.0043 |
| Transferred resources and document | 1,042,970 B | 321,177 B | 1,248,205 B | 518,342 B |
| Frame interval p95 | see baseline JSON | 8.4 ms | see baseline JSON | 8.4 ms |
| Largest observed interaction duration | see baseline JSON | 64 ms | see baseline JSON | 72 ms |

LCP improved 816 ms EN and 672 ms AR (39% and 32%). Transfer fell 69% EN and 58% AR. The lab interaction entries are not field INP; frame intervals from `requestAnimationFrame` are not physical-device GPU measurements. Source data: `evidence/performance-2026-12-02T00-38-28-215Z/results.json` and `evidence/performance-2026-12-02T00-51-11-025Z/results.json`. An intermediate uncompressed Phase 6 run is retained at `evidence/performance-2026-12-02T00-46-19-488Z/results.json` (LCP 1,792 ms EN / 2,224 ms AR), showing run variation and the effect of compression.

## Implemented changes

- Compress HTTP text responses; give fingerprinted static assets immutable cache headers. The web server adds `nosniff`, referrer and permissions headers.
- Keep WebGL dynamically imported, pause it offscreen or when hidden, and dispose its GPU resources. Mobile initialization is scheduled in browser idle time; data saver and 2G connections use the static MD composition. Text, links and navigation remain in server-rendered HTML.
- Preserve image dimensions to reduce layout shift and load the project detail hero image eagerly. Existing approved CMS image uploads are re-encoded as WebP by the API; no unapproved portrait or client image was published. A 28 KB original MD social card was generated from the existing monogram.
- Keep preview content noindex by default. Indexing requires both `PUBLIC_INDEXABLE=true` and a valid HTTPS root `PUBLIC_SITE_URL`. Only then are canonical, translated alternate links, Open Graph image, Person/WebSite JSON-LD, `robots.txt` and a sitemap of published projects exposed. A missing project translation has no false `hreflang` target.

## Verification and limits

The final public browser report is `evidence/review-2026-12-02T00-51-58-750Z/results.json`: 18/18 checks passed, ten EN/AR layouts at 1440/1280/768/390/360 px had no horizontal overflow, page exceptions or automated axe WCAG A/AA violations. It exercises reduced motion, data saver, context loss, navigation and no JavaScript. `tests/phase6-seo.mjs` passed against the isolated published API with indexing off and on, including a project whose language slugs differ. Strict web/API/admin TypeScript, web build, Prisma validation and five geometry tests passed. The final build is retained at `evidence/phase-6-final-web-build-2026-12-02`.

Lighthouse scores, real-device INP, screen-reader use, non-Chromium engines, field Core Web Vitals and production SEO crawling were not measured. The final deployment domain, content rights and privacy policy remain owner decisions; this local report does not imply search or production approval.
