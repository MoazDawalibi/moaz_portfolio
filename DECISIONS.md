# Project decisions

**Current state, 2 December 2026: Local Phase 7 testing and production preparation are delivered for review. Production acceptance, Phase 2/4 visuals, real content/media rights, retention policy, Prisma remediation and deployment/indexing approval remain pending. Historical approvals retain their original scope.**

## 2 December 2026 — Private GitHub source repository

Source: owner's request to push the work to a new repository under `https://github.com/MoazDawalibi`. The repository `MoazDawalibi/moaz_portfolio` was created private while content and media rights await approval. Remote `main` points to the current Phase 7 source; the historical phase branches, legacy `master` and approved Phase 1.1 tag were preserved on the remote. This source-code upload does not approve public repository visibility, website deployment, indexing, asset publication or production acceptance. The GitHub connector lacked repository creation capability, so the authenticated GitHub UI created the empty private repository and Git pushed the existing history without force.


## 2 December 2026 — Phase 7 local decisions and unresolved owner gates

Source: the owner's conditional instruction to begin the next phase in a separate chat after the passing Phase 6 recheck. This phase introduced no new owner product, hosting, publication or deployment approval. Routine test decision: give `tests/admin-browser.mjs` a selectable isolated admin port (default 5194) and fail before test writes when the admin or API port is occupied; an unrelated service on 5174 caused a false test target. `TEST_REPORT.md` records the failure and passing rerun. Routine documentation decision: keep production configuration, migration, backup/restore and rollback as review drafts in `DEPLOYMENT_GUIDE.md` and `BACKUP_RESTORE.md` until exact resources and approvals exist.

The final acceptance record is `FINAL_PROJECT_REPORT.md`. Visual approval needs an approved, clean editorial dataset; synthetic profile media and accumulated test projects/social labels cannot prove final appearance. Four high Prisma-chain advisories, real content/rights, privacy/retention, host/storage/domain, offsite backups, independent production security and exact release/indexing approval remain open. No production change was performed.


## 2 December 2026 — Phase 6 recheck and Phase 7 local authorization

Source: owner's instruction «تست كلشي واذا كل الامور تمام انتقل للمرحلة يلي بعدها بشات منفصلة». The clean `9a1380a` handoff passed the executed API, integration, admin/public browser, SEO, performance, typecheck/build, Prisma, geometry and retained recovery-hash checks described in `TEST_REPORT.md`. A failed admin build command was a CLI argument error; a fresh isolated build passed with the correct invocation. The English public screenshot contains synthetic CMS media and does not resolve visual or portrait rights approval. This meets the condition for **local Phase 7 testing and production preparation in a new chat**. It does not approve real content, public indexing, production security or deployment. Four high Prisma-chain advisories remain a production gate. This recheck introduces no new product or architectural decision.


## 2 December 2026 — Phase 6 local implementation decisions

Source: the owner's conditional authorization to start local Phase 6 after the passing Phase 5 recheck. These choices do not approve indexing or deployment.

| Decision | Rationale and affected paths |
| --- | --- |
| Compress SSR and static text responses and cache fingerprinted assets immutably | The recorded mobile lab transferred over 1 MB per locale without HTTP compression. The final lab now transfers 321 KB EN / 518 KB AR under the same network and CPU throttling; the server condition changed. `apps/web/server.mjs`, `PERFORMANCE_REPORT.md`. |
| Keep MD WebGL dynamic and use a static composition for data saver and 2G | Preserve the authored 3D direction on supported devices while avoiding decorative GPU/network cost on constrained connections. Mobile creation waits for browser idle; existing visibility pause, reduced-motion fallback and disposal remain. `ParticleStage.tsx`, `tests/browser.mjs`. |
| Require an explicit HTTPS site URL and indexability flag for SEO exposure | Real domain, rights, privacy and content approvals remain pending. Keep local noindex; when explicitly configured, emit correct project-language URLs, published-only sitemap, metadata, structured data and an original MD sharing card. `seo.server.ts`, `root.tsx`, `sitemap.ts`, `server.mjs`, `tests/phase6-seo.mjs`. |
| Preserve image dimensions and prioritize detail hero media | Reduce layout movement without changing the CMS rights gate or publishing an unapproved portrait. `ProjectVisual.tsx`, `project.tsx`. |
| Add basic public server headers; retain Prisma security gate | Defense in depth for the SSR server. npm still reports four high advisories through the Prisma 6.19.3 production graph; major-version remediation requires migration/compatibility work. `server.mjs`, `SECURITY_REPORT.md`. |

