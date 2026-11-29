# Phase 1.1 — Creative direction refinement

29 November 2026 · Refined local prototype submitted for visual review. **Phase 1's visual direction was rejected. Phase 1.1 is not yet owner-approved. Phase 2 and production deployment remain unauthorized.**

## Review the result

Open [English](http://127.0.0.1:5173/en), [Arabic](http://127.0.0.1:5173/ar), or the [three direction studies](http://127.0.0.1:5173/studies/phase-1-1.html?direction=b). Preview is loopback-only and emits noindex. The running application remains the hero and About transition study; destination pages explain later-phase scope and collect no information.

The selected implementation is **B — Human × Technology**: an asymmetrical name composition, original masked portrait, larger volumetric MD ribbon, and continuous reorganization into connected digital architecture. Mobile has a lateral portrait crop and compact sculpture above full-width copy; Arabic has independently adjusted type, positioning and reading edges. The face and MD are never mirrored.

## Three directions and selection

The three concepts were rendered before the final scene redesign. The studies use HTML and projected canvas geometry at 1440 × 900; they are intentionally lightweight composition studies, not three complete WebGL sites. Study controls switch among the three. Only B was developed into the bilingual, responsive Three.js prototype.

| Criterion | A · Digital Identity | B · Human × Technology | C · Immersive Digital Space |
| --- | --- | --- | --- |
| Composition / originality | Portrait inside a surrounding luminous identity ring; familiar left-text/right-person hierarchy | First name, offset surname, person and swept structure occupy distinct overlapping zones | Centered person within a large receding spatial field; name spans the environment |
| Usability | Very immediate reading order and CTA | Clear name and primary action, with more deliberate asymmetry; requires protected copy space | Environment competes with copy and could distract from the primary action |
| Technical feasibility | Relatively simple sculpture and portrait layering | Feasible with deterministic geometry, two draws and native scrolling | Feasible, but a larger environment needs more camera and occlusion work |
| Performance outlook | Low scene complexity | Modest extra filament draw; retains point budgets and dynamic import | Greatest fill-area and responsive-composition risk if developed fully |
| Professional credibility | Person is prominent, but close to a familiar portfolio layout | Best relationship between the person, editorial identity and engineered form | Memorable spatial scale, but the person risks becoming a small element in the environment |

**Selection rationale:** B provides the strongest balance of originality and a legible professional introduction. A remains too close to the rejected conventional composition; C gives too much attention to the environment. The final B implementation replaces the study's loose ribbon with recognizable MD geometry and a connected architectural destination. These are design judgments by this chat, not measured user preferences or owner approval.

Rendered concepts: [A](evidence/studies-2026-11-29T20-28-03-199Z/direction-a.png), [B](evidence/studies-2026-11-29T20-28-03-199Z/direction-b.png), [C](evidence/studies-2026-11-29T20-28-03-199Z/direction-c.png). Source: [phase-1-1.html](apps/web/public/studies/phase-1-1.html). Capture script: [studies.mjs](tests/studies.mjs).

## Changes from Phase 1

| Area | Phase 1 | Phase 1.1 |
| --- | --- | --- |
| Hero | Conventional portrait/copy composition | Large offset name spanning person and central sculpture; supporting copy opposite the portrait |
| Portrait | Visible light studio plane | Original RGB with editable silhouette mask, restrained edge light and a fading lower crop |
| Signature geometry | Smaller particle MD | Twisted volumetric MD ribbon, violet depth shading and longitudinal filaments |
| About transition | Simple intersecting paths | Three architectural terraces with internal routes and a shared spine; continuous tilt, pullback and spatial relocation |
| Mobile | More vertically separated portrait and scene | Lateral portrait crop and compact overlapping identity; readable copy and actions beneath |
| Arabic | Existing authored RTL foundation | Reworked name offset, portrait placement, body sizing and scene destination position |
| Fallback | Server-rendered MD | Retained, with an independent section observer placing static art clear of About copy |
| Rendering | One points draw; 6,000 / 2,000 points | Two draws for points/filaments; same point budgets; one draw in adaptive mode |
| Engineering | SSR, localization and lifecycle foundation | Preserved boundaries, packages, routes and functional behavior; expanded geometry/fallback validation |

The scene uses deterministic point distributions and paired source/destination buffers. Every reduced-count prefix still covers the whole identity. Desktop uses 18 filaments × 360 samples; mobile 10 × 200. DPR remains capped at 1.5 / 1.25. Sustained slow frames drop DPR to 1, retain 55% of points and hide filaments. No texture, post-processing chain, extra animation framework or new runtime dependency was added.

Native scrolling drives a damped shader morph and camera movement. Fine-pointer parallax is restrained. No wheel interception, scroll lock or delayed essential text was introduced. Static placement and control positioning use a discrete IntersectionObserver independent of WebGL, including paused and reduced-motion states.

## Portrait integrity and preservation

The original BASMA founder photo and both Phase 1 WebP derivatives are unchanged. Only an SVG silhouette and CSS opacity/edge treatment are used by the application. The generative extraction trial altered details and was rejected; it is retained as evidence and never displayed by the site. See [portrait provenance](assets/PORTRAIT_PHASE_1_1.md) for the source hash, method, source-specific limitations and unused trial path. Portrait use remains local-only.

Git checkpoint **41aa04acbe744233b48cf51d5420e46163cd4a53** was created before major changes. No repository existed initially. The checkpoint used a one-command Codex author identity because no local author was configured; no global Git identity was changed. It contains the Phase 1 source and documentation. Existing evidence/reference assets remain retained separately. The original Phase 1 build was copied and verified, 58 files, under [the preservation manifest](evidence/phase-1-build-before-1-1/preservation-manifest.json). Intermediate build snapshots and failed review evidence were also retained.

The original brief and all four Phase 0 reports still match their preserved hashes: [verification](evidence/phase-1-1/baseline-verification.json). The Phase 1 report remains unchanged as the baseline. No source retirement, deployment, database or service migration was performed.

## Actual screenshots and motion

Final review: `evidence/review-2026-11-29T20-24-59-736Z`. Captured on Chrome 158.0.8127.88, DPR 1. Desktop/tablet screenshots use 1000 px viewport height; mobile uses 844 px. Both languages were checked at 1440, 1280, 768, 390 and 360 px. The folder contains hero and full-page captures for every width, dedicated scroll-state captures at 1440/390, and fallback captures. Full-page images alone do not reproduce every position of a sticky scene; use the dedicated About captures and motion recording.

| Review | English | Arabic |
| --- | --- | --- |
| Desktop hero · 1440 | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/en-1440-hero.png) | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/ar-1440-hero.png) |
| Desktop About · 1440 | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/en-1440-paths.png) | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/ar-1440-paths.png) |
| Tablet · 768 | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/en-768-hero.png) | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/ar-768-hero.png) |
| Mobile hero · 390 | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/en-390-hero.png) | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/ar-390-hero.png) |
| Mobile About · 390 | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/en-390-paths.png) | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/ar-390-paths.png) |
| Small mobile · 360 | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/en-360-hero.png) | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/ar-360-hero.png) |
| Reduced-motion About | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/en-reduced-about-390.png) | [Screenshot](evidence/review-2026-11-29T20-24-59-736Z/ar-reduced-about-390.png) |

