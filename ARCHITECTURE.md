# Prototype architecture — Phase 1 / 1.1

## Phase 6 local optimization — 2 December 2026

The Express SSR server compresses responses, caches fingerprinted assets immutably, and sets basic browser security headers. `apps/web/app/seo.server.ts` gates indexable metadata on an explicit flag and valid HTTPS root URL. `routes/sitemap.ts` reads only published project revisions; the shared root creates canonical and translated alternate links using the project loader's actual translation path. The default local build stays noindex. The existing dynamic Three.js chunk remains behind `ParticleStage`; mobile loading is scheduled at idle, and data saver/2G users receive the static MD artwork. `PERFORMANCE_REPORT.md` records measured effects and remaining limits.


## Phase 5 recheck corrections — 2 December 2026

Project detail loaders resolve the alternate locale's published slug using the stable project ID and send that path to the shared header. If the translation is unpublished, the switch targets the other locale's project library. The public browser runner now uses an isolated API/database and the published-data contract; historical Phase 2 fixture checks remain evidence only. `WEB_BUILD_DIRECTORY` can direct a fresh public build and local server to an isolated retained output path, preserving earlier build artifacts during rechecks.

## Phase 5 public integration — 2 December 2026

`apps/web/app/data/public-content.server.ts` is the server-only adapter for published API reads. Route loaders feed the existing presentation components localized content, projects, journey and résumé records; root settings supply published privacy/social fields. Public media goes through a same-origin resource route and remains subject to API publication state. `apps/web/app/services/inquiries.server.ts` forwards the four-step form to the API with a stable client-generated idempotency key and a 15-second timeout. The browser retains the key through a failed attempt and changes it when the payload changes. The API remains responsible for validation, file signatures, rate limits and durable transactions. No new dependency or migration was needed. `apps/api/src/public.ts` now projects settings into an explicit public field set so notification addresses are never returned by that endpoint. The original owner-supplied identity and UI labels remain as local fallback copy; unapproved projects, résumé entries and media no longer come from Phase 2 fixtures.

## Phase 4 private CMS — 2 December 2026

`apps/admin` is a private React/Vite/strict-TypeScript SPA, independent of the server-rendered public `apps/web` bundle. Its API client keeps the CSRF token in memory and sends the HttpOnly session cookie through credentialed requests. The server, never the navigation state, enforces admin authorization. The CMS uses explicit locale-specific draft/save/publish workflows, six fixed homepage slots, focused editors for content, projects, media and inquiries, and authenticated previews. The admin origin is configured exactly; production cross-origin cookie behavior must be reviewed on the selected domains. `ADMIN_GUIDE.md` gives the operator workflow.

The Phase 0 plan proposed Ant Design and TanStack Query. The local implementation instead uses semantic native controls, a small typed request helper and scoped React state. This is a deliberate design/maintenance choice for one administrator and a small set of bounded records: it keeps the private bundle visually aligned with the approved MD editorial identity and avoids a second component theme or cache dependency. Refreshes follow each mutation; browser checks cover the affected paths. Styling is isolated in `apps/admin/src/studio.css`, away from the public CSS. This choice should be revisited if concurrent operators or a larger query graph are introduced.

The API adds strict per-kind JSON validation, content/media/project publication references, exact-ID-confirmed project and review-media deletion, audit-preserving archive/restore, real search/pagination of inquiries, and protected media usage/preview. Two additive migrations add project URLs and résumé summary/project content kinds. Permanent inquiry deletion and notification delivery are explicitly held pending owner policy/provider decisions. The public website remains on Phase 2 fixtures, and its form remains disabled until a separately authorized Phase 5.

## Phase 3 backend and database — 2 December 2026

`apps/api` is an independent Express 5/strict TypeScript service with PostgreSQL 16 and Prisma 6.19.3. `packages/shared` owns Zod inquiry/project/locale contracts. The API separates configuration, security, publication reads, administrative mutations, inquiry transactions and media storage. The database uses locale-specific draft/published revisions for editable content and projects, stable project IDs, relational media/technology associations, protected inquiries, server-side sessions and audit history. SQL migrations are reviewed and additive after the initial schema. See `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md` and `SECURITY_REPORT.md`.

Public routes expose only published revisions and approved media. Inquiries validate server-side, persist the reference/status/attachment metadata transactionally and return success only after commit. Private files are outside the web root and require an authenticated admin read. Admin mutations require a revocable cookie session, exact origin and CSRF token. Rate limits use a shared PostgreSQL counter. An isolated local PostgreSQL cluster and separate logical restore target verified the implementation; no existing project database/service or Docker state was changed.

Phase 3 does not connect the Phase 2 frontend or create the Phase 4 dashboard. The development adapter and disabled form remain in place until Phase 5, when real published content and the submission service will be connected after owner content/rights review. Production hosting, retention, storage provider, trusted proxy settings and the remaining Prisma toolchain advisories require decisions and verification before deployment.

## Phase 2 public frontend — 30 November 2026

The Phase 1.1 React Router SSR, Vite, strict TypeScript, Three.js lifecycle and CSS token architecture remain in place. Public routes now include `/:locale`, `/:locale/projects`, `/:locale/projects/:slug`, `/:locale/resume`, `/:locale/start-a-project` and `/:locale/privacy`. Obsolete `/preview/` paths redirect locally to their implemented destinations. Each route validates locale; unknown project slugs return 404. Every route emits localized title, description and Open Graph basics. Canonical/alternate URLs are conditional on a configured site URL; no production domain is assumed. Local preview remains noindex and loopback-only.

