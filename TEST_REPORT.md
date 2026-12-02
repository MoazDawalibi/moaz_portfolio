# Phase 3 test report

## Phase 7 local preparation — 2 December 2026

Started from clean `451c0ca` on new `codex/phase-7`. The existing retained Phase 5 recheck cluster was started on loopback `127.0.0.1:55496` with database `moaz_phase5_final_test`; generated media stayed under the exact isolated `evidence/phase-5-recheck-media-2026-12-02` target. A fresh web build was written to `evidence/phase-7-web-build-2026-12-02` and a fresh admin build to `evidence/phase-7-admin-build-2026-12-02`. Existing builds, backups, media and failed evidence were preserved.

| Check | Result and evidence |
| --- | --- |
| Source/schema | Strict web, API and admin TypeScript passed; fresh web/admin builds passed; Prisma schema validation passed after setting a schema-only placeholder `DATABASE_URL`; geometry 5/5. The first Prisma invocation without `DATABASE_URL` failed at environment parsing, not schema validation. |
| API/security | 3/3 tests passed, including anonymous access, CSRF, validation, private media, rate limits, idempotency and failed persistence. |
| Full integration | 11/11 passed at `evidence/phase-5-integration-2026-12-02T01-04-23-706Z/report.json`: draft privacy, publication, translated slugs, résumé/PDF, media, inquiry success, cross-origin rejection, unpublishing and outage retry. Run with `node --import tsx tests/phase5-integration.mjs` and an exact isolated `DATABASE_URL` ending at `/moaz_phase5_final_test` without a query string. A plain `node` invocation failed to resolve TypeScript imports; a URL ending in `?schema=public` failed the runner's isolation assertion. No product defect was implied. |
| Admin browser | Initial run hit an unrelated service on port 5174 and failed before login. `tests/admin-browser.mjs` now accepts `ADMIN_TEST_PORT` (default 5194) and checks port availability before test writes. A deliberate occupied-5194 probe exited with the expected port guard before connecting to any database. The final browser rerun passed 11/11 workflows and 40 EN/AR layouts, without overflow, page exceptions or automated axe A/AA violations, at `evidence/phase-4-admin-review-2026-12-02T01-10-54-497Z`. Earlier failed run retained. |
| Public browser | 18/18 checks passed with ten EN/AR 1440/1280/768/390/360 px captures, no layout issues or page errors, at `evidence/review-2026-12-02T01-07-49-228Z/results.json`. Keyboard, reduced motion, data saver, WebGL failure/context loss, no JavaScript and SSR/metadata routes were exercised. |
| SEO and performance | `tests/phase6-seo.mjs` passed both noindex and synthetic indexable states including translated slugs; no real indexing was enabled. Three cold mobile Chrome runs per locale measured median LCP 1,916 ms EN / 1,580 ms AR and CLS 0 / 0.0043 at `evidence/performance-2026-12-02T01-09-07-970Z/results.json`. One Arabic interaction spike did not repeat: the second three-run series at `evidence/performance-2026-12-02T01-14-12-473Z/results.json` measured median LCP 1,244 ms EN / 1,400 ms AR and max lab interaction 56 ms each. Details and limits are in `PERFORMANCE_REPORT.md`. |
| Recovery/dependencies | Retained dump SHA-256 remained `E1DF8B71F5DA4C0E9448830764D3866D03329B828E2E27717D33FA8E82AB2B9D` and `pg_restore -l` read the archive. Prior isolated restore and 28-file media hash proof remain retained; Phase 7 did not perform another restore. `npm audit --omit=dev` still reports four high Prisma-chain advisories and zero critical. |

Manual review sampled the public full-page EN/AR desktop and mobile captures and admin desktop/mobile captures. Test CMS data has an artificial dark English hero rectangle, repeated projects and repeated social labels; visual approval needs approved content and a clean editorial dataset. This run does not establish physical-device, screen-reader, non-Chromium, Lighthouse, field INP, production security or disaster-recovery acceptance. See `FINAL_PROJECT_REPORT.md`.