[Actual motion recording](evidence/motion-2026-11-29T20-25-33-497Z/page@768cb0a1eaf173ce43d1bea95be5c0e7.webm) — English 1440 × 900, pointer response, native scroll into the architectural form, and return. The verified recording is 15.2 seconds at 1440 × 900. This is browser-recorded WebM, not generated video. No mobile hardware claim is made.

## Verification

- Strict TypeScript and production build passed. The build still flags the deferred Three.js chunk at roughly 538 kB minified / 134 kB gzip.
- Five geometry tests passed: finite/bounded buffers, connected terrace spine, matching filament buffers, deterministic output, and full identity coverage after adaptive draw reduction.
- All 17 browser behavior checks passed. They exercise SSR/metadata/direction, invalid routes, skip link, keyboard/menu behavior, language equivalence, CTA destinations, mobile navigation, pause/resume, unmount/remount, budgets/offscreen pause, context loss, renderer failure, reduced motion and JavaScript-disabled navigation. Reduced-motion checks now include the About scroll state.
- Ten layout combinations returned zero horizontal overflow and zero automated axe violations for WCAG 2 A/AA, 2.1 AA and 2.2 AA rules. No page errors were recorded. [Machine-readable result](evidence/review-2026-11-29T20-24-59-736Z/results.json).
- Visual iterations corrected mobile static-SVG overflow, a hydration-readiness race in the keyboard test, tablet scene/copy interference, reduced-mode About overlap and motion-control overlap with the mobile sculpture. Retained initial failures are evidence, not the final result.

