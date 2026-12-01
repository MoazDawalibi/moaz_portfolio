# Phase 2 — public website frontend

2 December 2026. Local implementation checkpoint `aa95347` on branch `codex/phase-2`, starting from approved commit `cad6da2` / tag `phase-1.1-approved`. The owner authorized Phase 2 in the attached continuation request. This report requests visual approval of the completed frontend; it does not imply production publication or authorize Phase 3.

## Delivered

- Six-section EN/AR homepage in the approved order: Hero, About & Expertise, Selected Work, Beyond Development, My Journey, Let's Work Together.
- Focused hero refinements: clearer surname/scene separation, modest particle depth adjustment, stronger professional description and founder statement. The local-only portrait remains replaceable and unchanged as an asset.
- Three editorial featured cases and a four-project searchable/filterable library; stable project detail routes with optional sections hidden when unavailable. Product drawings are original concepts, not client screenshots.
- Interactive bilingual résumé with a print layout. No PDF link appears until a current approved PDF exists.
- Four-step bilingual inquiry UI with validation, state preservation, review and explicit unavailable submission. No data is sent or stored.
- Bilingual privacy architecture, localized metadata, active navigation, legacy preview redirects, configurable canonical URL boundary and SSR public content. Typed development repository and inquiry service contracts are in `FRONTEND_DATA_CONTRACTS.md`.
- No backend, database, admin interface, production inquiry persistence, hosting configuration or deployment.

## Verification

The approved Phase 1.1 build was copied and hash-verified before regeneration: `evidence/phase-1-1-build-before-2`, 75 matching files. The original brief, four Phase 0 reports, Git checkpoint and protected assets were not edited.

Final production build on loopback port 5176: `npm run typecheck`, `npm run build`, five geometry tests, the Phase 2 route/form/browser suite and the retained 17-check browser behavior suite all passed. Final Phase 2 screenshots and machine-readable results: `evidence/phase-2-review-2026-12-01T23-05-26-294Z`. Retained WebGL/reduced-motion results: `evidence/review-2026-11-29T20-55-03-607Z`. Ten EN/AR homepage layouts at 1440, 1280, 768, 390 and 360 px plus sixteen representative desktop/mobile page routes had zero horizontal overflow and zero automated axe violations. No page errors were observed. The suites cover localized SSR, 404s, language switching, search/filter/empty state, optional case fields, multi-step validation, keyboard navigation, WebGL failure/context loss, pause/resume, reduced motion and JavaScript-disabled navigation.

Representative actual captures:

| View | English | Arabic |
| --- | --- | --- |
| Desktop homepage | `evidence/phase-2-review-2026-12-01T23-05-26-294Z/en-home-1440.png` | `evidence/phase-2-review-2026-12-01T23-05-26-294Z/ar-home-1440.png` |
| Mobile homepage | `evidence/phase-2-review-2026-12-01T23-05-26-294Z/en-home-390.png` | `evidence/phase-2-review-2026-12-01T23-05-26-294Z/ar-home-390.png` |
| Scrolled About / sculpture | `evidence/phase-2-review-2026-12-01T23-05-26-294Z/en-about-1440.png` | `evidence/phase-2-review-2026-12-01T23-05-26-294Z/ar-about-390.png` |
| Other routes | `projects.png`, `project-detail.png`, `resume.png`, `inquiry.png`, `privacy.png` in the same folder | `inquiry-ar.png` in the same folder |

Full-page screenshots show the sticky scene at capture time. The dedicated About screenshots show its scroll state. An actual English 1440 × 900 browser recording scrolls the full homepage through the footer: `evidence/phase-2-motion-2026-11-29T21-04-15-936Z/page@c98b813ed6a3d418e15c7ccb135cfb53.webm`. Visual inspection prompted a shorter mobile About gap, removal of a contrast failure in decorative lettering, and corrected résumé heading scale on mobile after an overflow failure. Both failed review runs remain retained as evidence. The print résumé was rendered and inspected; a pale introduction was corrected, and final print captures are `evidence/phase-2-review-2026-12-01T23-05-26-294Z/resume-print-final.png` and `resume-print-ar.png` in the same folder (computed introduction color `#111` on white in both languages).

## Performance

Comparable three-run cold mobile lab measurement, production Express on loopback, Chrome 158, 390 × 844 DPR 1, touch emulation, 4× CPU slowdown, 150 ms latency, 1.6 Mbps down / 750 Kbps up, disabled cache, no HTTP compression. Latest raw results: `evidence/performance-2026-11-29T21-02-54-635Z/results.json`. The main LCP element is the portrait. An image preload was added; the repeated measurement did not establish a material English improvement.

| Metric | Phase 1.1 EN / AR | Phase 2 EN / AR |
| --- | --- | --- |
| Median LCP | 1.280 / 1.348 s | 2.136 / 2.376 s |
| Median CLS | 0.00223 / 0.00560 | 0 / 0.00616 |
| Median transferred bytes | 1,023,978 / 1,153,810 | 1,082,304 / 1,279,752 |
| Median frame interval | 8.3 / 8.3 ms | 8.3 / 8.3 ms |

LCP remains below the 2.5 s target in this lab, with a material regression from the shorter prototype. The Arabic result has little headroom. The visual expansion increased content and font transfer; further route/content/font tuning needs measurement in Phase 6. These are lab observations, not physical-device or field results. The deferred Three.js chunk remains about 538 kB minified / 134 kB gzip. No Lighthouse score, field INP or accessibility certification is claimed.

## Editorial and approval limits

- The founder portrait is approved for local development only. Do not deploy or publish it without explicit public-use approval.
- BASMA Platform, Study Mate and BASMA Website are documented product scopes, but personal contributions, client disclosures and screenshots still need confirmation. The local pages state this honestly. DayFlow is a private project represented without private records.
- Current EN/AR résumé facts, graduation/completion status, employment dates, PDF files and language proficiency need owner review. The legacy PDF is not exposed as a working download.
- Professional email/phone and personal/Academy links are not publicly enabled until confirmed. BASMA and Academy are distinguished by authored descriptions; no unverified outbound destination is shown.
- Privacy retention, hosting, analytics, storage and contact details require owner approval before production. The form cannot submit until Phase 3 persistence and Phase 5 integration.
- Physical devices, Safari/Firefox, screen reader, real touch/GPU thermal behavior and field performance remain untested.

Next gate: owner visual review of Phase 2. Phase 3 and deployment require separate authorization.