## Phase 6 handoff recheck — 2 December 2026

At clean `codex/phase-6` checkpoint `9a1380a`, the owner requested a full recheck and, if passing, local Phase 7 in a separate chat. Fresh isolated web/admin builds and strict web/API/admin TypeScript passed; Prisma schema validation and five geometry tests passed. The first admin build command failed because npm forwarded an absolute output path as a positional input; running Vite directly with `--outDir` succeeded without source changes.

| Check | Result and evidence |
| --- | --- |
| API/security | 3/3 HTTP/PostgreSQL tests passed against the isolated loopback test target. `npm audit --omit=dev` still reports four high Prisma-chain advisories and no critical issue. |
| Phase 5 integration | 11/11 real publish, rights, locale, inquiry, dashboard and outage/retry checks passed; ten EN/AR screenshots. `evidence/phase-5-integration-2026-12-02T00-56-46-032Z/report.json`. |
| Admin browser | 11/11 workflows and 40 EN/AR layouts at 1440/390 px passed with no overflow, page exceptions or automated axe violations. `evidence/phase-4-admin-review-2026-12-02T00-57-08-806Z/report.json`. |
| Public browser | 18/18 checks passed, including reduced motion, data saver, WebGL disposal/fallback, locale switching and no-JavaScript navigation. Ten EN/AR layouts at 1440/1280/768/390/360 px had no overflow, page exceptions or automated axe violations. `evidence/review-2026-12-02T00-58-01-014Z/results.json`. |
| SEO | `tests/phase6-seo.mjs` passed with indexing disabled and enabled on a synthetic HTTPS URL, including published-only sitemap, security/compression headers and different EN/AR project slugs. |
| Mobile lab | Three cold runs per locale with 390×844, DPR 1, 4× CPU slowdown, 150 ms latency, 1.6 Mbps download and 750 Kbps upload: median LCP 1,496 ms EN / 1,400 ms AR; CLS 0 / 0.0043; transfer 321,174 B / 518,528 B. `evidence/performance-2026-12-02T00-58-53-056Z/results.json`. Lab variation is visible against the Phase 6 delivery run. |
| Recovery evidence | Retained Phase 5 recheck dump SHA-256 matched `E1DF8B71F5DA4C0E9448830764D3866D03329B828E2E27717D33FA8E82AB2B9D`; four migrations are complete in the previously restored isolated target. All 28 retained restore media files still match their exact test-source SHA-256. No new restore or source database migration was performed. |

The public English hero screenshot contains an isolated synthetic CMS profile image, while the Arabic profile uses the static silhouette. This is test content, not evidence of final portrait approval or a CSS defect. No actual owner content, asset rights, visual approval, physical-device, screen-reader, non-Chromium, Lighthouse or field INP check is claimed. The isolated cluster and test servers were stopped. These technical passes satisfy the owner's condition for **local Phase 7 preparation in a separate chat**; they do not authorize deployment or indexing.


## Phase 6 local optimization — 2 December 2026

Final web build: `evidence/phase-6-final-web-build-2026-12-02` (new isolated directory). Strict web/API/admin TypeScript, web build, Prisma validation and geometry 5/5 passed. The public browser report `evidence/review-2026-12-02T00-51-58-750Z/results.json` passed 18/18, including data saver, reduced motion and failure fallbacks. Ten EN/AR responsive layouts had no overflow, page error or automated axe WCAG A/AA violation. `tests/phase6-seo.mjs` passed against the isolated published API with indexing disabled and enabled, including true translated project slugs, robots/sitemap, structured metadata, compression and security headers. Mobile performance conditions and baseline comparison are in `PERFORMANCE_REPORT.md`; final evidence is `evidence/performance-2026-12-02T00-51-11-025Z/results.json`. API 3/3, admin 11/11 and Phase 5 integration 11/11 remain the immediately preceding handoff evidence; the Phase 6 changes did not alter those interfaces. No physical device, screen reader, non-Chromium engine, Lighthouse score or field INP was tested.