The final local browser run passed 18/18 and the Phase 6 lab results are in `PERFORMANCE_REPORT.md`. No approval for Phase 7, search indexing or production deployment is inferred.

## 2 December 2026 — Phase 5 recheck and Phase 6 local authorization

Source: owner's instruction «تست كلشي واذا كل الامور تمام انتقل للمرحلة السادسة بشات منفصلة». The clean `9907693` handoff was retested. A real locale-switch defect for translated project slugs was corrected; the current public browser runner now tests published API content and the connected form. Phase 5 integration 11/11, public browser 17/17, admin browser 11/11, API 3/3, geometry 5/5, strict TypeScript, Prisma validation, isolated builds, EN/AR responsive/axe checks and logical restore/media hash checks passed. `TEST_REPORT.md` records exact evidence and conditions. This fulfills the condition for **local Phase 6 work in a separate chat**. It does not approve Phase 2/4 visuals, real content/portrait/client rights, privacy retention, production security or deployment. Four high Prisma-chain advisories persist and are a Phase 6/security and production gate.

Routine engineering decisions in this recheck: resolve the alternate project route by stable project ID and fall back to the destination locale's library when no translation is published; run active browser tests against the published API contract; allow an explicit isolated web build directory so tests preserve retained build output. These choices do not create new owner publication approval.

## 2 December 2026 — Phase 5 local integration decisions

Source: owner's conditional instruction to begin Phase 5 in a separate chat after the passing Phase 4 recheck. These are routine local implementation choices, not approval of publication, production or Phase 6.

| Decision | Rationale and affected paths |
| --- | --- |
| Read published API data in SSR route loaders through an explicit `PUBLIC_API_URL` | Retains the Phase 2 presentation boundary while removing project/journey fixtures from live routes. Missing API data fails visibly rather than silently showing unapproved cases. `apps/web/app/data/public-content.server.ts`, routes. |
| Proxy public media through the site and use the original silhouette until a portrait is approved in CMS | Keeps public paths same-origin and preserves the API's rights/publication check. No real portrait or client image was entered into isolated test data. `apps/web/app/routes/published-media.ts`, `Hero.tsx`. |
| Send inquiries through a same-origin action with a stable retry key | Prevents a success receipt before the API commits, supports safe retry after connection loss and keeps server validation/attachment storage in the API. The browser refreshes the key on payload changes. `apps/web/app/routes/start-project.tsx`, `services/inquiries.server.ts`. |
| Return an explicit safe public settings projection | Omits notification destination/configuration from public JSON while allowing published privacy/contact/site/social fields. `apps/api/src/public.ts`. |
| Keep the local preview noindex with synthetic only test content | Real claims, portrait, client media, résumé/PDF, privacy retention and destinations lack owner clearance; no production readiness is inferred. `PHASE_5_REPORT.md`, `TEST_REPORT.md`. |

Ten end-to-end checks, EN/AR screenshots, API/geometry tests, strict TypeScript/build, logical restore and media-hash proof passed under the recorded local conditions. Four high Prisma-chain advisories persist and are a production gate. This phase introduced no new owner approval.

## 2 December 2026 — Phase 4 recheck and Phase 5 authorization

