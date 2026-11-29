# Technical handoff — approved Phase 1.1

**29 November 2026. The owner visually approved Direction B — Human × Technology as the design foundation. Phase 2 has not started. The owner expressly prohibited Phase 2 implementation in this conversation.**

## Resume point

Canonical root: C:\Projects\Personal\moaz_portfolio. Approval checkpoint: Git tag **phase-1.1-approved** on master. Prior Phase 1 checkpoint: 41aa04acbe744233b48cf51d5420e46163cd4a53. The new checkpoint preserves the approved application, assets, studies, tests and approval records; it does not implement the pending refinements. No push or deployment is authorized by this closure.

Read AGENTS.md, PROJECT_STATUS.md, DECISIONS.md and MASTER_PROMPT.md first, then DESIGN_SYSTEM.md and ARCHITECTURE.md. Read all four Phase 0 reports before Phase 2 work. PHASE_1_1_REPORT.md and its evidence are historical pre-approval delivery records; their pending-review language and the prototype footer predate the owner's approval. The current approval is recorded in DECISIONS.md. Do not reopen the foundation approval gate.

## Preserve and refine

Preserve the current creative direction, typography, MD particle sculpture, architectural scroll transformation and visual identity. Apply the same editorial, cinematic and custom-designed language to the remaining homepage sections. Avoid generic card grids, repetitive layouts, AI-generated aesthetics and conventional portfolio section templates. Preserve the exact six-section order and authored English/Arabic with LTR/RTL parity.

Pending Phase 2 refinements, not implemented here:

1. Improve visual separation between the surname and the MD sculpture while preserving the editorial composition.
2. Slightly improve particle depth and purple lighting without excessive glow.
3. Increase the visual prominence of the professional description.
4. Give the Founder of BASMA & BASMA Academy statement greater importance, preserving the distinction between the two organizations.
5. Preserve the current portrait as a replaceable asset with local-only permission until final approval; design approval does not grant public portrait rights.

## Technical map

| Area | Current boundary / paths |
| --- | --- |
| Rendering and routing | React Router framework SSR, Vite, React, strict TypeScript; apps/web/app/routes and root.tsx |
| Authored content | apps/web/app/content/prototype.ts; future published-content loader boundary, no CMS/API yet |
| Hero, professional/founder hierarchy and portrait | apps/web/app/components/Hero.tsx; app/styles/global.css and tokens.css |
| Pure procedural geometry | apps/web/app/scene/geometry.ts; deterministic MD ribbon and connected terraces |
| Three.js lifecycle | apps/web/app/scene/engine.client.ts; dynamic import, 6,000/2,000 points, two draw calls, DPR caps and adaptive reduction |
| Motion and fallback state | apps/web/app/components/ParticleStage.tsx; reduced motion, pause, section observer and explicit disposal |
| Portrait replacement | apps/web/public/media/moaz-*.webp, portrait-silhouette-v2.svg; assets/PORTRAIT_PHASE_1_1.md; source-specific mask script in scripts/create-portrait-mask.mjs |
| Scope | Hero and About study only; /preview destinations are honest scope notes and collect no data |

Keep semantic content/navigation independent of WebGL. Retain static fallbacks, keyboard/touch support, localized metadata, resource disposal and current module boundaries. Source, original assets and retained evidence are protected; do not regenerate a replacement portrait or publish local-only media.

## Run and validate

Use npm start with the retained production build, or npm run dev. Preview: http://127.0.0.1:5173/en and /ar. Studies: /studies/phase-1-1.html?direction=b. A development preview was also retained on 5174; verify actual listeners before starting/stopping owned previews. Preserve retained builds before regeneration.

Commands: npm run typecheck; npm test; node tests/browser.mjs; node tests/motion.mjs; node tests/performance.mjs. Run performance alone. node tests/studies.mjs captures the studies. TEST_BASE_URL can select a development preview for browser tests; final review uses production.

Retained Phase 1.1 validation: typecheck/build, five geometry tests and all 17 browser checks passed. Ten EN/AR layouts had no overflow or axe violations. Lab LCP medians: EN 1.280 s / AR 1.348 s. Physical-device, other-engine, screen-reader and field-performance review remain open. Evidence folders: evidence/review-2026-11-29T20-24-59-736Z, evidence/motion-2026-11-29T20-25-33-497Z and evidence/performance-2026-11-29T20-25-50-673Z. Conditions and all links are in PHASE_1_1_REPORT.md.

## Local preservation and next action

Generated evidence/build snapshots and assets/ScreenRecording_11-16-2026 18-22-52_1.mp4 are retained locally and ignored by Git. A source checkout alone does not contain those evidence binaries. Original brief/discovery hashes and portrait provenance remain verified; no original files were deleted. Preserve browser/CDP exclusions and protected local state.

This conversation ends after the approval checkpoint. In the next conversation, follow the owner's Phase 2 instruction from this approved baseline, record the coordinator/scope before implementation, and carry the five refinements into acceptance. Open content items: final portrait approval/public rights, project disclosures and cleared media, verified contributions, current EN/AR résumé and contact/Academy destinations. Production deployment remains separately gated.