## Phase 5 handoff recheck — 2 December 2026

At clean `codex/phase-5` handoff `9907693`, the owner requested complete testing before local Phase 6 in a separate chat. A locale-switch failure with different EN/AR project slugs was corrected and added to the Phase 5 integration suite. The active public browser runner was updated to use published API content and the connected inquiry form. All final checks passed:

| Check | Result and evidence |
| --- | --- |
| Source/schema/build | Web, API and admin strict TypeScript; Prisma validation; geometry 5/5. Fresh web build `evidence/phase-5-recheck-web-build-2026-12-02` and admin build `evidence/phase-5-admin-build-recheck-2026-12-02` passed without overwriting retained outputs. |
| Phase 5 end to end | 11/11 including locale-specific project slug switching and unpublished-translation fallback, CMS publish/unpublish, EN/AR SSR, approved media/PDF, form→database→dashboard and outage retry. `evidence/phase-5-integration-2026-12-02T00-36-13-279Z/report.json`; ten EN/AR home screenshots. |
| Public browser | 17/17 checks; ten EN/AR layouts across 1440/1280/768/390/360 px had no overflow, page exceptions or automated axe WCAG A/AA violations. Keyboard navigation, WebGL pause/context loss, reduced motion and no-JavaScript fallback passed. `evidence/review-2026-12-02T00-37-28-440Z/results.json`. |
| Admin browser | 11/11 workflows and 40 EN/AR layouts at 1440/390 px; no overflow, page exceptions or automated axe violations. `evidence/phase-4-admin-review-2026-12-02T00-34-27-340Z/report.json`. |
| API/security | Three HTTP/PostgreSQL tests passed, including authorization, publication gating, file validation, inquiry idempotency, durable records and failure paths. |
| Mobile lab | Three cold runs per locale, 390×844, DPR 1, 4× CPU, 150 ms latency, 1.6 Mbps download: median LCP EN 2,072 ms / AR 2,084 ms; CLS EN 0 / AR 0.0062. `evidence/performance-2026-12-02T00-38-28-215Z/results.json`. Lab conditions only. |
| Backup/restore | Retained Phase 5 delivery dump SHA-256 and eight media copies reverified. It was restored into a separate UTF-8 loopback recheck cluster. Fresh `pg_dump -Fc`: `evidence/phase-5-recheck-backup-2026-12-02.dump`, SHA-256 `E1DF8B71F5DA4C0E9448830764D3866D03329B828E2E27717D33FA8E82AB2B9D`. `pg_restore --exit-on-error` into newly named `moaz_phase5_recheck_restore` passed with 18 inquiries, 23 project revisions, 15 media rows and four migrations. Twenty-eight exact public/private/admin test media copies matched source/target hashes under `evidence/phase-5-recheck-media-restore-2026-12-02`. |
| Dependencies | `npm audit --omit=dev`: four high Prisma-chain advisories (`prisma`, `@prisma/config`, `deepmerge-ts`, `effect`), none critical. Remediation remains required before production. |

The recheck used generated test content and isolated services only. The PostgreSQL cluster and test servers were stopped; failed intermediate runs were retained. No browser/CDP profile contents were inventoried or copied. These results do not approve Phase 2/4 visuals, real case claims, portrait/client publication rights, privacy retention, physical devices, screen readers, other browser engines, production security or deployment. The owner condition for local Phase 6 is met under the recorded technical checks.

## Phase 5 local integration — 2 December 2026

Final browser/API report: `evidence/phase-5-integration-2026-12-02T00-29-45-105Z/report.json`. Ten end-to-end checks passed: draft isolation and locale publishing, public project visibility/unpublish, rights-gated image proxy, résumé/PDF, sanitized settings/social and privacy copy, EN/AR inquiry submission through the real public form, durable PostgreSQL rows and admin search/status, cross-origin rejection, and API-outage retry without a false receipt. Ten full-page home screenshots span 1440/1280/768/390/360 px in EN and AR; no horizontal overflow and no automated axe WCAG A/AA violations at 390 px. Test content/media were generated in the isolated target; these captures are not visual approval of real content.