Source: owner's instruction «تست كلشي واذا كل الامور تمام انتقل للمرحلة الخامسة بشات منفصلة». The Phase 4 checkout was clean at `e1e8aa5`. Web/admin/API TypeScript, Prisma schema, five geometry tests, three HTTP/PostgreSQL API tests, 11 admin browser workflows across 40 EN/AR layouts, six Phase 2 public checks, 17 public browser checks, a fresh admin build and mobile-lab performance all passed. A fresh logical backup was restored into a newly named target with API smoke; 15 isolated media files were hash-verified. The isolated cluster and preview were stopped. This meets the owner's condition for starting **local Phase 5 integration in a separate chat**. The authorization does not constitute visual approval of Phases 2 or 4, clearance of portrait/client media or claims, inquiry retention/privacy approval, or production deployment approval. Four high Prisma-chain advisories remain a production gate. Exact evidence is in `TEST_REPORT.md`.

## 2 December 2026 — Phase 4 local implementation and review

Source: owner's Phase 4 transition instruction recorded below; the choices in this entry are routine local implementation decisions within that scope, not owner approval of publication, Phase 5 or deployment.

| Decision | Rationale and affected paths |
| --- | --- |
| Build a separate bilingual private React/Vite CMS with custom editorial controls | Keeps the public SSR bundle independent and gives the single administrator an original MD interface. Native semantic controls and a small typed API client avoid the proposed Ant Design/TanStack theme/cache weight for this bounded workflow. `apps/admin`, `ARCHITECTURE.md`. |
| Keep locale-specific drafts and explicit publication | Preserves approved publication isolation; six homepage keys and initiative/profile/settings keys are fixed while journey/résumé entries use stable keys. `apps/admin`, `packages/shared`, `apps/api/src/admin.ts`. |
| Add strict kind-specific content data and publication-reference checks | Prevents unknown JSON fields, unsafe URLs and references to unapproved media or unpublished projects. Published references block project archive/unpublish. `packages/shared`, `apps/api/src/admin-extras.ts`. |
| Add project external/video URL columns and résumé summary/project content kinds through additive migrations | Fulfills CMS editing requirements without rewriting earlier data or changing the Phase 2 public fixture boundary. `apps/api/prisma/migrations/202612020003_project_links`, `202612020004_resume_content`. |
| Retain published media; allow only unused review-asset deletion and confirmed unpublished-project deletion | Protects rights/usage and gives exact-ID confirmation for the supported destructive CMS actions. Replacement creates a new immutable asset. `apps/api/src/admin-extras.ts`, `apps/admin`. |
| Hold inquiry deletion and notification delivery | The owner has not selected retention or a notification provider. Inquiries can be archived; enabling notification publication returns 409. This is a declared limitation, not a simulated workflow. `apps/api`, `ADMIN_GUIDE.md`. |

Implementation checkpoint `5c1af31` preserves the local CMS. The API, database restore/media checks and 40 bilingual layout captures passed; `PHASE_4_REPORT.md` and `TEST_REPORT.md` give conditions and limits. Four high Prisma-chain advisories remain unresolved, including under `npm audit --omit=dev`. No new owner approval was inferred from test success. The next phase is not authorized by this entry.

## 2 December 2026 — Phase 3 recheck and Phase 4 authorization

Source: owner's instruction «اذا خالص المرحلة التالتة تاكد من كلشي وانتقل للمرحلة الرابعة ب شات لحالها». The Phase 3 checkout was clean at `28f5c2b`. API/web typechecks, web build, five geometry tests, Prisma validation, checkpoint backup SHA-256/archive inspection and all three API tests on the retained isolated PostgreSQL target passed; the target was stopped after testing. `TEST_REPORT.md` records this repeat check. This satisfies the condition for beginning the local Phase 4 CMS in the new chat `04 - Admin Dashboard`. It is not Phase 2 visual approval, publication-rights approval, Phase 5 integration authorization or production deployment authorization. The four Prisma CLI advisories remain a production gate.

