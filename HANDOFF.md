# Technical handoff — Phase 2 frontend

**2 December 2026.** Phase 2 public frontend is locally implemented on `codex/phase-2` and awaits owner visual approval. Phase 1.1 Direction B remains approved as the design foundation. No Phase 3 work or production deployment is authorized.

## Resume here

Canonical root: `C:\Projects\Personal\moaz_portfolio`. Read `AGENTS.md`, `PROJECT_STATUS.md`, `DECISIONS.md`, `MASTER_PROMPT.md`, `PHASE_2_REPORT.md`, `FRONTEND_DATA_CONTRACTS.md`, `DESIGN_SYSTEM.md` and `ARCHITECTURE.md`. The four Phase 0 reports remain the discovery baseline. The Phase 1.1 checkpoint is `cad6da2` / tag `phase-1.1-approved`; preserve it and the ignored evidence/build snapshots. Phase 2 implementation checkpoint is `aa95347` on `codex/phase-2`. Nothing was pushed or deployed.

## Implemented boundaries

- `apps/web/app/routes`: six-section localized homepage, project library/detail, print résumé, four-step inquiry frontend and privacy page. Legacy `/preview/` paths redirect to implemented pages.
- `apps/web/app/content/public.ts` and `data/public-content.server.ts`: typed bilingual development fixtures and server read adapter. Replace the adapter with published-only API reads during Phase 5.
- `apps/web/app/services/inquiries.ts`: typed future submission contract. Current form cannot submit or upload; a durable success receipt requires Phase 3 persistence and Phase 5 integration.
- `apps/web/app/components` and `styles/phase2.css`: editorial sections and original conceptual product diagrams. Existing Three.js geometry/lifecycle, reduced-motion fallback and local-only portrait remain.

## Evidence and checks

`PHASE_2_REPORT.md` links the final EN/AR screenshots at 1440, 1280, 768, 390 and 360 px, representative dedicated pages, full-homepage browser recording and raw performance results. Typecheck, production build, five geometry tests, the Phase 2 route/form suite and the retained 17 browser checks passed. Twenty-six layout/route combinations had no horizontal overflow or automated axe violations. Cold mobile lab LCP medians were 2.136 s EN and 2.376 s AR, slower than Phase 1.1. Physical devices, other browser engines, screen readers and field measurements remain open.

To run locally, use `npm run dev`, or `npm run build` then `$env:PORT='5176'; npm start` for a separate loopback production preview. Check existing listeners before choosing a port. Use `TEST_BASE_URL` for browser/performance scripts; run performance in isolation. Do not remove ignored evidence or browser/CDP data.

## Open decisions and next action

The owner needs to visually approve or request refinement of Phase 2. Public portrait permission, case-study roles/client disclosures/cleared media, current bilingual résumé facts and PDFs, verified contact/Academy destinations, privacy details and final site URL remain unresolved. Keep the local preview noindex and do not deploy. Obtain separate authorization before Phase 3.
