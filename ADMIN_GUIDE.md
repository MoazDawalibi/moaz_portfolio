# Private admin guide — Phase 4

**Local implementation, 2 December 2026.** The CMS is a separate React/Vite application at `apps/admin`. Serve it only at the configured `ADMIN_ORIGIN`; configure `VITE_API_URL` to the matching Express API. The public website still reads development fixtures until Phase 5. No editorial test entry or file in the isolated database is approved for publication.

## Sign in and session

Create the first administrator once through `npm run admin:bootstrap --workspace apps/api` with protected one-time environment values, as described in `API_DOCUMENTATION.md`. There is no registration or default password. Sign in at `/en/overview` or `/ar/overview`. The API issues an HttpOnly session cookie and CSRF token. Sessions expire after 12 hours and logout revokes the token. A revoked or expired session returns to sign in. The interface supports English/LTR and Arabic/RTL and keeps the selected section when the language changes.

## Editing and publishing

The overview reads real project, inquiry, content-status and audit data from PostgreSQL. Traffic figures are intentionally absent without a configured verified analytics source. All editors save a locale-specific draft first. Use **Preview** to inspect the draft content; then publish that language explicitly. Editing a draft does not change its published revision. Unpublish removes only the published revision and retains the draft.

Profile covers the name, professional title, biography, hero copy, public contact, availability, links and portrait asset. Homepage has six fixed slots in the approved order, plus individually keyed expertise entries; it exposes visibility, calls to action, featured published projects, technologies and images. BASMA and BASMA Academy have separate fixed entries with founder role, services/focus, destination links and approved images. Journey entries can be created with stable keys, ordered, hidden, archived and localized. Résumé includes a fixed professional summary plus experience, education, certifications, skills, languages and project references. Each locale has its own PDF pointer. PDF upload publishes immediately after the administrator provides a rights source and scope; review content before upload. Settings include contact and SEO fields, canonical URL, default language, privacy text, Open Graph image, favicon image and social links. Notification delivery cannot be published as enabled until a provider is configured.

Project drafts are created with at least one translation. Each locale can then be edited, previewed, published or unpublished independently. Category, order, featured state, technologies, screenshots, video/external URLs, attribution and SEO fields are editable. A published project referenced by published content cannot be archived or unpublished until those references are removed. A project with any published locale cannot be deleted. Deletion requires entering its exact ID in the confirmation dialog.

## Media and inquiries

Image uploads accept signed PNG, JPEG or WebP up to 10 MiB. The server validates the signature and dimensions and writes a WebP derivative to a media root outside the web app. A new asset starts in review state. Enter the rights source/scope and both alt texts before publishing it. The library displays an authenticated image preview and usage in projects, résumé and content. Replacement creates a new asset; update draft references deliberately and republish. Published or referenced assets are retained. Unused review-state assets can be deleted after exact-ID confirmation.

Inquiries are searched, filtered, sorted and paginated from PostgreSQL. Opening a lead shows all submitted fields, private attachments, status history and notes. Attachment downloads require the admin session. Status changes and notes are audited. CSV export escapes spreadsheet formula prefixes. Archiving is available. Permanent inquiry deletion remains blocked pending an approved retention policy and exact-target review; the API returns 409. Do not copy private attachments into the public media library.

## Current gates

No production deployment, public-site data connection or real inquiry submission is authorized by this phase. Portrait and client-media rights, factual contribution/outcome review, current bilingual CV/PDF, contact/Academy destinations, retention, storage/host/domain and the Prisma CLI advisories remain open. The local test cluster and copied evidence are not an offsite disaster-recovery backup. Read `PHASE_4_REPORT.md`, `SECURITY_REPORT.md`, `TEST_REPORT.md` and `HANDOFF.md` before continuing.
