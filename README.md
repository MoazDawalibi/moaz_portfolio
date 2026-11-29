# Moaz Dawalibi portfolio — Phase 1

Local, bilingual design prototype. Phase 0 is owner-approved. Phase 1 is awaiting visual approval; later phases and production deployment are not authorized.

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

Stop the current preview before starting another on port 5173. `npm install --include=dev` is explicit because a production-mode installation can omit the compiler and test tools. The lockfile pins the dependency graph. No environment values or database are required.

## Verify

```powershell
npm run typecheck
npm test
npm run build
# With the production preview running:
npm run test:browser
node tests/performance.mjs
node tests/motion.mjs
```

Browser scripts use installed Google Chrome through Playwright in isolated temporary contexts; they do not attach to personal profiles or inspect browser data. Run performance measurements on their own, without other browser tests. The motion recorder requires Playwright's FFmpeg support (`npm exec playwright install ffmpeg`). Evidence uses unique timestamped directories; failed runs remain evidence.

## What exists

Server-rendered EN/AR hero and About motion study; original editable MD assets; self-hosted type; responsive menu and language switching; real Three.js particle volume, pointer response and native-scroll transformation. Unbuilt routes are explicitly labeled scope notes, and there is no inquiry submission form.

Read DESIGN_SYSTEM.md, ARCHITECTURE.md and PHASE_1_REPORT.md for decisions, verification and limitations. All future work starts with AGENTS.md, PROJECT_STATUS.md, DECISIONS.md and HANDOFF.md. The original brief and four discovery reports remain unchanged.

## Asset restriction

The portrait is provisionally authorized for local prototyping only. Public permission is pending. Do not deploy this build. `assets/PORTRAIT_PROVENANCE.json` records the source hash and the resize/encoding operation. `scripts/prepare-assets.mjs` documents how the new derivatives were created; it does not alter the source portrait. The reference MP4 is inspiration only and is not served by the application.

## Paths

`apps/web/app` contains routes, localized fixtures, components, styles and the isolated scene engine. `apps/web/public/identity` holds editable marks. `apps/web/public/media` holds local-only portrait derivatives. `tests` holds geometry, browser, performance and recording checks. `evidence` holds actual captures and results. No API, CMS or database has been created.