`app/content/public.ts` defines development fixtures and localized UI text. `app/data/public-content.server.ts` is the typed read boundary used by server loaders. Presentation components receive project and milestone records through loader props. Phase 5 can replace this adapter with published-only API reads without rewriting the project views. `app/services/inquiries.ts` defines the typed submission boundary; the current adapter returns unavailable. The four-step form validates client input for navigation but has no successful submit path. Server validation, secure uploads and durable reference generation belong to Phase 3.

The new component layer is `PublicShell`, `ProjectVisual` and `HomeSections`, with route-level composition for library, case study, résumé, inquiry and privacy. `phase2.css` extends the approved tokens and uses logical properties for RTL. Conceptual project drawings are CSS-native and do not disclose client media. The existing particle engine remains dynamically imported only on the homepage and retains pause, reduced-motion, fallback and disposal behavior.

The site uses a development fixture source because the CMS/API do not yet exist. No fake endpoint, database, admin access, public upload, PDF file or production service was created. The precise contracts and integration requirements are in `FRONTEND_DATA_CONTRACTS.md`; actual verification and limitations are in `PHASE_2_REPORT.md`.

29 November 2026. Implementation decisions for the authorized local prototype; Phase 2 and production remain gated.

## Public rendering

React Router framework mode with Vite, React and strict TypeScript implements the Phase 0 SSR recommendation in `apps/web`. Every localized route returns actual text, navigation and metadata in HTML. The root redirects to `/en`; only `en` and `ar` are accepted. Unknown locales and prototype destinations return 404. This preserves the requested React/Vite foundation while adding server rendering for discoverability and resilient content. Reference: https://reactrouter.com/api/framework-conventions/react-router.config.ts.

Typed, authored bilingual fixtures live in `app/content/prototype.ts`, explicitly separated from views. A future server loader can replace the fixture lookup with a published-content repository. Two locales and no pluralized dynamic content do not yet justify i18next. CSS token and component layers use logical properties; native CSS replaces the proposed Sass because this foundation needs no preprocessors. These are deliberate reductions in dependencies, not changes to the localization or CMS requirements.

## Boundaries

Routes own request validation, localized metadata and page composition. Components own navigation, portrait, hero and the motion viewport. `scene/geometry.ts` is pure geometry; `scene/engine.client.ts` owns Three.js, shader uniforms and GPU lifecycle. The engine is dynamically imported after content hydrates. It never holds essential text or receives personal data. Local component state is sufficient; no global state library or animation framework is needed.

Only the hero and an About transition study are implemented. Projects, Journey, Contact and Start a Project lead to honest localized scope notes under `/preview/`. They collect no data and make no submission promise. The six-section production structure remains unchanged in the discovery baseline.

## Later integration

Future `apps/api`, `apps/admin` and `packages/shared` retain the discovery plan's domain/persistence/contracts separation. They are not scaffolded in this phase. Public loaders will read only published localized revisions; APIs will validate and authorize on the server. Inquiry success must require durable commit. No database, CMS, sessions, analytics, email service or hosting is provisioned.

## Local-only assets and operation

The portrait is a faithful resized WebP derivative of the owner-authorized BASMA founder PNG. Source pixels and natural facial features remain unchanged. Local use only; no publication clearance. Fonts are self-hosted through Fontsource packages with licenses retained. Preview binds loopback and emits noindex metadata. Git checkpoint 41aa04acbe744233b48cf51d5420e46163cd4a53 was created at the owner request before Phase 1.1 changes. The Phase 1 build is separately retained with verified hashes in evidence/phase-1-build-before-1-1. Legacy source and original portrait remain unchanged.

## Renderer lifecycle

`ParticleStage` observes reduced-motion and viewport media queries. Reduced motion never imports Three.js. Entering or leaving the mobile breakpoint disposes the old engine before creating the appropriate particle budget. The engine uses an aspect-aware perspective camera, deterministic start/destination buffers and two shader-driven draw calls: points plus longitudinal ribbon filaments. Both use matching source/destination buffers. The Phase 1.1 destination is connected architectural terraces with internal routes, replacing the simple paths. Native scroll changes a damped uniform; it does not re-render React per frame. Fine-pointer input only changes small rotation targets. DPR caps and sustained-frame degradation bound GPU work. Adaptive rendering hides filaments and draws 55% of the points; low-discrepancy ordering retains the complete shape in that prefix. Intersection/visibility events stop animation scheduling; pause and unmount release GPU resources and listeners. Constructor failure, import failure and context loss keep the server-rendered SVG fallback visible. Reference: https://threejs.org/docs/pages/WebGLRenderer.

## Verification and dependency selection

Versions are exact in the manifests and npm lockfile: React/React DOM 19.3.1, React Router and its server/build packages 8.5.3, Vite 8.4.0, TypeScript 7.0.2, Three.js 0.187.0. These were resolved from the registry during implementation and checked against installed types. In this installed React Router version, route metadata receives `loaderData`; earlier `data` examples do not apply. Runtime imports from Three.js remain in a separate dynamic chunk. The framework server uses Express only to serve the SSR build and public files on loopback; it implements no business API.

Tests cover typed source, pure geometry invariants, real Chromium navigation/fallbacks, ten responsive layouts and automated accessibility. Baseline evidence is in PHASE_1_REPORT.md; refined screenshots, comparison and lab measurements are in PHASE_1_1_REPORT.md. This is a prototype, not a completed security, accessibility or cross-device certification.

## Phase 1.1 refinement boundary

SSR, routing, localization, package versions, fixture boundaries and server behavior are unchanged. Portrait removal is an editable SVG silhouette plus CSS transparency applied to the existing WebP; original RGB is retained. The extraction script is source-specific, not a general background-removal service. Three HTML/canvas studies live under public/studies for local review. Scene implementation remains isolated from React content, with no additional runtime dependency. See DESIGN_SYSTEM.md and assets/PORTRAIT_PHASE_1_1.md.