Automated accessibility checks do not constitute certification. Physical devices, Safari/Firefox, screen-reader review, sustained thermal behavior and field interaction data remain untested. No Lighthouse score is claimed. The source-specific silhouette still needs public-use edge/rights review before publication.

## Performance comparison

Baseline: [Phase 1 measurements](evidence/performance-2026-11-29T19-43-09-830Z/results.json). Final refined measurements: [Phase 1.1 results](evidence/performance-2026-11-29T20-25-50-673Z/results.json).

Same harness and conditions: production Express on loopback, no HTTP compression; Chrome 158.0.8127.88; 390 × 844, DPR 1, mobile/touch emulation, CPU 4× slowdown, 150 ms latency, 1.6 Mbps down / 750 Kbps up, fresh cold contexts and disabled cache. Three runs per language. Final performance runs were sequential and isolated from automated screenshots and motion recording.

| Metric | EN Phase 1 | EN Phase 1.1 | AR Phase 1 | AR Phase 1.1 |
| --- | --- | --- | --- | --- |
| Median LCP | 1.608 s | 1.280 s | 1.432 s | 1.348 s |
| Median CLS | 0.00000 | 0.00223 | 0.00621 | 0.00560 |
| Median TTFB | 152.5 ms | 151.6 ms | 152.2 ms | 151.4 ms |
| Median transferred bytes | 1,011,877 | 1,023,978 | 1,141,939 | 1,153,810 |
| rAF median / p95 | 8.3 / 8.4 ms | 8.3 / 8.4 ms | 8.3 / 8.4 ms | 8.3 / 8.4 ms |
| Maximum observed menu interaction | 144 ms | 40 ms | 88 ms | 32 ms |

Transfer growth: EN 1.20%; AR 1.04%.

LCP values are three-run lab medians, not field guarantees. Small run-to-run differences should not be treated as statistically established improvements. CLS remains low. Transferred bytes include the uncompressed deferred renderer; Arabic loads additional font data. Frame intervals are requestAnimationFrame observations on this laptop, not GPU timings or proof of physical-phone frame rate. The menu-click interaction maximum is a limited lab observation, not field INP. Earlier measurement sets are retained but superseded by the final set above.

## Handoff and approval gate

Updated documents: [design system](DESIGN_SYSTEM.md), [architecture](ARCHITECTURE.md), [status](PROJECT_STATUS.md), [decisions](DECISIONS.md), [handoff](HANDOFF.md), and portrait provenance. Application source remains in `apps/web`, with pure scene geometry and explicit GPU lifecycle separated from React content. The package manifests and lockfile are unchanged.

To resume locally, use `npm start` with the current build, or `npm run dev` for development. Preserve retained builds/evidence before regeneration, follow the laptop policy, and identify any existing preview process before stopping it. Run `npm run typecheck`, `npm test`, `node tests/browser.mjs`, `node tests/motion.mjs` and `node tests/performance.mjs`; run the performance script alone. `node tests/studies.mjs` reproduces the concept captures.

**Requested review:** approve or request revisions to Direction B, the EN/AR name composition, portrait integration, MD volume, mobile hierarchy and Hero-to-About transition. Visual approval and authorization to start Phase 2 must be recorded explicitly. No Phase 2 or production deployment has begun.