## 2 December 2026 — Phase 3 authorization

Source: owner's latest instruction in `02 - Frontend`: «اذا خالص كلشي من هي المرحلة انتقل للمرحلة التالتة ب شات جديدة». The local Phase 2 implementation and technical checks were complete, so this authorizes starting Phase 3 in a new chat. It does not record visual approval of Phase 2, public asset rights, Phase 4, or production deployment. The Phase 3 coordinator and scope are recorded in PROJECT_STATUS.md.

**Current approval: Phase 1.1 Direction B is owner-approved as the design foundation (29 November 2026). Phase 2 must not start in this conversation.**

**Baseline recorded 29 November 2026.** The owner’s [original brief](MASTER_PROMPT.md) contains the complete requirements. This register distinguishes binding directions from choices still open for review.

## Owner-set decisions

| Subject | Decision in force | Source |
| --- | --- | --- |
| Scope and phase gates | Deliver discovery first. Begin Phase 1 after owner approval. Present the working prototype and actual desktop/mobile screenshots for review before expanding it across the site. Production deployment requires explicit authorization. | Brief §§21–26 and current handoff request |
| Workspace and preservation | Use the independent canonical portfolio directory. Preserve the original portfolio, assets and all four existing Phase 0 reports. | Laptop instructions, brief §23 and current handoff request |
| Identity and conversion | Present Moaz Dawalibi / معاذ دواليبي as full-stack developer, tech entrepreneur, founder and technology creator. Distinguish BASMA and BASMA Academy. Preserve Custom × Template terminology. The primary action is Start a Project. | Brief §§3–4, 19 |
| Public design | Dark-only presentation with the supplied initial black/violet palette, an original editable SVG MD monogram and a recognizable real portrait when available. The brief permits a documented portrait slot with temporary abstract 3D. | Brief §§5–7 |
| Structure and languages | Exactly six homepage sections in the specified order: Hero, About & Expertise, Selected Work, Beyond Development, My Journey, Let’s Work Together. Provide dedicated project library, case-study, résumé and inquiry routes. Support English/LTR and Arabic/RTL, including dashboard, metadata and validation. | Brief §§8–10, 15 |
| Rendering and accessibility | Integrate interactive particles with the story. Include reduced motion, a static fallback and independently accessible content. Important public content and metadata must be discoverable in HTML through SSR, prerendering or an equivalent strategy. | Brief §§7, 16–18 |
| Architecture and security requirements | The brief names a preferred React/Vite/TypeScript and Node/Express/Prisma stack. It specifies PostgreSQL, reviewed migrations, a private authenticated CMS, protected attachments, and durable, reference-numbered inquiries with optional email notification. Document the technical reason before adopting an alternative architecture. | Brief §§10–14, 18, 23 |
| Content and acceptance | Seed verified information, clear media and client disclosures, hide empty optional fields and keep localized content editable. Validate real user journeys, visual layouts, security and measured performance. | Brief §§12, 17, 20–25 |
| Chat coordination | Preserve the full original brief and the four discovery reports. Future chats read relevant documentation before implementation and update PROJECT_STATUS.md, DECISIONS.md and HANDOFF.md after each completed phase. The original documentation-only scope was superseded by the owner's Phase 1 request below. | Owner’s 29 November 2026 follow-up and Phase 1 request |

## Proposals awaiting selection

| Proposal or open item | Decision point |
| --- | --- |
| Current portrait and public-use rights | Direction B is approved; the portrait remains replaceable and authorized for local use only until final approval. Public rights are still open. |
| Same-origin API deployment, storage adapter, cache policy and production infrastructure | Deferred to the relevant phase. React Router SSR and exact prototype package versions were selected during Phase 1 technical design below. |
| Platform, Study Mate and BASMA Website as the initial featured cases | Confirm personal contributions, permission and cleared media before publication. |
| Current résumé facts, contact destinations, hosting/domain and private-file retention | Resolve before publishing or provisioning the affected service. |

