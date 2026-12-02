# REST API — Phases 3–5

**Phase 5 local integration, 2 December 2026.** `apps/web` now reads the published-only public endpoints through SSR with explicit `PUBLIC_API_URL`. Its same-origin inquiry action forwards multipart payloads with the visitor's stable idempotency key; `/published-media/:id` proxies only approved public files. The settings route exposes only public `siteUrl`, `contactEmail`, `contactPhone`, `privacyText` and `defaultLanguage` fields, alongside published social links; notification delivery configuration is withheld. English and Arabic end-to-end checks used isolated data only. See `PHASE_5_REPORT.md`.

**Phase 4 update, 2 December 2026.** The private `apps/admin` React/Vite CMS uses the authenticated routes below. `ADMIN_ORIGIN` must match its exact origin; local default is `http://127.0.0.1:5174`. The admin app's `VITE_API_URL` selects this API. Public `apps/web` remains on Phase 2 fixtures until Phase 5. Four reviewed migrations now exist. No production service is configured.

2 December 2026. Implementation: `apps/api/src`. API is separate from the Phase 2 React Router SSR frontend. Public pages keep their development fixtures and disabled submission until Phase 5 integration. JSON responses contain no draft content or private inquiry data.

## Setup for an isolated local database

1. Install exact locked dependencies with `npm ci` and generate the Prisma client with `npm run db:generate --workspace apps/api`.
2. Provide `DATABASE_URL`, `PRIVATE_MEDIA_ROOT`, `PUBLIC_MEDIA_ROOT`, `ADMIN_ORIGIN` and `PUBLIC_ORIGIN` through an environment or secret manager. See `apps/api/.env.example`; do not commit a populated `.env`. Media roots must be separate and outside the web application. Bind `HOST=127.0.0.1` for local work.
3. Review all four SQL migrations, then use `npm run db:deploy --workspace apps/api` against the exact newly provisioned database. Never use `prisma db push` or a production database for exploratory tests.
4. For the one-time initial account, supply `ADMIN_BOOTSTRAP_EMAIL` and a unique password of at least 16 characters through a protected environment, then run `npm run admin:bootstrap --workspace apps/api`. It refuses when any admin already exists. Clear the bootstrap secrets afterward. No default password is built in.
5. Start with `npm run start --workspace apps/api`. `/health/live` checks the process; `/health/ready` checks PostgreSQL. Production hosting, HTTPS reverse proxy and secrets are not selected here.

## Public routes

| Route | Result |
| --- | --- |
| `GET /v1/public/:locale/home` | Published content and featured published projects. |
| `GET /v1/public/:locale/projects` | Published project list. |
| `GET /v1/public/:locale/projects/:slug` | One published project or 404. |
| `GET /v1/public/:locale/resume` | Published résumé entries and optional approved PDF URL. |
| `GET /v1/public/settings` | Published settings and social links. |
| `GET /v1/public/media/:id` | Approved public image/PDF only; PDF downloads as an attachment. |
| `POST /v1/public/inquiries` | A durable `{reference}`; 201 on first commit, 200 on an identical retry. |

Locales are `en`/`ar`; other locales and unknown published slugs return 404. Inquiry submissions require `Idempotency-Key: <UUID>` and either JSON body matching `inquirySchema` in `packages/shared/src/index.ts`, or multipart with a JSON `payload` field and optional `attachment` file. The honeypot field `website` must be empty. Consent must be true. One optional private attachment may be PNG, JPEG, WebP or PDF, up to 5 MiB, with signature checked. The API rejects invalid inputs with 422, changed payload under the same key with 409, throttled requests with 429 and persistence failure with 503. It never gives a success reference before commit. No notification provider is required for success.

## Administrative routes

`POST /v1/admin/auth/login` takes email/password and requires the configured admin `Origin`. The response sets an HttpOnly session cookie and returns a CSRF token. `GET /v1/admin/auth/me` refreshes the CSRF token; `POST /v1/admin/auth/logout` revokes the session. Every other admin route requires the cookie. Mutations also require exact `Origin` and `X-CSRF-Token`.

