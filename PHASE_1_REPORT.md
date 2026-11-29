# Phase 1 — Design system and creative 3D prototype

29 November 2026 · Local prototype delivered for visual review. Owner approval is pending. Phase 2 has not started and nothing has been deployed.

## Delivered scope

The owner approved Phase 0 and authorized Phase 1 in the attached execution request. That approval and the permanent prohibition on generic visual/engineering shortcuts are recorded in DECISIONS.md and AGENTS.md. The original brief, four discovery reports, reference video, legacy portfolio and source portrait remain preserved.

The local prototype implements a portrait-led bilingual hero, original MD monogram, interactive volumetric particles, pointer response, an About transition study, responsive navigation and EN/AR switching. The six-section production architecture is retained; only the first section and an initial transition into the second are built. Projects, Journey, Contact and Start a Project explicitly open localized prototype scope notes. There is no fake inquiry submission, backend, CMS or database.

Preview: [English](http://127.0.0.1:5173/en) · [Arabic](http://127.0.0.1:5173/ar). Run `npm start` after `npm run build`, or `npm run dev` while editing. Both bind loopback. README.md contains the exact commands.

## Design and architecture deliverables

| Deliverable | File |
| --- | --- |
| Complete visual foundation, typography, grid, states, motion and accessibility guidance | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) |
| SSR, route/component boundaries, localization, WebGL and future CMS/API integration | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Three original editable geometry studies | [MD explorations](assets/md-explorations.svg) |
| Selected editable master | [MD monogram](apps/web/public/identity/md-monogram.svg) |
| Monochrome inverse and favicon | `apps/web/public/identity/md-monogram-dark.svg`, `md-favicon.svg` |
| Source identity, rights restriction and original SHA-256 | [Portrait provenance](assets/PORTRAIT_PROVENANCE.json) |
| Responsive portrait derivatives, 480 / 800 px | `apps/web/public/media/`, 26,458 / 57,178 bytes |
| Application and focused scene engine | `apps/web/app/` |
| Reproducible browser, performance and motion checks | `tests/` |

The image is resized and encoded, with a CSS display crop. Facial features and source pixels were not retouched or generated. The photograph has provisional local permission only.

## Visual refinement

Actual Chrome screenshots were inspected, not just source code. The refinement pass strengthened particle density/depth, tightened the portrait crop, moved mobile paths clear of About copy, fitted the camera to tablet aspect ratios, simplified the static SVG treatment and removed a redundant caption label near the mobile motion control. English and Arabic received independent typography and spacing checks. The name, positioning and actions stay readable without WebGL.

The work uses editorial type, one photographic plane, a shared-stem identity and a single meaningful morph. It does not use repetitive cards, bento containers, badges, random geometric decoration, stock illustrations, a fake terminal, or excessive glow. This is the implementation's design assessment; owner visual approval is still required.

## Verification

- Strict TypeScript: passed. Geometry tests: 3 passed. Production build: passed.
- Seventeen final browser behavior checks passed: SSR and localized metadata; 404s; keyboard skip/menu/Escape/focus; equivalent language destination/hash; honest CTAs; both-language navigation; pause/resume; disposal/remount; responsive particle budget; offscreen pause; context loss; reduced motion in both languages; renderer failure; and JavaScript-disabled mobile navigation.
- Ten width/language combinations had no horizontal overflow, no page exceptions and no automated WCAG A/AA violations from axe. This is not a full WCAG certification or a Lighthouse accessibility score.
- Renderer: 6,000 desktop / 2,000 mobile points, one points draw call, DPR capped at 1.5 / 1.25; adaptive degradation, disposal and failure fallback implemented. The viewport change and offscreen checks exercise their normal UI lifecycle.
- Production dependency audit: zero reported vulnerabilities at verification time. This does not replace the later security phase.

Final browser: Chrome 158.0.8127.88 on Windows, headless, DPR 1. Production SSR build. Desktop/tablet captures use 1000 px viewport height; mobile captures use 844 px. No network/CPU throttling during layout and axe checks. [Structured results](evidence/review-2026-11-29T19-42-15-207Z/results.json).

| Required view | English | Arabic |
| --- | --- | --- |
| Desktop · 1440 px | [Hero](evidence/review-2026-11-29T19-42-15-207Z/en-1440-hero.png) | [Hero](evidence/review-2026-11-29T19-42-15-207Z/ar-1440-hero.png) |
| Laptop · 1280 px | [Hero](evidence/review-2026-11-29T19-42-15-207Z/en-1280-hero.png) | [Hero](evidence/review-2026-11-29T19-42-15-207Z/ar-1280-hero.png) |
| Tablet · 768 px | [Hero](evidence/review-2026-11-29T19-42-15-207Z/en-768-hero.png) | [Hero](evidence/review-2026-11-29T19-42-15-207Z/ar-768-hero.png) |
| Mobile · 390 px | [Full capture](evidence/review-2026-11-29T19-42-15-207Z/en-390-full.png) | [Full capture](evidence/review-2026-11-29T19-42-15-207Z/ar-390-full.png) |
| Small mobile · 360 px | [Full capture](evidence/review-2026-11-29T19-42-15-207Z/en-360-full.png) | [Full capture](evidence/review-2026-11-29T19-42-15-207Z/ar-360-full.png) |
| Connected paths · desktop | [Scrolled state](evidence/review-2026-11-29T19-42-15-207Z/en-1440-paths.png) | [Scrolled state](evidence/review-2026-11-29T19-42-15-207Z/ar-1440-paths.png) |
| Connected paths · mobile | [Scrolled state](evidence/review-2026-11-29T19-42-15-207Z/en-390-paths.png) | [Scrolled state](evidence/review-2026-11-29T19-42-15-207Z/ar-390-paths.png) |
| Reduced motion · mobile | [Static capture](evidence/review-2026-11-29T19-42-15-207Z/en-reduced-390.png) | [Static capture](evidence/review-2026-11-29T19-42-15-207Z/ar-reduced-390.png) |