Web/API strict TypeScript, fresh web build, five geometry tests, three HTTP/PostgreSQL API tests and Prisma schema validation passed. The first test target was initialized with PostgreSQL's Windows WIN1252 default; it was retained unused. A newly named UTF-8 target was migrated with all four reviewed migrations. Early integration runs exposed a test-server working-directory error and an axe context setup error; fixes passed, and failed evidence remains retained. The final Phase 5 cluster was stopped.

Final logical backup: `evidence/phase-5-delivery-backup-2026-12-02.dump`, SHA-256 `05586E78F3339600D082C441B984A082A058EFCBBBABFA2530994FD28AC020AA`. `pg_restore --exit-on-error` into newly named `moaz_phase5_delivery_restore` passed with 11 inquiries, 12 project revisions, 8 media rows and 4 migrations. Eight exact isolated public media copies matched source/target SHA-256 under `evidence/phase-5-delivery-media-restore-2026-12-02`. This is same-drive recovery evidence, not offsite disaster recovery. Four high Prisma-chain advisories persist under `npm audit --omit=dev` and remain a production gate. Actual owner content, asset rights, retention, devices, screen readers and deployed security were not tested.

## Phase 4 handoff recheck — 2 December 2026

At clean `codex/phase-4` handoff `e1e8aa5`, the owner requested a full technical recheck before Phase 5. All executed checks passed:

| Check | Result and evidence |
| --- | --- |
| Source/schema | Web, admin and API strict TypeScript; Prisma schema validation; five geometry tests passed. No source or protected baseline changed during testing. |
| API | Three HTTP/PostgreSQL integration tests passed again against the retained isolated loopback cluster, including authorization, publication, inquiry persistence, private attachments and failure paths. |
| Admin browser | Eleven real workflows and 40 layouts (ten screens × EN/AR × 1440/390 px) passed with zero horizontal overflow, page errors or axe A/AA violations. `evidence/phase-4-admin-review-2026-12-02T00-08-06-900Z/report.json` and 40 screenshots. |
| Public browser | Six Phase 2 behavior checks and ten layouts passed with zero overflow, page errors or axe violations: `evidence/phase-2-review-2026-12-02T00-08-58-114Z`. Seventeen retained browser behavior checks and ten layouts also passed: `evidence/review-2026-12-02T00-09-53-850Z`. The public site was served from its retained production build; it was not overwritten. |
| Admin build | Fresh Vite production build succeeded into the new immutable evidence target `evidence/phase-4-admin-build-recheck-2026-12-02`; existing `apps/admin/dist` was not overwritten. |
| Mobile lab | Three cold runs per locale under 390×844, DPR 1, 4× CPU, 150 ms latency and 1.6 Mbps download: median LCP EN 2,080 ms / AR 2,264 ms; median CLS EN 0 / AR 0.0062. `evidence/performance-2026-12-02T00-11-14-675Z/results.json`. These are lab observations, not field or physical-device certification. |
| Backup/restore | Earlier Phase 4 dump still matched its documented SHA-256 and `pg_restore -l` read the archive. Fresh `pg_dump -Fc`: `evidence/phase-4-recheck-backup-2026-12-02.dump`, SHA-256 `1DAFDD91C380CA6A742983D4D8AA434D2EB53C3AC8522BB4201A4877F7FED9B6`. `pg_restore --exit-on-error` into newly named `moaz_phase4_recheck_restore` passed with 4 migrations, 5 test inquiries, 10 media rows, 8 content items and 14 test admins. Restored `/health/ready` and `/v1/public/en/projects` both returned 200. |
| Media recovery | 15 files (5 private, 10 public) copied from exact isolated test media roots to `evidence/phase-4-recheck-media-restore-2026-12-02`; every source/target SHA-256 matched. Manifest: `evidence/phase-4-recheck-media-restore-manifest-2026-12-02.json`. Same-drive evidence is not disaster recovery. |
| Dependencies | `npm audit` still reported four high advisories (`prisma`, `@prisma/config`, `deepmerge-ts`, `effect`), none critical. No forced upgrade or production packaging occurred. |

