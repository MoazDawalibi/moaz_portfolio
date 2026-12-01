# Phase 3 database schema

2 December 2026. PostgreSQL 16 and Prisma 6.19.3. Source: `apps/api/prisma/schema.prisma`. Migrations: `202612020001_phase3_init` (new schema only) and additive `202612020002_content_revision_order`. Neither migration drops or rewrites an existing table. Apply with `prisma migrate deploy` against a newly provisioned, explicitly selected database; do not use an existing client database as a test target.

## Content and publication

`ContentItem` identifies editable profile, six homepage slots, expertise, initiatives, journey, résumé sections and settings by kind/key. `ContentRevision` has one draft and one published revision per locale; public queries select only `PUBLISHED` and use the revision's own order. Its JSON `data` is for bounded, section-specific structured details; title, summary, body, SEO and order remain typed columns. Phase 4 editors must validate the shape of each content kind before writing `data`.

`Project` is a stable cross-locale identity. `ProjectRevision` keeps localized slug, content, classification, featured status, order and SEO independently in draft and published states. `Technology` and `ProjectTechnology` normalize technology associations per revision. `ProjectMedia` links images per revision, preventing draft media changes from appearing on published pages. Unique `(locale, state, slug)` prevents ambiguous localized routes. A published project can be read only when its project is not archived and its revision is published.

`MediaAsset` holds an immutable storage key, checksum, MIME/size, rights source/scope, bilingual alt text and state. Public URLs resolve only `PUBLISHED` assets. `ResumeDocument` points each locale/state at a versioned PDF asset. Previous asset rows/files remain retained when a document pointer changes. `SocialLink` has an explicit published flag. No personal/case-study content or private client media is seeded.

## Inquiries and administration

`ProjectInquiry` stores validated contact/project/scope fields, consent time, unique idempotency key and payload hash, unique reference and status. `InquiryAttachment` owns only private storage keys. `InquiryStatusHistory` and `InquiryNote` retain review actions. Insertion of inquiry, attachment metadata and initial history is one transaction; the reference is returned only after commit. `AdminUser` stores Argon2id hashes. `AdminSession` stores hashes of random session and CSRF tokens, expiry and revocation. `AuditLog` records important admin actions without form bodies. `RateLimitWindow` is a shared PostgreSQL counter keyed by a SHA-256 digest of route/IP/window identity. Production operations need a reviewed retention job for expired windows and inquiry data.

Foreign keys generally restrict deletion of important source records; revision associations cascade only when a revision is explicitly replaced or unpublished. The API exposes no destructive deletion endpoint for media or inquiries in this phase. All publication and status mutations use transactions. PostgreSQL volume/backup/restore design for the final host remains pending owner decisions; this phase used only a newly named isolated local cluster and a separate restore target.