| Route | Purpose |
| --- | --- |
| `GET /v1/admin/overview` | Real published/draft project and inquiry counts plus recent audit actions. |
| `GET /v1/admin/content?kind=...` | Draft/published content for editing. |
| `PUT /v1/admin/content/:kind/:key/draft/:locale` | Save localized draft. |
| `POST /v1/admin/content/:kind/:key/publish/:locale` | Copy draft into published revision atomically. |
| `POST /v1/admin/content/:kind/:key/unpublish/:locale` | Remove published revision while preserving draft. |
| `GET /v1/admin/projects`, `POST /v1/admin/projects` | List or create project drafts. |
| `PUT /v1/admin/projects/:id/draft/:locale` | Edit one localized draft with technologies/media. |
| `POST /v1/admin/projects/:id/publish/:locale`, `.../unpublish/:locale` | Publish only with approved referenced media, or unpublish. |
| `GET /v1/admin/media`, `POST /v1/admin/media` | List assets or upload an optimized image into private review state. |
| `POST /v1/admin/media/:id/publish` | Record source, scope and both alt texts; published asset is immutable. |
| `POST /v1/admin/resume/:locale/document` | Upload an approved PDF and switch the locale pointer to its new asset. |
| `GET /v1/admin/inquiries`, `GET /v1/admin/inquiries/:id` | Search by status or inspect one protected lead. |
| `GET /v1/admin/inquiries.csv` | Authorized export with spreadsheet formula escaping. |
| `POST /v1/admin/inquiries/:id/status`, `.../notes` | Status history and private notes. |
| `GET /v1/admin/attachments/:id` | Authorized private download; no public path. |
| `PUT /v1/admin/social/:id` | Save or publish a verified safe-protocol link. |

Admin content and project write shapes are validated on the server. `ContentKind` values and relational constraints are in `DATABASE_SCHEMA.md`. No general HTML or script injection endpoint exists; the Phase 4 editors validate each `data` structure by kind. Admin login throttles at eight attempts per 15 minutes per IP; inquiries throttle at eight per hour per IP. A shared database counter supports multiple API instances, but production proxy/IP trust and cleanup policy require deployment review.

## Phase 4 administrative additions

Every route below is behind the same session and mutation-origin/CSRF middleware. New content `data` is validated by kind with strict bounded Zod shapes in `packages/shared/src/index.ts`; unknown properties and unsafe URLs return 422. Fixed keys are `PROFILE/main`, `SETTINGS/site`, `INITIATIVE/basma`, `INITIATIVE/basma-academy`, `RESUME_SUMMARY/summary` and the six `HOMEPAGE` keys `hero`, `about`, `work`, `beyond`, `journey`, `contact`. Other expertise, journey and résumé entries use stable slug keys. Publication checks referenced media rights and localized alt text, and referenced projects' publication in the same locale. Hidden published content is omitted from public home/résumé reads.

| Route | Result |
| --- | --- |
| `GET /v1/admin/content/status` | Kind/key, archive flag and locale publication states for overview. |
| `POST /v1/admin/content/:kind/:key/archive` | Archive non-fixed content and unpublish its locales. |
| `GET /v1/admin/projects/:id` | One project with all draft/published locale revisions and associations. |
| `POST /v1/admin/projects/:id/archive`, `.../restore` | Hide or restore a project. Archive rejects published-content references. |
| `DELETE /v1/admin/projects/:id` | Requires matching `X-Confirm-Project-Id`; rejects any published locale or published-content reference. |
| `GET /v1/admin/media/:id/preview`, `.../usage` | Authenticated review image and references in content, projects and résumé. |
| `POST /v1/admin/media/:id/replace` | Upload a new review asset; original remains immutable and references do not switch automatically. |
| `DELETE /v1/admin/media/:id` | Requires matching `X-Confirm-Media-Id`; permits only unused, unapproved review assets. |
| `GET /v1/admin/resume/documents` | Locale PDF pointers and document metadata. |
| `GET /v1/admin/social`, `POST /v1/admin/social`, `DELETE /v1/admin/social/:id` | List, add and exact-ID-confirmed delete of social links. Existing `PUT /social/:id` edits. |
| `GET /v1/admin/inquiries/search?q=&status=&sort=&page=` | Case-insensitive reference/name/email/title search; 50 records per page, status filter, newest/oldest/updated sort. |
| `POST /v1/admin/inquiries/:id/archive` | Status/history/audit transaction. |
| `DELETE /v1/admin/inquiries/:id` | 409 while retention and exact-target deletion policy remain unapproved. |

`ProjectRevision` also stores safe optional external and video URLs. Publishing copies those fields with the approved locale revision. Project archive/unpublish rejects published content references. Published settings cannot turn on notification delivery because no provider is configured. Browser DELETE preflight is allowed only for `ADMIN_ORIGIN`. `ADMIN_GUIDE.md` describes the editing workflow and current limitations.
