# Deployment guide — review draft

**2 December 2026. No production deployment or public indexing is authorized.** This is a sequence for the owner and operator to review after the gates in `FINAL_PROJECT_REPORT.md` close. Do not treat the isolated test database, generated media, or the example hostnames below as production resources.

## Proposed topology and configuration

Use Node.js 24 and PostgreSQL 16. Put a TLS reverse proxy in front of three separate services: the public SSR process (`apps/web/server.mjs`), the API (`apps/api/src/main.ts`), and the static `apps/admin/dist` bundle. Bind Node services to loopback or a private network only. Route the admin bundle and API on the same HTTPS site, or on same-site HTTPS origins whose cookie and CORS behavior has been tested. The API session cookie is `Secure`, `HttpOnly`, `SameSite=Lax` in production and is scoped to `/v1/admin`. An unrelated cross-site admin origin will not work with that cookie design.

| Component | Required setting | Review condition |
| --- | --- | --- |
| API | `DATABASE_URL`, `PRIVATE_MEDIA_ROOT`, `PUBLIC_MEDIA_ROOT`, `ADMIN_ORIGIN`, `PUBLIC_ORIGIN`, `NODE_ENV=production`, `HOST`, `PORT` | Provision a dedicated database and two durable, access-controlled media roots outside the web tree. Origins must be exact HTTPS origins. Keep database and service credentials in a secret manager, never in the repository or logs. |
| Public SSR | `PUBLIC_API_URL`, `WEB_BUILD_DIRECTORY`, `PORT`, `PUBLIC_SITE_URL`, `PUBLIC_INDEXABLE=false` | API URL is reachable server-side. The build directory identifies an immutable release. The site URL is the eventual exact HTTPS root; indexing stays off until separately approved. The server currently binds `127.0.0.1`. |
| Admin build | `VITE_API_URL` | This is embedded at **build time** and must point to the chosen HTTPS API origin or same-origin API path. Do not embed a credential. Host `dist` privately behind TLS and access controls appropriate to the selected host. |

The checked-in `apps/*/.env.example` files describe the variables; their loopback values are local examples. The reverse proxy must preserve the intended host and HTTPS scheme, limit request bodies to the API's reviewed upload bounds, and restrict access to private storage. Review CSP, proxy/IP trust, origin/cookie behavior, TLS renewal, health monitoring, rate-limit storage, retention jobs, and backup storage for the actual provider before enabling traffic. The current public server has basic headers but no final CSP.

A reviewable shape for the **future** configuration, with example domains and no credential values, is:

```text
API: NODE_ENV=production; HOST=127.0.0.1; PORT=5180
API: ADMIN_ORIGIN=https://admin.example.test; PUBLIC_ORIGIN=https://portfolio.example.test
API: DATABASE_URL=<secret manager reference>; PRIVATE_MEDIA_ROOT=<approved private durable root>
API: PUBLIC_MEDIA_ROOT=<approved public durable root outside the web tree>
WEB: PUBLIC_API_URL=http://127.0.0.1:5180; PORT=5173; WEB_BUILD_DIRECTORY=<new immutable release/web path>
WEB: PUBLIC_SITE_URL=https://portfolio.example.test; PUBLIC_INDEXABLE=false
ADMIN BUILD: VITE_API_URL=https://api.example.test
```

The hostnames above are placeholders. Review actual DNS/TLS/proxy routing and build-time admin API URL together; a mismatch can break login or send the browser to the wrong service. The real database URL is supplied by the selected secret manager, never committed to a config file.

## Release preparation and gate

1. Select the host, domain, storage, backup failure domain, access model and retention policy. Record exact resource names, responsible operators, recovery objectives and a rollback window. Obtain owner approval for real bilingual content, case roles/outcomes, portrait/client asset rights, résumé PDFs, contact/Academy destinations, privacy text, Phase 2/4 visuals and the release. Resolve the four high Prisma-chain advisories and commission a deployment-specific security review.
2. Pin the source commit and lockfile. Review all four SQL migrations and their effect on a newly named isolated database. Run `npm ci`, `npm run db:generate --workspace apps/api`, strict web/API/admin typechecks, API and browser suites, `npm audit --omit=dev`, and fresh builds. Use a new `WEB_BUILD_DIRECTORY`; do not overwrite a retained release directory. Build the admin bundle with the exact `VITE_API_URL`.
3. Package an immutable release manifest containing source commit, lockfile hash, build hashes, migration IDs, configuration names without values, smoke results, database compatibility, rollback instructions and approval record. Exclude `.env`, secrets, private media, database files, test evidence, browser/CDP data and local profiles. Check the package before transfer.
4. Before **any** production migration or service switch, take an application-aware logical backup and a coordinated media backup, hash them, restore them to newly named isolated targets and run integrity/schema plus application smoke checks. Verify a copy in a different failure domain. Follow `BACKUP_RESTORE.md`. Obtain exact-target owner confirmation for migration, service change and later retirement actions; revalidate immediately before execution.
5. Apply reviewed migrations using the exact selected `DATABASE_URL` with `npm run db:deploy --workspace apps/api`, after the approved backup gate. Bootstrap the first administrator only through the supported command with one-time protected environment values, then remove those values. Never run this against the test or an unspecified database.
6. Deploy the immutable API, SSR and admin artifacts behind the reviewed proxy. Initially keep `PUBLIC_INDEXABLE=false`, `X-Robots-Tag: noindex, nofollow` and a disallowing `robots.txt`. Check HTTPS, security headers, origin/CSRF/cookie behavior, public and private media, health and error logs. Publish only approved records. Enable indexing only after its separate owner approval and a crawler/metadata check on the real domain.

## Acceptance smoke and rollback

Record the exact build and environment identifiers. Exercise `/health/live` and `/health/ready`, both localized home/project/résumé/privacy routes, invalid-locale and missing-project 404, real admin login/logout, draft privacy, publication and unpublication, a real inquiry through the public form, dashboard appearance and status change, PDF download, private attachment denial, `robots.txt` and sitemap behavior. Check desktop/mobile, keyboard, reduced motion and a no-WebGL route. Monitor the chosen rollback window for errors, latency, backup jobs and storage writes. Do not use a synthetic success receipt.

For application rollback, leave the prior immutable package and media available. Switch the proxy/service pointer back to the **exact prior release** after owner approval and revalidation, then smoke it against the current database only if its schema compatibility was proved. A migration with incompatible data requires an explicitly approved recovery plan; do not run `prisma migrate reset`, reverse SQL by guesswork, overwrite the database, or replace current state with a stale dump. Preserve failed releases and logs as evidence. Retiring any release, backup or service is a separate exact-target approval.

## Current status

This guide has not been exercised on a selected production host. No provider, domain, storage, production database, offsite backup, reverse proxy, CSP, independent security test or indexing approval is selected. `FINAL_PROJECT_REPORT.md` is the release gate; `TEST_REPORT.md` records only local isolated evidence.
