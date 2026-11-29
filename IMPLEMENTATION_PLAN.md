# Implementation plan and approval brief

**Phase 0 recommendation · 29 November 2026**

Approve a portrait-led, bilingual prototype in the current independent workspace. Its central design test is whether a visitor can read Moaz's name, understand what he builds and reach the project inquiry action while the 3D scene loads, moves or falls back to a still.

## Signature 3D experience

1. **Start with a recognizable form.** Draw an original MD monogram in one color with a shared stem. Use the approved paths to sample a shallow, layered point sculpture. The mark must remain legible at 16–32 px before it becomes a 3D form.
2. **Give the photograph its own plane.** Keep a responsive HTML picture element and the heading independent of the canvas. Fit points behind the portrait edge with a narrow violet highlight. If the photograph awaits approval, the sculpture occupies the same visual space. Never synthesize a substitute face.
3. **Make one scroll transition carry the story.** Over Hero → About, interpolate the particle positions from the MD silhouette into a small set of connected paths representing interface, application and data. Ease the camera back slightly. Work, initiatives and journey give their space to real content. A static trace of the mark can close the contact section.
4. **Keep interaction bounded.** Load Three.js / React Three Fiber after the primary content appears. Use one points draw call where practical, buffer attributes for start/end positions, and shader uniforms for progress and pointer offset. Native scroll sets progress. Damp small pointer movements on fine-pointer devices. Touch visitors can read and scroll normally.
5. **Budget against measured cost.** Begin testing around 6,000 points on desktop and 2,000 on mobile with a pixel-ratio cap of 1.5. These are adjustable starting values. Pause offscreen and on hidden tabs, release GPU resources on disposal, and simplify when sustained frame times exceed budget. Reduced motion, WebGL failure or context loss selects the static SVG/still; all essential content remains in HTML.
6. **Review English and Arabic as separate compositions.** Keep MD readable in both. Move the text and portrait crop where required for RTL. Check facial clearance, short Arabic lines, touch target placement and visual contrast in both live and static modes.

## Application architecture

Use a TypeScript workspace with three applications. The repository can start here once Phase 0 is approved. The existing portfolio and the canonical BASMA/client source trees remain independent.