## Recording later decisions

Append a dated entry with the phase, decision, source or approving owner message, rationale, affected files and any prior decision superseded. Identify routine engineering choices as such. Record explicit phase or deployment approval with its exact scope. At phase completion, add a dated review entry even when the decisions are unchanged.

## 29 November 2026 — Phase 0 approval and Phase 1 authorization

Source: owner's attached Phase 1 execution request. Phase 0 is officially approved. Phase 1 only is authorized, including provisional local use of the founder portrait. Public portrait rights remain pending. Dark mode, strategic purple accents, original MD identity, real Three.js particles, bilingual layouts and the six-section production structure remain binding. Phase 1 must stop for visual approval before Phase 2. No production deployment is authorized.

The following permanent quality requirement applies to every current and future implementation phase:

## 2. Permanent Quality Requirement — No Vibe-Coded Appearance

This is a mandatory, project-wide requirement that applies to every current and future implementation phase.

The final website must not look, feel, or behave like a generic AI-generated or vibe-coded product.

The website represents an experienced software developer, technology entrepreneur, and founder of BASMA and BASMA Academy. The quality of the website itself is part of his professional credibility.

Add this permanent requirement to AGENTS.md and DECISIONS.md without removing or overriding existing approved requirements.

### Visual Design Standards

The website must demonstrate:

- Original art direction.
- Intentional visual composition.
- Strong editorial typography.
- Custom visual identity.
- Exceptional spacing and alignment.
- Controlled use of asymmetry.
- Purposeful negative space.
- Sophisticated motion design.
- Meaningful 3D interactions.
- Consistent visual hierarchy.
- Carefully crafted micro-interactions.

Strictly avoid:

- Generic AI-generated landing-page aesthetics.
- Repetitive card grids.
- Excessive Bento layouts.
- Excessive rounded corners.
- Generic gradient backgrounds.
- Purple gradients applied to every component.
- Excessive neon glows.
- Decorative floating badges.
- Random geometric shapes.
- Unnecessary glassmorphism.
- Generic stock illustrations.
- Emoji-based professional interfaces.
- Fake terminal windows.
- Typewriter effects used as a substitute for creative design.
- Repetitive section layouts.
- Generic marketing copy.
- Animations added solely for visual complexity.

Do not mistake visual complexity for premium design.

The result should feel deliberately designed by an experienced creative studio.

### Engineering Standards

The implementation must also avoid vibe-coded engineering practices.

Enforce:

- Clear architectural boundaries.
- Strict TypeScript.
- Reusable, focused components.
- Consistent naming conventions.
- Maintainable styling architecture.
- Proper state management.
- Clean dependency management.
- Explicit error handling.
- Accessible semantic HTML.
- Predictable animation lifecycles.
- Proper resource disposal.
- Documented architectural decisions.
- Relevant automated testing.

Avoid:

- Massive monolithic components.
- Duplicated logic.
- Unnecessary abstractions.
- Arbitrary dependencies.
- Excessive use of any.
- Suppressed TypeScript errors.
- Hardcoded values scattered throughout the application.
- Dead code.
- Unused components.
- Fake functionality.
- Temporary fixes presented as permanent solutions.
- Overengineering simple requirements.

Every important implementation decision must have a clear technical or design justification.

## 29 November 2026 — Phase 1 implementation decisions and review checkpoint

Source: routine design and engineering decisions within the owner's Phase 1 authorization, documented before and during implementation. These select an implementation for review; they do not constitute owner visual approval.

