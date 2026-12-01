# Technical handoff — Phase 3 backend and database

**2 December 2026.** Phase 3 backend and database is locally implemented and technically verified on `codex/phase-3`. Phase 2 public frontend remains locally complete and awaits separate owner visual approval. Phase 1.1 Direction B remains the approved design foundation. Phase 4 and production deployment are not authorized.

## Resume here

Canonical root: `C:\Projects\Personal\moaz_portfolio`. Read `AGENTS.md`, `PROJECT_STATUS.md`, `DECISIONS.md`, `MASTER_PROMPT.md`, `PHASE_3_REPORT.md`, `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `SECURITY_REPORT.md`, `TEST_REPORT.md`, `FRONTEND_DATA_CONTRACTS.md` and `ARCHITECTURE.md`. The four Phase 0 reports remain the discovery baseline. Phase 1.1 is `cad6da2` / tag `phase-1.1-approved`; Phase 2 implementation checkpoint is `aa95347` with handoff `83c4acb`; the Phase 3 checkpoint is recorded in Git history after this handoff. Preserve all ignored evidence/build snapshots. Nothing was pushed or deployed.

## Implemented boundaries

- `apps/api/prisma`: PostgreSQL schema and two reviewed migrations; draft/published locale revisions, media, inquiries, private attachments, admin sessions and audit history.
- `apps/api/src` and `packages/shared/src`: Express API, validation, published reads, secure media, inquiry transaction, one-time admin bootstrap and protected administration routes. Run only with explicit environment values and a reviewed isolated database target; see `API_DOCUMENTATION.md`.
- `apps/web/app/data/public-content.server.ts` still uses Phase 2 fixtures, and `apps/web/app/services/inquiries.ts` remains unavailable. Phase 5 connects them after approved content and the Phase 4 CMS. Portrait and client media remain local-only/unapproved.

## Evidence and checks

`TEST_REPORT.md` records strict API typecheck, real HTTP/PostgreSQL tests, existing web typecheck/build and geometry tests, migration deployment, logical database backup/restore and media hash verification. The local test cluster is stopped and retained under `evidence/`. `PHASE_2_REPORT.md` remains the visual frontend review evidence. Four high advisories in the Prisma CLI chain remain open before production.

For API setup and endpoints, use `API_DOCUMENTATION.md` and the credential-free `apps/api/.env.example`. The isolated test database and media are evidence, not a production environment. Check existing listeners before starting a service. Do not remove ignored evidence or browser/CDP data.

## Open decisions and next action

The owner needs to review Phase 3 and separately visually approve or refine Phase 2. Public portrait permission, case-study roles/client disclosures/cleared media, current bilingual résumé/PDF, verified contact/Academy destinations, retention/privacy, storage/host/domain and Prisma toolchain advisories remain unresolved. Keep the local preview noindex and do not deploy. Do not begin Phase 4 without separate authorization.
