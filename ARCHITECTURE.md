# Phase 1 architecture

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

The portrait is a faithful resized WebP derivative of the owner-authorized BASMA founder PNG. Source pixels and natural facial features remain unchanged. Local use only; no publication clearance. Fonts are self-hosted through Fontsource packages with licenses retained. Preview binds loopback and emits noindex metadata. No Git repository exists at the canonical root as of initial inspection; no history or legacy source is changed.

## Renderer lifecycle

`ParticleStage` observes reduced-motion and viewport media queries. Reduced motion never imports Three.js. Entering or leaving the mobile breakpoint disposes the old engine before creating the appropriate particle budget. The engine uses an aspect-aware perspective camera, deterministic start/destination buffers and one shader-driven points draw call. Native scroll changes a damped uniform; it does not re-render React per frame. Fine-pointer input only changes small rotation targets. DPR caps and sustained-frame degradation bound GPU work. Intersection/visibility events stop animation scheduling; pause and unmount release GPU resources and listeners. Constructor failure, import failure and context loss keep the server-rendered SVG fallback visible. Reference: https://threejs.org/docs/pages/WebGLRenderer.

## Verification and dependency selection

Versions are exact in the manifests and npm lockfile: React/React DOM 19.3.1, React Router and its server/build packages 8.5.3, Vite 8.4.0, TypeScript 7.0.2, Three.js 0.187.0. These were resolved from the registry during implementation and checked against installed types. In this installed React Router version, route metadata receives `loaderData`; earlier `data` examples do not apply. Runtime imports from Three.js remain in a separate dynamic chunk. The framework server uses Express only to serve the SSR build and public files on loopback; it implements no business API.

Tests cover typed source, pure geometry invariants, real Chromium navigation/fallbacks, ten responsive layouts and automated accessibility. Actual screenshots and lab measurements are linked in PHASE_1_REPORT.md. This is a prototype, not a completed security, accessibility or cross-device certification.