| Decision | Rationale and affected paths |
| --- | --- |
| React Router framework-mode SSR with Vite and strict TypeScript | Implements the Phase 0 recommendation and delivers identity, navigation and localized metadata in initial HTML. `apps/web`, ARCHITECTURE.md. Exact dependency versions and lockfile retained. |
| Typed authored locale fixtures and native CSS tokens | The two-language prototype needs no dynamic pluralization or external state store. This replaces proposed i18next/Sass for this phase while preserving a future published-content loader boundary. `app/content`, `app/styles`. |
| Shared-stem MD, Geist / IBM Plex Sans Arabic, square controls and editorial portrait plane | Three vector studies supported the selected geometry. The portrait and sculpture share a composition without changing the face or copying company identity. `assets/md-explorations.svg`, public identity assets, DESIGN_SYSTEM.md. Awaiting owner visual approval. |
| Direct dynamically imported Three.js with one points draw call | Keeps rendering independent from core HTML, avoids an extra scene abstraction or animation library, and permits explicit resource disposal. Geometry, shaders and engine lifecycle remain isolated in `app/scene`. |
| Responsive point/DPR budgets, aspect-aware camera and native scrolling | Maintains the mark within tablet bounds, reduces mobile work, separates mobile prose from the path study, and avoids scroll hijacking. Automatic fallback and a visible pause control remain available. |
| Honest `/preview/` destinations | Allows navigation and language testing without implying that project pages, journey or inquiry persistence are implemented. No data is collected. |
| Provisional local portrait derivative | Owner specifically authorized the located founder image for local prototyping. Only aspect-preserving resize/WebP encoding and CSS cropping were used. Public use is still pending; provenance is in `assets/PORTRAIT_PROVENANCE.json`. |

Phase 1 delivered a working local prototype, design/architecture documentation and actual browser evidence. Typecheck, build, geometry checks, 17 browser behavior checks and ten layout/axe combinations passed. Remaining limitations are in PHASE_1_REPORT.md. The original discovery reports are retained as the baseline; this entry supersedes their pending Phase 0 authorization and undecided prototype-stack text only.

Approval state: **awaiting owner visual approval**. Phase 2 and production deployment remain unauthorized. The next action is owner review or requested Phase 1 refinement, followed by explicit recording of any approval in all three living records.

Final evidence checkpoint: the final production build passed all 17 browser checks and ten layout/axe combinations. Isolated three-run mobile medians were LCP 1.608 s (EN) / 1.432 s (AR), CLS 0 / 0.00621 under the report's recorded conditions. These observations introduce no new scope or approval; physical-device, Lighthouse and field measurements remain future work.



## 29 November 2026 — Phase 1.1 refinement and renewed review gate

Source: owner's attached Phase 1.1 request. Phase 1's visual direction is explicitly **not approved**. Creative refinement only was authorized; its SSR architecture, localization, accessibility, tests, lifecycle and working behavior were to be preserved. This entry supersedes earlier wording that Phase 1 was simply awaiting initial review. Phase 2 and deployment remain unauthorized.

| Decision | Source / rationale / affected paths |
| --- | --- |
| Create a Git checkpoint before major changes | Explicit owner instruction. Commit 41aa04acbe744233b48cf51d5420e46163cd4a53 retains Phase 1 source/docs. No prior repository existed. One-command author identity only; no global Git configuration change. |
| Select B — Human × Technology after three rendered studies | Implementation judgment within the authorized scope, not owner approval. It balances originality, legibility, technical feasibility, performance and professional credibility better than the familiar composition of A or the competing environment of C. `public/studies`, PHASE_1_1_REPORT.md. |
| Preserve photo RGB and remove the studio plane with a source-specific SVG silhouette | The generated extraction changed detail and was rejected. Original resized RGB, vector masking and CSS fade preserve identity/proportions. `public/media/portrait-silhouette-v2.svg`, `scripts/create-portrait-mask.mjs`, `assets/PORTRAIT_PHASE_1_1.md`. Local-only rights unchanged. |
| Replace the smaller particle mark and paths with MD ribbon → connected architecture | Stronger volume and a meaningful transition were explicit owner goals. Two draw calls add filaments without increasing the 6,000 / 2,000 particle budgets. Adaptive mode uses one draw and retains the entire identity through distributed point ordering. `app/scene`. Supersedes Phase 1's one-draw/simple-path visual choice. |
| Keep static composition and motion controls independent from the engine | A discrete section observer handles paused/reduced/unavailable modes; fallback art stays clear of About text. Reusable React and engine boundaries remain intact. `ParticleStage.tsx`, `global.css`. |
| Preserve framework, packages, route contracts and content boundaries | No technical need to discard working infrastructure. No runtime dependencies added. Public/CMS/API expansion remains deferred. ARCHITECTURE.md. |

