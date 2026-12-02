# Moaz Dawalibi portfolio — local Phase 7 preparation

Phase 7 local testing and production documentation are recorded in `FINAL_PROJECT_REPORT.md`, `TEST_REPORT.md`, `DEPLOYMENT_GUIDE.md` and `BACKUP_RESTORE.md`. The local suites pass under their recorded isolated conditions. Real content/rights, Phase 2/4 visual approval, four high Prisma-chain advisories, production security and offsite recovery remain open. No production deployment or public indexing is authorized. Use `ADMIN_TEST_PORT` (default 5194) for the admin browser runner; it checks that its ports are free before creating test data. The TypeScript-backed full integration runner is invoked with `node --import tsx tests/phase5-integration.mjs` and the exact isolated test environment documented in `TEST_REPORT.md`.

## Historical Phase 5 setup

Phase 5 connects the public SSR routes to published API/CMS revisions and the four-step inquiry form to durable API persistence. Set `PUBLIC_API_URL` for the web server to the exact API origin (see `apps/web/.env.example`); it is required for public content. Use a newly named isolated PostgreSQL test database and media roots for local work. No real portrait, client media or unapproved factual claim was published. The local preview remains loopback-only and noindex. See `PHASE_5_REPORT.md` and `TEST_REPORT.md` for checks, limits and recovery evidence. Production deployment and Phase 6 are separate gates.

For a protected recheck, set `WEB_BUILD_DIRECTORY` to a new exact evidence path before `npm run build --workspace apps/web`. The local web server uses the same variable to serve that build. With the isolated `DATABASE_URL`, `API_TEST_MEDIA_ROOT` and `WEB_BUILD_DIRECTORY` set, `npm run test:browser` starts its own loopback API/web pair; `npm run test:performance` measures the same build. The historical Phase 2 browser scripts still describe their original fixture snapshot.

For a local preview after the API and isolated database are running:

```powershell
$env:PUBLIC_API_URL='http://127.0.0.1:5180'
npm run dev
```

The public form sends its payload through a same-origin server action, which forwards it to the API with a stable idempotency key. A receipt appears only after the API commits. Public images and PDFs use `/published-media/:id`, a same-origin proxy that keeps the API's publication check. The fallback hero is an original silhouette while portrait publication rights remain open. The following Phase 4 and Phase 2 sections are retained as historical setup context.

Phase 4 adds a private bilingual CMS in `apps/admin` over the authenticated `apps/api` service. The public `apps/web` experience still reads Phase 2 fixtures, and its inquiry submit action remains unavailable until a separately authorized Phase 5. No production service or public portrait/client-media publication is implied by the isolated tests.

## Admin and API local setup

Use Node.js 24 and PostgreSQL 16. Review `apps/api/.env.example`, `apps/admin/.env.example`, the four SQL migrations and `API_DOCUMENTATION.md`. Choose a newly named isolated database, separate media roots outside `apps/web`, and the exact loopback origins. Supply real values through the shell or a protected secret manager; do not commit a populated `.env`.

```powershell
npm ci
npm run db:generate --workspace apps/api
npm run db:deploy --workspace apps/api
# One-time account only, with protected ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD:
npm run admin:bootstrap --workspace apps/api
npm run start --workspace apps/api
# In a second terminal:
npm run admin:dev
```

Open `http://127.0.0.1:5174/en/overview` or `/ar/overview`. All admin API routes require a live session; mutations require exact origin and CSRF. The admin build uses `VITE_API_URL` to point to the selected API. See `ADMIN_GUIDE.md` for editing, publication and inquiry workflows. Run `npm run admin:typecheck`, `npm run admin:build`, `npm run api:typecheck`, and `npm run api:test` against a newly named isolated test target. `node tests/admin-browser.mjs` also requires the isolated `DATABASE_URL` and `API_TEST_MEDIA_ROOT`, and creates test users/rows/screenshots. It is not a production smoke test.

## Historical Phase 2 public frontend

Local, bilingual public frontend built on the owner-approved Phase 1.1 design. Phase 2 awaits visual review. Production deployment and Phase 3 are separate gates.

## Run locally

Use Node.js 24 and npm from `C:\Projects\Personal\moaz_portfolio`.

```powershell
npm install --include=dev
npm run dev
```

Open http://127.0.0.1:5173/en or http://127.0.0.1:5173/ar. The server binds only to loopback. For the production build used in verification:

```powershell
npm run build
npm start
```

Port 5173 may host an older retained preview. The production server accepts `PORT` for a separate local preview, for example `$env:PORT='5176'; npm start` from this repository. `npm install --include=dev` is explicit because a production-mode installation can omit the compiler and test tools. The lockfile pins the dependency graph. No environment values or database are required.

## Verify

```powershell
npm run typecheck
npm test
npm run build
# With the production preview running:
npm run test:browser
node tests/phase2.mjs
node tests/performance.mjs
node tests/motion.mjs
```

Browser scripts use installed Google Chrome through Playwright in isolated temporary contexts; they do not attach to personal profiles or inspect browser data. Run performance measurements on their own, without other browser tests. The motion recorder requires Playwright's FFmpeg support (`npm exec playwright install ffmpeg`). Evidence uses unique timestamped directories; failed runs remain evidence.

## What exists

Six server-rendered EN/AR homepage sections, project library and detail pages, print résumé, four-step inquiry UI and privacy page; original MD assets, responsive navigation and the retained Three.js transformation. The inquiry cannot submit until secure persistence is implemented. The current portrait is local-only, project media are original diagrams pending publication clearance, and the résumé has no PDF download until a current approved file is supplied.

Read DESIGN_SYSTEM.md, ARCHITECTURE.md, FRONTEND_DATA_CONTRACTS.md and PHASE_2_REPORT.md for decisions, verification and limitations. All future work starts with AGENTS.md, PROJECT_STATUS.md, DECISIONS.md and HANDOFF.md. The original brief and four discovery reports remain unchanged.

## Asset restriction

The portrait is provisionally authorized for local prototyping only. Public permission is pending. Do not deploy this build. `assets/PORTRAIT_PROVENANCE.json` records the source hash and the resize/encoding operation. `scripts/prepare-assets.mjs` documents how the new derivatives were created; it does not alter the source portrait. The reference MP4 is inspiration only and is not served by the application.

## Paths

`apps/web/app` contains routes, localized fixtures, a typed server content boundary, components, styles and the isolated scene engine. `apps/web/public/identity` holds editable marks. `apps/web/public/media` holds local-only portrait derivatives. `apps/api` owns persistence, authorization and publication reads. `apps/admin` is the private CMS. `tests` holds geometry and browser checks. `evidence` holds local retained captures, isolated databases and restore proof. See `PHASE_4_REPORT.md` for the current phase state.
