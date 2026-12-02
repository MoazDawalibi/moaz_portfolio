# Phase 4 — private admin dashboard and CMS

**2 December 2026 · local implementation checkpoint `5c1af31` on `codex/phase-4`.** Source authorization: owner's instruction in the Phase 3 chat to recheck Phase 3 and proceed to Phase 4 in a separate chat. Phase 2 visual review remains open. Phase 5, portrait/client-media publication and production deployment are outside this authorization.

## Delivered

- `apps/admin`: independent bilingual English/Arabic private SPA with MD editorial design, LTR/RTL responsive layouts, real sign in/out, live overview, content publication status and audit activity. No fabricated traffic figures.
- Locale-specific draft/preview/publish/unpublish editors for profile, the six fixed homepage sections, expertise, BASMA and BASMA Academy, journey, résumé summary/experience/education/certifications/skills/languages/projects, PDF pointers and site/social settings. Notifications are blocked from publication as enabled until a provider exists.
- Project create/edit/preview/publish/unpublish/archive/restore/delete with categories, technologies, featured/order, screenshots, safe external/video URLs, bilingual case content and SEO. Publication checks media rights/alt; published content references block project archive/unpublish. Delete requires exact-ID confirmation and no published revisions.
- Real inquiry search/filter/sort/pagination, details, status history, internal notes, private attachment download, archive and formula-safe CSV export. Permanent deletion is held until an approved retention policy and exact-target review.
- Central media upload, optimization, authenticated review preview, rights/alt approval, usage tracking, versioned replacement and exact-ID deletion of unused review assets. Published media is immutable/retained.
- `packages/shared` strict kind-specific content contracts; `apps/api` protected routes and two additive migrations. Phase 2 public fixtures and disabled form are unchanged.

## Verification

Four migrations, Prisma validation/generation, API/admin strict TypeScript, admin build and HTTP/PostgreSQL API tests passed. Real browser checks passed 11 workflows and 40 EN/AR layouts at 1440/390 px with zero horizontal overflow, page exceptions or automated axe A/AA violations. Screenshots: `evidence/phase-4-admin-review-2026-12-01T23-54-18-261Z`. Logical `pg_dump` checksum and restore into a newly named target, application smoke, and 12-file media hash comparison passed. Exact results, paths and conditions are in `TEST_REPORT.md`. The isolated cluster was stopped afterward and all evidence retained.

## Open gates

The Phase 2 visual approval, publication rights and verified factual content, current EN/AR résumé PDFs, contact/Academy destinations, retention/deletion policy, notification provider, storage/host/domain, production origin/cookie/proxy settings, offsite backups, independent security review and physical-device/screen-reader checks remain open. The local dependency audit still has four high advisories in the Prisma CLI chain; `npm audit --omit=dev` also reports four high. Resolve them before production packaging. The public website is not connected to CMS data or inquiry persistence until a separately authorized Phase 5. No deployment was performed.