Phase 1.1 delivered the refined prototype, three studies, EN/AR screenshots at five widths, actual motion recording, source-preservation verification and performance comparison. Strict TypeScript/build, five geometry tests and all 17 browser behavior checks passed; ten layouts returned zero overflow/axe violations. Final isolated LCP medians: EN 1.280 s, AR 1.348 s under the report's conditions. Tests and measurements do not constitute visual approval or physical-device certification.

All original discovery reports, original portrait and Phase 1 evidence remain preserved. The permanent no-vibe-coded requirement above remains unchanged. The refined design, including Direction B, is **awaiting owner visual approval**. Next action: owner review or requested refinement. Record explicit approval and Phase 2 scope separately before proceeding; production deployment needs its own authorization.

## 29 November 2026 — Owner visual approval and Phase 1.1 closure

Source: owner message in this conversation: “Phase 1.1 — Direction B (Human × Technology) is visually approved as the design foundation.” The owner also instructed: “Do not begin Phase 2 in this conversation.”

This is explicit visual approval of the current creative direction, typography, MD particle sculpture, architectural scroll transformation and visual identity. Preserve that foundation. It supersedes earlier pending-review entries for Phase 1.1; those entries and PHASE_1_1_REPORT.md remain historical records. No new visual approval of the same foundation is required. This closure authorizes documentation, a clean local Git checkpoint and technical handoff, not Phase 2 implementation in this chat or production deployment.

### Owner-requested Phase 2 refinements

1. Improve visual separation between the surname and the MD sculpture while preserving the editorial composition.
2. Slightly improve particle depth and purple lighting without excessive glow.
3. Increase the visual prominence of the professional description.
4. Give the Founder of BASMA & BASMA Academy statement greater importance, preserving the distinction between the two organizations.
5. Preserve the current portrait as a replaceable asset with local-only permission until final approval; design approval does not grant public portrait rights.

These items are pending and were not implemented during closure. The remaining homepage sections must maintain the same editorial, cinematic and custom-designed language. Generic card grids, repetitive layouts, AI-generated aesthetics and conventional portfolio section templates are explicitly prohibited. The permanent quality requirement above, authored bilingual content, six-section order and technical constraints remain binding.

Approval checkpoint: `phase-1.1-approved`, containing approved prototype source, assets, tests and closure records. Generated evidence/build snapshots and the supplied reference video remain locally retained outside Git; no originals were removed. The previous Phase 1 checkpoint `41aa04acbe744233b48cf51d5420e46163cd4a53` remains intact. Existing validation is unchanged: typecheck/build, five geometry tests, 17 browser checks and ten layout combinations passed during Phase 1.1; see PHASE_1_1_REPORT.md for conditions and limitations. Next: resume in a subsequent conversation from HANDOFF.md and the owner’s Phase 2 instruction.

## 2 December 2026 — Phase 2 local frontend delivery

Source: the owner's Phase 2 continuation request attached in the `02 - Frontend` chat. It authorized complete local public frontend implementation and a Git checkpoint, while expressly excluding Phase 3 and deployment. The Phase 1.1 Direction B approval remains binding. The older statements above that Phase 2 was unauthorized applied to the preceding chat and are historical.