The isolated PostgreSQL cluster, API/admin test servers and public preview were stopped after verification. Browser profiles and CDP data were not inventoried or copied. Phase 2/4 visual approval, real content/media rights, privacy retention, physical-device and production security checks remain open. The passing local technical recheck supports the owner's separate authorization to begin local Phase 5, not a deployment claim.

## Phase 4 verification — 2 December 2026

Fresh isolated PostgreSQL 16 target: `evidence/phase-4-isolated-postgres-2026-12-02` at loopback port 55494, database `moaz_phase4_test`. Four reviewed migrations applied, including additive project links and résumé content kinds. No pre-existing project database, Docker object or production service was touched. The cluster was stopped after testing; its directories and failed-run evidence remain retained.

| Check | Actual result |
| --- | --- |
| Prisma client/schema and strict TypeScript | Prisma generate/validate and API/admin typechecks passed. |
| Builds | Admin Vite production build passed. Public web source was not changed in Phase 4; Phase 3 handoff reverified its build/typecheck. |
| Real HTTP/PostgreSQL API suite | 3 tests passed, including content kind/slot validation, draft/public isolation, rights and alt gating, résumé summary/project reads, project-reference archive/unpublish conflicts, exact-ID deletion, private preview/attachments, search, archive/history/notes, CSV escaping, CSRF/CORS/session and durable inquiries. |
| Browser operations | `node tests/admin-browser.mjs` passed real login/logout, overview, six fixed slots, profile publication, journey/résumé/project drafts, inquiry notes, protected media inspection and Arabic RTL. Final report: `evidence/phase-4-admin-review-2026-12-01T23-54-18-261Z/report.json`. The UTC directory timestamp corresponds to 2 December in Baghdad. |
| Layout and accessibility | 40 combinations: ten admin sections × EN/AR × 1440/390 px; no horizontal overflow, page exceptions or automated axe WCAG A/AA violations. Forty full-page screenshots retained beside the final report. Physical devices, non-Chromium engines and screen-reader testing remain open. |
| Logical backup and isolated restore | `pg_dump -Fc` to `evidence/phase-4-isolated-backup-2026-12-02.dump`, SHA-256 `8228739D5B774D31BCCD289E0546CB7AFD7EA5E8ED1BCE617A7567ECFC8DC84A`. `pg_restore --exit-on-error` into newly named `moaz_phase4_restore` passed. Restored counts: 4 migrations, 4 test inquiries, 8 media rows, 6 content items, 12 test admins. Restored API smoke: `/health/ready` and `/v1/public/en/projects` both 200. |
| Test media copy and hash comparison | Twelve files copied to `evidence/phase-4-media-restore-2026-12-02` from the exact isolated test media roots: 4 private and 8 public. Source/target SHA-256 matched; manifest `evidence/phase-4-media-restore-manifest-2026-12-02.json`. This same-drive copy is recovery evidence, not disaster recovery. |
| Dependency audit | `npm audit`: 4 high advisories, none critical; names `prisma`, `@prisma/config`, `deepmerge-ts`, `effect`. `npm audit --omit=dev` still reports 4 high. Production packaging requires resolution/reassessment; no forced upgrade was applied. |

The initial comprehensive browser run found low-contrast navigation numerals; the color was corrected and the final 40-layout run passed. Intermediate failed-run screenshots/reports remain retained evidence. No real portrait, client media or owner content was imported into the isolated CMS. The public website still reads fixtures and does not submit inquiries. The isolated cluster is local-only, used trust auth at loopback for tests, and is not a production or offsite backup.

