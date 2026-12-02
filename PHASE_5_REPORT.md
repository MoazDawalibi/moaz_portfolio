# Phase 5 — local public/API/CMS integration

## Handoff recheck — 2 December 2026

The owner asked for a full technical recheck before starting Phase 6 in a separate chat. A project detail language-switch defect was found when EN/AR slugs differ; the switch now resolves the published translation by stable project ID and falls back to the destination language's project library if unpublished. The active `npm run test:browser` suite was updated from Phase 2 fixture assumptions to the published API contract. `WEB_BUILD_DIRECTORY` permits a fresh isolated build without overwriting retained output. The final Phase 5 integration rerun passed 11/11, public browser 17/17 and admin browser 11/11; see `TEST_REPORT.md` for responsive, accessibility, performance and restore evidence. This supports local Phase 6 authorization only; production gates below remain open.

**2 December 2026 · `codex/phase-5`.** Owner authorization came from the passing Phase 4 recheck and instruction to begin Phase 5 in a separate chat. This is a local technical delivery. Phase 2/4 visual approval, publication rights and production deployment remain separate gates.

## Delivered

- Server-rendered public home, project list/detail and résumé pages now read published EN/AR API revisions. Six homepage slots can change their visible headings/body through the CMS; expertise, initiatives, journey, résumé entries, projects, settings, privacy text, social links and approved images/PDF are connected. Unpublished records are omitted. The old project/journey fixtures were removed from the runtime source.
- Public media uses `/published-media/:id` and the API's published-only check. The hero uses the original silhouette unless an approved portrait media ID is published. No portrait or client image was imported or published in test data.
- The four-step inquiry form uses a same-origin action, server-side API forwarding and a stable idempotency key across retries. A reference appears only after API persistence. Client validation helps navigation; the API still validates fields, attachment type/signature/size, consent, rate limits and persistence. The local privacy copy accurately describes isolated test storage.
- The public settings API now returns an explicit public field set and excludes notification email/configuration. No schema migration or new runtime dependency was needed.

## Verification

The final end-to-end report is `evidence/phase-5-integration-2026-12-02T00-29-45-105Z/report.json`: ten checks passed across draft/publish isolation, approved media, EN/AR project server HTML, résumé/PDF, settings/social privacy, EN/AR inquiry submission, dashboard search/status and durable database rows, cross-origin rejection, unpublish and outage/retry recovery. Ten screenshots cover both languages at 1440, 1280, 768, 390 and 360 px; no horizontal overflow or automated WCAG A/AA axe violations at the 390 px review widths. The synthetic review content is not a visual approval. API tests passed 3/3, geometry 5/5, strict web/API TypeScript, web build and Prisma validation passed.

The final isolated PostgreSQL 16 target was `moaz_phase5_final_test`, UTF-8, bound to loopback port 55495. The final logical checkpoint `evidence/phase-5-delivery-backup-2026-12-02.dump` has SHA-256 `05586E78F3339600D082C441B984A082A058EFCBBBABFA2530994FD28AC020AA`; restore into newly named `moaz_phase5_delivery_restore` passed with 11 inquiries, 12 project revisions, 8 media records and 4 migrations. Eight public test media files were copied to `evidence/phase-5-delivery-media-restore-2026-12-02` and source/target SHA-256 hashes matched. These are same-drive local recovery evidence, not disaster recovery. The isolated cluster was stopped and all intermediate/failed-run evidence retained. No browser/CDP profile content was inventoried, copied or reported.

## Open gates

The CMS contains only generated isolated test records. The owner must approve actual bilingual case roles/claims, portrait and client publication rights, current résumé/PDF, professional contact and Academy destinations, privacy/retention policy, storage/host/domain, and deployment security/backup design before launch. The Phase 2/4 visual reviews and physical-device, screen-reader and cross-engine checks remain open. `npm audit --omit=dev` still reports four high advisories in the Prisma toolchain (`prisma`, `@prisma/config`, `deepmerge-ts`, `effect`); this is not production acceptance. The local preview remains noindex and loopback-only. No production deployment or Phase 6 work occurred.
