# Moaz Dawalibi portfolio — Phase 2 local frontend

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

`apps/web/app` contains routes, localized fixtures, a typed server content boundary, components, styles and the isolated scene engine. `apps/web/public/identity` holds editable marks. `apps/web/public/media` holds local-only portrait derivatives. `tests` holds geometry, browser, performance and recording checks. `evidence` holds actual captures and results. No API, CMS or database has been created.