| Decision | Source, rationale and affected paths |
| --- | --- |
| Extend the approved editorial design across exactly six sections | Explicit owner request; preserve the hero identity and use differentiated work, initiative, journey and closing compositions. `HomeSections.tsx`, `AboutStudy.tsx`, `phase2.css`, `DESIGN_SYSTEM.md`. |
| Refine the hero without replacing its source assets | Explicit owner refinements: surname separation, depth/light adjustment, stronger role and founder hierarchy. Portrait RGB and source-specific mask remain local-only. `Hero.tsx`, `global.css`, `engine.client.ts`. |
| Use conceptual CSS product drawings while publication rights remain unresolved | Routine editorial/design choice. They communicate product structure without implying a cleared screenshot or exposing client data. Product scope and unverified personal attribution are stated accurately. `ProjectVisual.tsx`, `content/public.ts`. |
| Put development fixtures behind a typed server read interface | Routine engineering choice to preserve SSR and minimize Phase 5 presentation changes. No fake API or CMS was built. `data/public-content.server.ts`, route loaders, `FRONTEND_DATA_CONTRACTS.md`. |
| Keep inquiry submission unavailable until durable backend persistence | Required by the owner request and original brief. A typed service boundary and client validation exist, but no success, upload or stored reference is simulated. `services/inquiries.ts`, `start-project.tsx`. |
| Omit unapproved destinations and PDF, and condition canonical URLs on a configured site URL | Follows discovery evidence and the no-invention rule. The résumé can print; current PDFs, contacts, social links and production domain remain pending. `resume.tsx`, `content/public.ts`, `root.tsx`. |

Phase 2 local implementation and automated verification are complete at Git checkpoint `aa95347` on `codex/phase-2`; the owner has **not yet visually approved Phase 2**. The report, actual captures, performance regression and unresolved publication requirements are in `PHASE_2_REPORT.md`. No new approval for portrait publication, client media, Phase 3, or deployment is inferred. Next action is visual review and any requested refinement.

## 2 December 2026 — Phase 3 local implementation decisions and review

Source: owner's Phase 3 transition authorization recorded above, plus routine engineering decisions within the original brief §§11–14 and 22–26. These are local implementation choices, not owner approval of deployment or Phase 4.

| Decision | Rationale and affected paths |
| --- | --- |
| Independent Express API with shared Zod contracts and PostgreSQL/Prisma | Matches the preferred stack and preserves the Phase 2 SSR/fixture boundary until Phase 5. `apps/api`, `packages/shared`, `ARCHITECTURE.md`. |
| Locale-specific draft/published revisions | Prevents unpublished content, slug, media and project order changes from leaking to public reads; stable project IDs support language switching. `apps/api/prisma/schema.prisma`, two reviewed migrations. |
| Local filesystem media adapter outside the web root | Gives Phase 3 a testable private/public separation without selecting a final storage provider or inventing the pending `_LocalState` layout. Optimized images, versioned asset IDs, rights/alt gate and private authenticated downloads are implemented. Final provider/retention remain owner decisions. |
| One-time admin bootstrap and database-backed controls | No hardcoded account; Argon2id, hashed revocable sessions, exact origin/CSRF checks and shared PostgreSQL throttling protect API access. Production proxy/origin/secrets need deployment review. |
| Transactional inquiry receipt and idempotent retry | Returns success only after committed inquiry, initial history and attachment metadata; identical retry returns the original reference and changed payload conflicts. Email notification does not control success. |
| Keep Phase 2 frontend disconnected | Phase 5 owns real content and form integration. This avoids publishing unapproved facts/media or changing privacy promises while retention remains open. |

The local API, migrations and restore tests passed at implementation checkpoint `aba066e` on `codex/phase-3`; `PHASE_3_REPORT.md` and `TEST_REPORT.md` contain evidence. Four high audit advisories remain in Prisma's CLI dependency chain after patching Multer and Zod. They are an explicit production gate in `SECURITY_REPORT.md`. Phase 2 visual approval, publication rights, retention and hosting decisions remain pending. No new owner approval was inferred from test success. Phase 4 and deployment require separate authorization.
