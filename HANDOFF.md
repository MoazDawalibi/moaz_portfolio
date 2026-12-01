# Technical handoff — Phase 4 admin dashboard

**2 December 2026.** Phase 3 backend and database was reverified at `28f5c2b`; the owner authorized Phase 4 in a separate chat. Phase 2 public frontend remains locally complete and awaits separate owner visual approval. Phase 1.1 Direction B remains the approved design foundation. Phase 5 and production deployment are not authorized.

## Resume here

Canonical root: `C:\Projects\Personal\moaz_portfolio`. New coordinator chat: `04 - Admin Dashboard`. Read `AGENTS.md`, `PROJECT_STATUS.md`, `DECISIONS.md`, `MASTER_PROMPT.md` §§12–14 and 22–26, `PHASE_3_REPORT.md`, `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `SECURITY_REPORT.md`, `TEST_REPORT.md`, `FRONTEND_DATA_CONTRACTS.md`, `ARCHITECTURE.md` and the four Phase 0 reports. Phase 1.1 is `cad6da2` / tag `phase-1.1-approved`; Phase 2 implementation checkpoint is `aa95347` with handoff `83c4acb`; Phase 3 implementation checkpoint is `aba066e` with handoff `28f5c2b`. Preserve all ignored evidence/build snapshots. Nothing was pushed or deployed.

## Implemented boundaries

- `apps/api/prisma`: PostgreSQL schema and two reviewed migrations; draft/published locale revisions, media, inquiries, private attachments, admin sessions and audit history.
- `apps/api/src` and `packages/shared/src`: Express API, validation, published reads, secure media, inquiry transaction, one-time admin bootstrap and protected administration routes. Run only with explicit environment values and a reviewed isolated database target; see `API_DOCUMENTATION.md`.
- `apps/web/app/data/public-content.server.ts` still uses Phase 2 fixtures, and `apps/web/app/services/inquiries.ts` remains unavailable. Phase 5 connects them after approved content and the Phase 4 CMS. Portrait and client media remain local-only/unapproved.

## Evidence and checks

`TEST_REPORT.md` records strict API typecheck, real HTTP/PostgreSQL tests, existing web typecheck/build and geometry tests, migration deployment, logical database backup/restore and media hash verification. On 2 December, the Phase 3 checks were repeated before Phase 4 handoff; all three API tests passed against the isolated cluster, which was stopped again. `PHASE_2_REPORT.md` remains the visual frontend review evidence. Four high advisories in the Prisma CLI chain remain open before production.

For API setup and endpoints, use `API_DOCUMENTATION.md` and the credential-free `apps/api/.env.example`. The isolated test database and media are evidence, not a production environment. Check existing listeners before starting a service. Do not remove ignored evidence or browser/CDP data.

## Open decisions and next action

The new chat is authorized to implement the Phase 4 private bilingual CMS, including the API extensions it needs, using isolated test data. Keep the Phase 2 public fixture adapter and disabled inquiry submission until Phase 5. The owner still needs to visually approve or refine Phase 2 and clear portrait/case-study rights, current bilingual résumé/PDF, contact/Academy destinations, retention/privacy, storage/host/domain and Prisma toolchain advisories before publication. Keep the local preview noindex; do not begin Phase 5 or deploy.