[Renderer failure fallback](evidence/review-2026-11-29T19-42-15-207Z/webgl-unavailable-1440.png) · [Context-loss fallback](evidence/review-2026-11-29T19-42-15-207Z/context-loss-390.png). Earlier `initial`, `refine` and timestamped reviews are retained; this table is the delivery set.

[Actual motion recording](evidence/motion-2026-11-29T19-44-12-272Z/page@9c44112c0d3681e11d97d622f9f04877.webm): final production build, English 1440 × 900, pointer movement, native scroll into connected paths and return. This is a real browser capture, not a simulated animation. [Vector exploration render](evidence/md-explorations.png), [16 px favicon](evidence/md-favicon-16.png), [32 px favicon](evidence/md-favicon-32.png).

## Performance observations

[Raw measurements](evidence/performance-2026-11-29T19-43-09-830Z/results.json). Three cold runs per locale, sequential and without a competing test/recording process. Chrome 158.0.8127.88; production SSR on loopback Express without HTTP compression; 390 × 844, DPR 1, mobile/touch emulation; 4× CPU slowdown; 150 ms latency; 1.6 Mbps download / 750 Kbps upload; cache disabled.

| Observation | English | Arabic |
| --- | --- | --- |
| Median LCP | 1.608 s | 1.432 s |
| Median CLS | 0 | 0.00621 |
| Median response start | 152.5 ms | 152.2 ms |
| Median transferred bytes | 1,011,877 | 1,141,939 |
| Median sampled frame interval | 8.3 ms | 8.3 ms |
| Median of run p95 frame intervals | 8.4 ms | 8.4 ms |
| Largest recorded menu interaction duration | 144 ms | 88 ms |

LCP and CLS were within the brief's numerical targets under these conditions. The frame samples are browser requestAnimationFrame intervals on this laptop, not GPU timing or proof of physical-phone frame rate. Interaction entries come from two menu clicks per run and are not field INP. No Lighthouse Performance/Accessibility/SEO score is claimed. Arabic transfers more font data. The deferred Three.js chunk remains the main payload tradeoff; the static/reduced-motion path avoids its request entirely. Earlier performance runs are retained, including the initial run that overlapped recording; only the final isolated set above is the reported result.

## Known limits and remaining assets

- No physical mobile device, Safari, Firefox, screen-reader session or field traffic was available for this review. Chrome mobile emulation cannot establish low-end mobile GPU performance. Hidden-tab pausing is implemented; the automated behavior check directly verifies offscreen pausing.
- No Lighthouse score or field INP is claimed. Lab interaction timing and frame intervals are observations under recorded conditions, not real-user metrics.
- Three.js is deferred but is still a substantial separate chunk (about 533 kB minified / 133 kB gzip). The build reports its size. There is no bloom/post-processing dependency. Phase 6 will reassess budgets on target hardware.
- Full-page screenshots show the canvas at its current sticky position, so the lower study can appear empty in a top-of-page capture. The dedicated `paths` screenshots and actual motion recording document its scrolled state.
- Portrait public-use permission and authenticity/provenance confirmation remain pending. Supply a preferred original if this provisional photo should be replaced.
- Before public work: approve case-study roles, client disclosures and clean screenshots; supply current EN/AR résumé facts/documents; confirm contact destinations and Academy/company marks and channels. No unverified dates, results or project metrics were added.
- The local preview is noindex and loopback-only. Public metadata domains, production hosting, CMS, database, inquiry persistence and security implementation belong to later authorized phases.
- Framework setup initially auto-installed `isbot` and omitted development tools under the host install mode. Explicit `npm install --include=dev` restored them; `isbot` is now pinned. Initial development HMR emitted a route-update error during rapid edits; final verification uses the production server and had no runtime exceptions. Initial test failures and captures are retained as evidence.

## Change inventory

Modified root records: `AGENTS.md`, `PROJECT_STATUS.md`, `DECISIONS.md`, `HANDOFF.md`. New root files: `package.json`, `package-lock.json`, `.gitignore`, `README.md`, `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `PHASE_1_REPORT.md`. New source: `apps/web/package.json`, `tsconfig.json`, `vite.config.ts`, `react-router.config.ts`, `server.mjs`; `app/root.tsx`, `app/routes.ts`, `app/routes/{index.ts,home.tsx,preview.tsx}`, `app/content/prototype.ts`, `app/components/{Monogram,Header,Hero,AboutStudy,ParticleStage}.tsx`, `app/styles/{tokens,global}.css`, `app/scene/{geometry.ts,engine.client.ts}`; public identity and media assets listed above. New helpers: `scripts/prepare-assets.mjs`; `tests/{geometry.test.ts,browser.mjs,performance.mjs,motion.mjs}`. Evidence and generated dependencies/build/types are retained; no cleanup was performed.

No Git repository was present at the canonical root or above it at initial inspection, so branch, HEAD, refs, worktrees, submodules and Git ignored/untracked status did not apply. No repository was initialized and no Git history was changed. `evidence/preserved-baseline-hashes.json` records the preserved original brief and discovery baseline. Existing personal browser data and protected application state were not inspected or modified; QA used isolated browser-managed contexts.

## Review gate

Review the EN/AR hero, mobile composition, portrait crop, shared-stem monogram and MD-to-path motion. Record owner feedback or approval in all three living records. Do not expand the design into Phase 2 or deploy until separately authorized.
