# Phase 3 test report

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