| Layer | Proposed design | Reason |
| --- | --- | --- |
| Public web · `apps/web` | React Router framework mode with Vite and SSR, TypeScript, SCSS logical properties and i18next. Server loaders fetch the current published language revision. Route-split galleries, inquiry steps and the optional 3D scene. | The old site delivers a generic HTML shell. A crawler or visitor without WebGL should receive the actual heading, work, metadata and links in the first response. [React Router rendering](https://reactrouter.com/start/framework/rendering) |
| CMS · `apps/admin` | Separate bilingual React/Vite SPA with Ant Design and TanStack Query. Manage profile, six homepage slots, projects, initiatives, milestones, résumé, media, settings and inquiries. | Admin editing, tables, mobile forms and real database counts can evolve independently of animation. Keep this bundle off public pages. |
| API · `apps/api` | Node.js, Express, Zod and Prisma. Same-origin reverse proxy exposes public reads and inquiry creation, plus authenticated administrative routes. Share validation and contracts in `packages/shared`. Use React Hook Form for the inquiry and structured editors. | Public and private data have distinct authorization and response shapes. Reuse contract validation. Add Zustand only if application-wide client state warrants it. |
| Data | PostgreSQL with reviewed Prisma migrations. Normalize projects, translations, categories, technologies and media associations. Version draft and published content. Keep profile, initiatives, homepage settings, timeline and résumé entries independently editable. | Unique locale/slug constraints, stable IDs for language switching, explicit ordering, timestamps and referential integrity support publishing and future projects. |
| Storage | Public optimized images and published résumé PDFs have versioned URLs. Private inquiry files use isolated object storage or an access-controlled storage adapter. Track type, size, ownership, usage and lifecycle in the database. | Replacing a cover or CV must preserve the previous published version until the new revision is committed. Downloads for leads require authenticated authorization. |

**Public routes.** Serve `/{en,ar}`, projects, project detail, résumé, start-a-project and privacy. Resolve a locale switch by project identity when slugs differ. The library supports search, category and technology filters. Detail pages render only populated fields and public links. The résumé has an ink-light print layout plus a language-specific document. Navigation, validation and loading, success, error and empty states need authored Arabic.

**Publishing and discoverability.** Save edits as drafts. Publish the approved localized content and associations in a transaction. SSR reads the committed version on the next public request. Start with uncached published HTML. Cache immutable media separately. If HTML caching is introduced, invalidate both locale pages, related project lists, the homepage and sitemap on publication, including unpublishing and slug changes. Generate canonical/hreflang, localized descriptions, Open Graph, sitemap and appropriate Person, ProfilePage, WebSite and CreativeWork data from published records. Protected previews, CMS and lead records stay out of public responses and indexing.

**Project inquiry.** Collect contact → project → scope → review/consent, with flexible budget and timeline. Validate on both sides, rate-limit, check the honeypot and bound file type, signature and size. Quarantine optional attachments and associate them only with the correct submission. Persist inquiry, consent, reference and initial status history transactionally with a unique idempotency key. A retry of the same submission returns the original reference. Changed payloads require a new submission. Return success only after commit. A retryable notification job may run afterward. Configure no email dependency for the core flow.

**Administrative access.** One privately bootstrapped administrator, Argon2id password hashing, expiring and revocable server-side sessions, HttpOnly/SameSite cookies and Secure cookies over production HTTPS. Enforce authorization on every administrative route, origin/CSRF checks for mutations, login throttling, validation, safe URL protocols and security headers. A shared rate-limit store is needed if the API is replicated. Exclude private form bodies and attachments from logs and analytics.

**Content operations.** Support preview, publish, unpublish, order, archive and confirmed deletion. Prevent removal of media referenced by published content. Store inquiry history and internal notes separately, provide search/status/sort, and escape spreadsheet formula prefixes on authorized CSV export. Count dashboard activity from real records. Empty analytics integrations produce no traffic claims.

## Delivery sequence

Indicative hands-on effort assumes one experienced developer, timely reviews, two launch languages and three approved case studies. Calendar time also depends on content clearance, hosting and feedback.

| Phase | Estimated effort | Deliverable and exit evidence |
| --- | --- | --- |
| 0 · Discovery | Delivered for review | Four discovery documents, reconciled source inventory, six homepage sections, concept, architecture and owner decisions. |
| 1 · Visual prototype | 3–5 days | Original MD SVG, design tokens, bilingual hero, functional prototype navigation and the Hero → About transition. Actual screenshots at 1440, 1280, 768, 390 and 360 px in both languages. Compare live, reduced-motion and static versions. **Owner reviews the working prototype before expansion.** |
| 2 · Public experience | 6–9 days | Six approved homepage sections, library and detail layout, localized routes, print résumé and accessible inquiry UI. Build against typed fixtures marked for development until integration. |
| 3 · API and database | 7–10 days | Schema, reviewed migrations, safe initialization, admin bootstrap and sessions, published reads, media processing, private files and persisted inquiries. Authorization, validation, rate-limit, duplicate and transaction failure tests. |
| 4 · CMS | 6–9 days | Bilingual editing, media usage, preview/publishing, résumé PDFs, settings, real dashboard totals and complete lead management with status history. |
| 5 · Integration | 4–6 days | Publish real content, verify both locales in server HTML, submit an inquiry through the public UI, find it in the dashboard and change its status. Exercise retry after timeout and email provider failure. |
| 6 · Optimization | 3–5 days | Measure low-end and reduced-motion paths, responsive images, font loads, keyboard use, focus, contrast and structured data. Tune measured bottlenecks. |
| 7 · Production preparation | 4–6 days | Cross-device visual and end-to-end reports, security and performance findings, deployment/rollback guide, migration and backup/isolated-restore runbook, final acceptance record. Production deployment requires separate owner authorization. |

Estimated implementation after discovery is **33–50 working days**, excluding approval and content waits. Phase 1 can begin with the abstract fallback. Confirmed contact destinations, approved project material and current résumé content matter later in the schedule.

## Verification and release criteria

- **Visual and accessible use.** Inspect both languages at all five widths. Test real keyboard navigation, anchored focus, touch controls, screen reader labels, form recovery, no horizontal overflow, print output and navigation without animation. Include an actual device check for mobile WebGL where available.
- **Publishing.** Automate login, save a draft, confirm it is private, publish, inspect server HTML, switch to the equivalent localized route, replace a résumé PDF, verify its MIME/signature and unpublish. Verify empty fields disappear and missing published pages return a real 404.
- **Leads and media.** Demonstrate one stored record across duplicate retries, private attachment authorization, status changes and notes, and explicit failure when persistence fails. Test rejected uploads and interrupted media replacement.
- **Performance.** In a production build, record browser/device, throttling, route, locale and cache state. Use at least three cold mobile runs per measured route and record the median. Target Lighthouse Performance ≥90, Accessibility ≥95 and SEO ≥95, LCP ≤2.5 s and CLS ≤0.1. Measure interaction latency in the lab and report field INP (target ≤200 ms) once adequate real traffic exists. Discovery makes no score or timing claim.
- **Operations.** Select hosting that supports SSR, sessions and durable PostgreSQL/storage. Review migrations against an isolated target, demonstrate a logical backup and restore to a newly named isolated database, and verify media recovery before production release. Follow owner rules for exact targets and approvals. No existing client environment is a test target.

## Owner decisions

| When | Decision | Recommended choice |
| --- | --- | --- |
| Now | Approve Phase 0 and authorize the Phase 1 prototype in the supplied workspace. | Approve the six-section structure, portrait-led typography and original MD particle concept. |
| For the portrait test | Confirm the origin and permitted use of the located founder image, or supply a preferred original. | Use the confirmed photograph. An abstract mark is sufficient to start the prototype if review is pending. |
| Before Phase 2 | Review actual desktop/mobile EN/AR prototype screenshots, live navigation, motion and fallback. | Decide whether the portrait crop, typography and motion are ready to extend across the site. |
| Before backend integration | Confirm hosting constraints, public domain, storage provider and retention preferences for inquiry data/files. | Prefer same-origin SSR/API, dedicated PostgreSQL and private attachment storage. Choose a provider after requirements and cost are known. |
| Before editorial publication | Approve case studies, client disclosures, public contact details, current CVs and official destinations. | Prioritize Platform, Study Mate and BASMA Website subject to role and media clearance. |

Phase 0 is the current review point. The full application, infrastructure provisioning and production release belong to later approved phases.