2 December 2026. The tests used a new local PostgreSQL 16 cluster bound to `127.0.0.1:55493` under the retained `evidence/phase-3-isolated-postgres-2026-12-02` target. No existing database, Docker volume, service or client record was used. The cluster used local trust authentication only for this isolated test, was never exposed beyond loopback, and is not a production configuration.

| Check | Result |
| --- | --- |
| Prisma schema validation and client generation | Passed. |
| Both reviewed migrations via `prisma migrate deploy` | Passed on the isolated target. |
| API strict TypeScript | Passed. |
| HTTP/PostgreSQL integration suite | Passed: draft isolation and publication, locale/slug 404, admin login/session/CSRF/CORS, media rights and private files, inquiry durability/idempotency/validation, status/history/notes/CSV, logout and login throttling. |
| Forced transaction failure | Passed: no inquiry reference returned. |
| Existing web strict TypeScript/build and five geometry tests | Passed. The web app remains on its Phase 2 fixture adapter and disabled inquiry submission. |
| Logical backup and isolated restore | Passed with `pg_dump -Fc` to `evidence/phase-3-isolated-backup-2026-12-02.dump`; SHA-256 `CFE26A2177028264D0E895DBB07E47D1C4965D6E5910CC341FC18FA511897D92`. Restored into newly named `moaz_phase3_restore` and checked counts (`ProjectInquiry` 5, `AdminUser` 6, migrations 1 at that checkpoint). The later additive migration and final data need a fresh final backup record below. |
| Test media recovery | 5 private and 6 public test files copied to a new isolated target and SHA-256 compared. Manifest: `evidence/phase-3-media-restore-manifest-2026-12-02.json`. |

Tests are local and do not validate production HTTPS, deployed reverse proxy behavior, external storage, full PDF parsing, actual CMS, live public form integration, physical devices, screen readers or final content/asset rights. The retained test cluster and artifacts are evidence, not a production database or disaster recovery copy. Final migration backup/restore result will be recorded in `PHASE_3_REPORT.md`.

Final post-migration logical backup: `evidence/phase-3-final-isolated-backup-2026-12-02.dump`, SHA-256 `01990C54704F48A55618E40FA0C2329403065A254DDAA8A3C23B89EB4E2A8BAA`. `pg_restore --exit-on-error` into the newly named `moaz_phase3_restore_final` succeeded. Restored counts: 7 test inquiries, 9 media records, 2 migrations. Final media copy into `evidence/phase-3-final-media-restore-2026-12-02` matched SHA-256 for 7 private and 9 public test files; the manifest is `evidence/phase-3-final-media-restore-manifest-2026-12-02.json`. The isolated cluster was stopped cleanly after verification. Both database copies and all media evidence remain retained locally; neither is offsite disaster recovery.

After the final source/configuration change, the API suite was rerun with all three tests passing and no skips. The checkpoint backup is `evidence/phase-3-checkpoint-backup-2026-12-02.dump`, SHA-256 `BA6238B8668FD0D406EC52CDBD990159D2FF4CD54BE383B17E9F6B171BA33D34`. Restore into the newly named `moaz_phase3_checkpoint_restore` passed with 8 inquiries, 11 media records and 2 migrations. The checkpoint media copy verified 8 private and 11 public files; manifest: `evidence/phase-3-checkpoint-media-restore-manifest-2026-12-02.json`. The isolated cluster was stopped cleanly again. Earlier dumps/restores remain retained as historical test evidence.

Handoff recheck on 2 December 2026: checkout clean at `28f5c2b`; API and web strict TypeScript, web production build, five geometry tests and Prisma schema validation passed. The retained checkpoint dump SHA-256 still matches `BA6238B8668FD0D406EC52CDBD990159D2FF4CD54BE383B17E9F6B171BA33D34`, and `pg_restore -l` read the archive; the prior restore proof remains above. All three API tests passed again against the exact isolated loopback cluster with no skips, after which PostgreSQL stopped cleanly. This repeat run adds disposable test rows/files beyond the checkpoint backup snapshot; the original restore proof is unchanged. The dependency audit still reports four high advisories in the Prisma CLI chain.
